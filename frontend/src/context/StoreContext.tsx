import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { createSeedState, type StoreState } from '../data/mock'
import type {
  Category,
  DiningTable,
  MenuItem,
  Order,
  OrderStatus,
  Payment,
  PaymentMethod,
  PaymentStatus,
  RestaurantSettings,
  User,
  UserRole,
} from '../data/types'

const STORAGE_KEY = 'hsh-store-v1'
const BROADCAST_CHANNEL = 'hsh-store'

let broadcastChannel: BroadcastChannel | null = null
function getBroadcastChannel(): BroadcastChannel | null {
  if (typeof BroadcastChannel === 'undefined') return null
  if (!broadcastChannel) {
    broadcastChannel = new BroadcastChannel(BROADCAST_CHANNEL)
  }
  return broadcastChannel
}

export interface NewOrderInput {
  tableId: string
  items: Array<{ menuItemId: string; quantity: number; notes?: string }>
  customerNote?: string
}

interface NewCategoryInput {
  name: string
  description?: string
}

interface NewMenuItemInput {
  categoryId: string
  name: string
  description?: string
  price: number
  imagePath?: string
  isAvailable: boolean
}

interface NewTableInput {
  tableNumber: number
  label?: string
}

interface NewUserInput {
  fullName: string
  username: string
  role: UserRole
}

interface StoreContextValue extends StoreState {
  createOrder: (input: NewOrderInput) => Order
  setOrderStatus: (orderId: string, status: OrderStatus) => void
  cancelOrder: (orderId: string, reason: string) => void
  recordPayment: (
    orderId: string,
    input: { amount: number; method: PaymentMethod; note?: string },
  ) => void
  refundPayment: (paymentId: string) => void
  addCategory: (input: NewCategoryInput) => void
  updateCategory: (id: string, patch: Partial<Category>) => void
  toggleCategoryActive: (id: string) => void
  addMenuItem: (input: NewMenuItemInput) => void
  updateMenuItem: (id: string, patch: Partial<MenuItem>) => void
  deleteMenuItem: (id: string) => void
  toggleMenuItemAvailability: (id: string) => void
  addTable: (input: NewTableInput) => void
  updateTable: (id: string, patch: Partial<DiningTable>) => void
  deactivateTable: (id: string) => void
  rotateTableToken: (id: string) => void
  updateSettings: (patch: Partial<RestaurantSettings>) => void
  addUser: (input: NewUserInput) => void
  toggleUserActive: (id: string) => void
  updateUser: (id: string, patch: Partial<User>) => void
}

const StoreContext = createContext<StoreContextValue | null>(null)

function makeId(prefix: string): string {
  return `${prefix}-${crypto.randomUUID()}`
}

function makeToken(): string {
  return `tbl-${crypto.randomUUID().replace(/-/g, '').slice(0, 22)}`
}

function loadState(): StoreState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as StoreState
      if (parsed && Array.isArray(parsed.orders) && Array.isArray(parsed.menuItems)) {
        return parsed
      }
    }
  } catch {
    // ignore corrupt storage and fall back to seed data
  }
  return createSeedState()
}

function computePaymentStatus(order: Order, payments: Payment[]): PaymentStatus {
  const orderPayments = payments.filter((payment) => payment.orderId === order.id)
  const completed = orderPayments
    .filter((payment) => payment.status === 'COMPLETED')
    .reduce((sum, payment) => sum + payment.amount, 0)
  const refunded = orderPayments
    .filter((payment) => payment.status === 'REFUNDED')
    .reduce((sum, payment) => sum + payment.amount, 0)
  const net = completed - refunded
  if (refunded > 0 && net <= 0) return 'REFUNDED'
  if (net >= order.totalAmount) return 'PAID'
  if (net > 0) return 'PARTIALLY_PAID'
  return 'UNPAID'
}

