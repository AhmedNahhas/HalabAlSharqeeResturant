import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type { StoreState } from '../data/mock'
import type {
  Category,
  DiningTable,
  MenuItem,
  Order,
  OrderStatus,
  PaymentMethod,
  RestaurantSettings,
  User,
  UserRole,
} from '../data/types'
import { api } from '../lib/api'
import { getSocket } from '../lib/socket'

export interface NewOrderInput {
  tableToken: string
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
  loading: boolean
  refresh: () => Promise<void>
  createOrder: (input: NewOrderInput) => Promise<{ order: Order; orderAccessToken: string | null }>
  setOrderStatus: (orderId: string, status: OrderStatus) => void
  cancelOrder: (orderId: string, reason: string) => void
  recordPayment: (
    orderId: string,
    input: { amount: number; method: PaymentMethod; note?: string },
  ) => void
  refundPayment: (paymentId: string) => void
  addCategory: (input: NewCategoryInput) => void
  updateCategory: (id: string, patch: Partial<Category>) => void
  deleteCategory: (id: string) => void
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

const placeholderSettings: RestaurantSettings = {
  restaurantName: 'حلب الشرقي',
  currencyCode: 'SYP',
  timezone: 'Asia/Damascus',
}

const emptyState: StoreState = {
  categories: [],
  menuItems: [],
  tables: [],
  orders: [],
  payments: [],
  users: [],
  settings: placeholderSettings,
}

function newIdempotencyKey(): string {
  return `cart-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
}

function dataUrlToFile(dataUrl: string, name: string): File | null {
  try {
    const [header, base64] = dataUrl.split(',')
    if (!header || !base64) return null
    const mime = /:(.*?);/.exec(header)?.[1] ?? 'image/png'
    const binary = atob(base64)
    const bytes = new Uint8Array(binary.length)
    for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i)
    return new File([bytes], name, { type: mime })
  } catch {
    return null
  }
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<StoreState>(emptyState)
  const [loading, setLoading] = useState(true)

  const refresh = useCallback(async () => {
    try {
      const [categories, menuItems, tables, orders, payments, users, settings] =
        await Promise.all([
          api.listCategories(),
          api.listMenuItems(),
          api.listTables(),
          api.listOrders(),
          api.listPayments(),
          api.listUsers(),
          api.getSettings(),
        ])
      setState({ categories, menuItems, tables, orders, payments, users, settings })
    } catch {
      // Not authenticated as staff -> load public data for customer pages.
      try {
        const [menu, settings] = await Promise.all([
          api.getPublicMenu(),
          api.getPublicSettings(),
        ])
        setState({
          categories: menu.categories,
          menuItems: menu.items,
          tables: [],
          orders: [],
          payments: [],
          users: [],
          settings: { ...placeholderSettings, ...settings },
        })
      } catch {
        // keep previous state on failure
      }
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void refresh()
    const onAuth = () => void refresh()
    window.addEventListener('hsh:auth', onAuth)
    return () => window.removeEventListener('hsh:auth', onAuth)
  }, [refresh])

  // Realtime updates from the backend.
  useEffect(() => {
    const socket = getSocket()
    const onChange = () => void refresh()
    socket.on('order.created', onChange)
    socket.on('order.updated', onChange)
    socket.on('order.status.updated', onChange)
    socket.on('menu.updated', onChange)
    socket.on('table.updated', onChange)
    return () => {
      socket.off('order.created', onChange)
      socket.off('order.updated', onChange)
      socket.off('order.status.updated', onChange)
      socket.off('menu.updated', onChange)
      socket.off('table.updated', onChange)
    }
  }, [refresh])

  const createOrder = useCallback(
    async (input: NewOrderInput) => {
      const result = await api.createPublicOrder({
        tableToken: input.tableToken,
        items: input.items,
        customerNote: input.customerNote,
        idempotencyKey: newIdempotencyKey(),
      })
      await refresh()
      return { order: result.order, orderAccessToken: result.orderAccessToken }
    },
    [refresh],
  )

  const setOrderStatus = useCallback(
    (orderId: string, status: OrderStatus) => {
      void api.kitchenSetStatus(orderId, status).then(refresh).catch(() => undefined)
    },
    [refresh],
  )

  const cancelOrder = useCallback(
    (orderId: string, reason: string) => {
      void api.adminCancelOrder(orderId, reason).then(refresh).catch(() => undefined)
    },
    [refresh],
  )

  const recordPayment = useCallback(
    (orderId: string, input: { amount: number; method: PaymentMethod; note?: string }) => {
      void api.recordPayment(orderId, input).then(refresh).catch(() => undefined)
    },
    [refresh],
  )

  const refundPayment = useCallback(
    (paymentId: string) => {
      void api.refundPayment(paymentId).then(refresh).catch(() => undefined)
    },
    [refresh],
  )

  const addCategory = useCallback(
    (input: NewCategoryInput) => {
      void api.createCategory(input).then(refresh).catch(() => undefined)
    },
    [refresh],
  )

  const updateCategory = useCallback(
    (id: string, patch: Partial<Category>) => {
      void api.updateCategory(id, patch).then(refresh).catch(() => undefined)
    },
    [refresh],
  )

  const deleteCategory = useCallback(
    (id: string) => {
      void api.deleteCategory(id).then(refresh).catch(() => undefined)
    },
    [refresh],
  )

  const toggleCategoryActive = useCallback(
    (id: string) => {
      const current = state.categories.find((c) => c.id === id)
      if (!current) return
      void api.setCategoryActive(id, !current.isActive).then(refresh).catch(() => undefined)
    },
    [refresh, state.categories],
  )

  const addMenuItem = useCallback(
    (input: NewMenuItemInput) => {
      const { imagePath, ...rest } = input
      void api
        .createMenuItem(rest)
        .then(async (created) => {
          if (imagePath && imagePath.startsWith('data:')) {
            const file = dataUrlToFile(imagePath, 'image.png')
            if (file) await api.uploadItemImage(created.id, file)
          }
          await refresh()
        })
        .catch(() => undefined)
    },
    [refresh],
  )

  const updateMenuItem = useCallback(
    (id: string, patch: Partial<MenuItem>) => {
      const { imagePath, ...rest } = patch
      void api
        .updateMenuItem(id, rest)
        .then(async () => {
          if (imagePath && imagePath.startsWith('data:')) {
            const file = dataUrlToFile(imagePath, 'image.png')
            if (file) await api.uploadItemImage(id, file)
          } else if (imagePath === '') {
            await api.deleteItemImage(id)
          }
          await refresh()
        })
        .catch(() => undefined)
    },
    [refresh],
  )

  const deleteMenuItem = useCallback(
    (id: string) => {
      void api.deleteMenuItem(id).then(refresh).catch(() => undefined)
    },
    [refresh],
  )

  const toggleMenuItemAvailability = useCallback(
    (id: string) => {
      const current = state.menuItems.find((m) => m.id === id)
      if (!current) return
      void api.setMenuItemAvailability(id, !current.isAvailable).then(refresh).catch(() => undefined)
    },
    [refresh, state.menuItems],
  )

  const addTable = useCallback(
    (input: NewTableInput) => {
      void api.createTable(input).then(refresh).catch(() => undefined)
    },
    [refresh],
  )

  const updateTable = useCallback(
    (id: string, patch: Partial<DiningTable>) => {
      void api.updateTable(id, patch).then(refresh).catch(() => undefined)
    },
    [refresh],
  )

  const deactivateTable = useCallback(
    (id: string) => {
      void api.deleteTable(id).then(refresh).catch(() => undefined)
    },
    [refresh],
  )

  const rotateTableToken = useCallback(
    (id: string) => {
      void api.rotateTableToken(id).then(refresh).catch(() => undefined)
    },
    [refresh],
  )

  const updateSettings = useCallback(
    (patch: Partial<RestaurantSettings>) => {
      void api.updateSettings(patch).then(refresh).catch(() => undefined)
    },
    [refresh],
  )

  const addUser = useCallback(
    (input: NewUserInput) => {
      void api
        .createUser({ fullName: input.fullName, username: input.username, role: input.role, password: 'admin' })
        .then(refresh)
        .catch(() => undefined)
    },
    [refresh],
  )

  const toggleUserActive = useCallback(
    (id: string) => {
      const current = state.users.find((u) => u.id === id)
      if (!current) return
      void api.setUserActive(id, !current.isActive).then(refresh).catch(() => undefined)
    },
    [refresh, state.users],
  )

  const updateUser = useCallback(
    (id: string, patch: Partial<User>) => {
      void api.updateUser(id, patch).then(refresh).catch(() => undefined)
    },
    [refresh],
  )

  const value = useMemo<StoreContextValue>(
    () => ({
      ...state,
      loading,
      refresh,
      createOrder,
      setOrderStatus,
      cancelOrder,
      recordPayment,
      refundPayment,
      addCategory,
      updateCategory,
      deleteCategory,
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
      loading,
      refresh,
      createOrder,
      setOrderStatus,
      cancelOrder,
      recordPayment,
      refundPayment,
      addCategory,
      updateCategory,
      deleteCategory,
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