function applyStatus(order: Order, status: OrderStatus): Order {
  const now = new Date().toISOString()
  const next: Order = { ...order, status }
  if (status === 'ACCEPTED') next.acceptedAt = now
  if (status === 'PREPARING') next.preparingAt = now
  if (status === 'READY') next.readyAt = now
  if (status === 'SERVED') next.servedAt = now
  if (status === 'CANCELLED') next.cancelledAt = now
  return next
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<StoreState>(loadState)
  const tabId = useRef(crypto.randomUUID())
  const lastBroadcast = useRef<string | null>(null)

  // Persist to localStorage and broadcast to other tabs (real-time sync for
  // the kitchen screen across devices without a backend WebSocket).
  useEffect(() => {
    const serialized = JSON.stringify(state)
    if (serialized === lastBroadcast.current) return
    lastBroadcast.current = serialized

    try {
      localStorage.setItem(STORAGE_KEY, serialized)
    } catch {
      // storage may be full or unavailable; the app still works in memory
    }
    const channel = getBroadcastChannel()
    if (channel) {
      channel.postMessage({ type: 'STATE', payload: state, tabId: tabId.current })
    }
  }, [state])

  // Apply state broadcast from other tabs.
  useEffect(() => {
    const channel = getBroadcastChannel()
    if (!channel) return undefined
    const onMessage = (event: MessageEvent) => {
      const data = event.data as { type?: string; payload?: StoreState; tabId?: string } | undefined
      if (!data || data.type !== 'STATE' || !data.payload) return
      if (data.tabId === tabId.current) return
      // Mark as already-broadcast so the receiving tab does not echo it back.
      lastBroadcast.current = JSON.stringify(data.payload)
      setState(data.payload)
    }
    channel.addEventListener('message', onMessage)
    return () => channel.removeEventListener('message', onMessage)
  }, [])

  const createOrder = useCallback(
    (input: NewOrderInput): Order => {
      const table = state.tables.find((item) => item.id === input.tableId)
      if (!table || !table.isActive) {
        throw new Error('الطاولة غير متاحة')
      }
      const items = input.items
        .map((line) => {
          const menuItem = state.menuItems.find((item) => item.id === line.menuItemId)
          if (!menuItem || !menuItem.isActive || !menuItem.isAvailable) return null
          const quantity = Math.max(1, Math.floor(line.quantity))
          return {
            id: makeId('order-item'),
            menuItemId: menuItem.id,
            itemNameSnapshot: menuItem.name,
            unitPrice: menuItem.price,
            quantity,
            lineTotal: menuItem.price * quantity,
            notes: line.notes?.trim() ? line.notes.trim() : undefined,
          }
        })
        .filter((item): item is NonNullable<typeof item> => item !== null)

      if (items.length === 0) {
        throw new Error('لا توجد أصناف متاحة في الطلب')
      }

      const subtotal = items.reduce((sum, item) => sum + item.lineTotal, 0)
      const maxNumber = state.orders.reduce(
        (max, order) => Math.max(max, order.orderNumber),
        1000,
      )
      const order: Order = {
        id: makeId('order'),
        orderNumber: maxNumber + 1,
        tableId: table.id,
        status: 'NEW',
        paymentStatus: 'UNPAID',
        subtotal,
        discountAmount: 0,
        totalAmount: subtotal,
        customerNote: input.customerNote?.trim() ? input.customerNote.trim() : undefined,
        createdAt: new Date().toISOString(),
        items,
      }
      setState((current) => ({ ...current, orders: [order, ...current.orders] }))
      return order
    },
    [state.tables, state.menuItems, state.orders],
  )

  const setOrderStatus = useCallback((orderId: string, status: OrderStatus) => {
    setState((current) => ({
      ...current,
      orders: current.orders.map((order) =>
        order.id === orderId ? applyStatus(order, status) : order,
      ),
    }))
  }, [])

  const cancelOrder = useCallback((orderId: string, reason: string) => {
    setState((current) => ({
      ...current,
      orders: current.orders.map((order) =>
        order.id === orderId
          ? {
              ...applyStatus(order, 'CANCELLED'),
              cancelledReason: reason.trim() || 'إلغاء إداري',
            }
          : order,
      ),
    }))
  }, [])

  const recordPayment = useCallback(
    (orderId: string, input: { amount: number; method: PaymentMethod; note?: string }) => {
      setState((current) => {
        const order = current.orders.find((item) => item.id === orderId)
        if (!order) return current
        const payment: Payment = {
          id: makeId('payment'),
          orderId,
          amount: Math.max(0, Math.round(input.amount)),
          method: input.method,
          status: 'COMPLETED',
          receivedByUserId: 'user-admin',
          paidAt: new Date().toISOString(),
          note: input.note?.trim() ? input.note.trim() : undefined,
        }
        const payments = [payment, ...current.payments]
        const paymentStatus = computePaymentStatus(order, payments)
        return {
          ...current,
          payments,
          orders: current.orders.map((item) =>
            item.id === orderId ? { ...item, paymentStatus } : item,
          ),
        }
      })
    },
    [],
  )

  const refundPayment = useCallback((paymentId: string) => {
    setState((current) => {
      const payment = current.payments.find((item) => item.id === paymentId)
      if (!payment) return current
      const payments = current.payments.map((item) =>
        item.id === paymentId ? { ...item, status: 'REFUNDED' as const } : item,
      )
      const order = current.orders.find((item) => item.id === payment.orderId)
      const paymentStatus = order ? computePaymentStatus(order, payments) : undefined
      return {
        ...current,
        payments,
        orders: current.orders.map((item) =>
          item.id === payment.orderId && paymentStatus
            ? { ...item, paymentStatus }
            : item,
        ),
      }
    })
  }, [])

  const addCategory = useCallback((input: NewCategoryInput) => {
    setState((current) => ({
      ...current,
      categories: [
        ...current.categories,
        {
          id: makeId('category'),
          name: input.name.trim(),
          description: input.description?.trim() || undefined,
          sortOrder: current.categories.length + 1,
          isActive: true,
        },
      ],
    }))
  }, [])

  const updateCategory = useCallback((id: string, patch: Partial<Category>) => {
    setState((current) => ({
      ...current,
      categories: current.categories.map((category) =>
        category.id === id ? { ...category, ...patch } : category,
      ),
    }))
  }, [])

  const toggleCategoryActive = useCallback((id: string) => {
    setState((current) => ({
      ...current,
      categories: current.categories.map((category) =>
        category.id === id ? { ...category, isActive: !category.isActive } : category,
      ),
    }))
  }, [])

  const addMenuItem = useCallback((input: NewMenuItemInput) => {
    setState((current) => ({
      ...current,
      menuItems: [
        ...current.menuItems,
        {
          id: makeId('menu-item'),
          categoryId: input.categoryId,
          name: input.name.trim(),
          description: input.description?.trim() || undefined,
          price: Math.max(0, Math.round(input.price)),
          imagePath: input.imagePath ?? '',
          isAvailable: input.isAvailable,
          isActive: true,
          sortOrder: current.menuItems.length + 1,
        },
      ],
    }))
  }, [])

  const updateMenuItem = useCallback((id: string, patch: Partial<MenuItem>) => {
    setState((current) => ({
      ...current,
      menuItems: current.menuItems.map((item) =>
        item.id === id ? { ...item, ...patch } : item,
      ),
    }))
  }, [])

  const deleteMenuItem = useCallback((id: string) => {
    setState((current) => ({
      ...current,
      menuItems: current.menuItems.map((item) =>
        item.id === id ? { ...item, isActive: false } : item,
      ),
    }))
  }, [])

  const toggleMenuItemAvailability = useCallback((id: string) => {
    setState((current) => ({
      ...current,
      menuItems: current.menuItems.map((item) =>
        item.id === id ? { ...item, isAvailable: !item.isAvailable } : item,
      ),
    }))
  }, [])

  const addTable = useCallback((input: NewTableInput) => {
    setState((current) => ({
      ...current,
      tables: [
        ...current.tables,
        {
          id: makeId('table'),
          tableNumber: input.tableNumber,
          label: input.label?.trim() || undefined,
          publicToken: makeToken(),
          isActive: true,
        },
      ],
    }))
  }, [])

  const updateTable = useCallback((id: string, patch: Partial<DiningTable>) => {
    setState((current) => ({
      ...current,
      tables: current.tables.map((table) =>
        table.id === id ? { ...table, ...patch } : table,
      ),
    }))
  }, [])

  const deactivateTable = useCallback((id: string) => {
    setState((current) => ({
      ...current,
      tables: current.tables.map((table) =>
        table.id === id ? { ...table, isActive: false } : table,
      ),
    }))
  }, [])

  const rotateTableToken = useCallback((id: string) => {
    setState((current) => ({
      ...current,
      tables: current.tables.map((table) =>
        table.id === id ? { ...table, publicToken: makeToken() } : table,
      ),
    }))
  }, [])

  const updateSettings = useCallback((patch: Partial<RestaurantSettings>) => {
    setState((current) => ({
      ...current,
      settings: { ...current.settings, ...patch },
    }))
  }, [])

  const addUser = useCallback((input: NewUserInput) => {
    setState((current) => ({
      ...current,
      users: [
        ...current.users,
        {
          id: makeId('user'),
          fullName: input.fullName.trim(),
          username: input.username.trim(),
          role: input.role,
          isActive: true,
        },
      ],
    }))
  }, [])

  const toggleUserActive = useCallback((id: string) => {
    setState((current) => ({
      ...current,
      users: current.users.map((user) =>
        user.id === id ? { ...user, isActive: !user.isActive } : user,
      ),
    }))
  }, [])

  const updateUser = useCallback((id: string, patch: Partial<User>) => {
    setState((current) => ({
      ...current,
      users: current.users.map((user) =>
        user.id === id ? { ...user, ...patch } : user,
      ),
    }))
  }, [])

  const value = useMemo<StoreContextValue>(
    () => ({
      ...state,
      createOrder,
      setOrderStatus,
      cancelOrder,
      recordPayment,
      refundPayment,
      addCategory,
      updateCategory,
      toggleCategoryActive,
      addMenuItem,
      updateMenuItem,
      deleteMenuItem,
      toggleMenuItemAvailability,
      addTable,
      updateTable,
      deactivateTable,
      rotateTableToken,
      updateSettings,
      addUser,
      toggleUserActive,
      updateUser,
    }),
    [
      state,
      createOrder,
      setOrderStatus,
      cancelOrder,
      recordPayment,
      refundPayment,
      addCategory,
      updateCategory,
      toggleCategoryActive,
      addMenuItem,
      updateMenuItem,
      deleteMenuItem,
      toggleMenuItemAvailability,
      addTable,
      updateTable,
      deactivateTable,
      rotateTableToken,
      updateSettings,
      addUser,
      toggleUserActive,
      updateUser,
    ],
  )

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore(): StoreContextValue {
  const context = useContext(StoreContext)
  if (!context) {
    throw new Error('useStore must be used within StoreProvider')
  }
  return context
}
