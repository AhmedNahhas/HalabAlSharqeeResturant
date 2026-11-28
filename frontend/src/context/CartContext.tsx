import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'

const STORAGE_KEY = 'hsh-cart-v1'

export interface CartItem {
  menuItemId: string
  name: string
  price: number
  categoryName: string
  quantity: number
  notes: string
}

interface CartState {
  items: CartItem[]
  orderNote: string
  tableToken: string
}

export interface AddToCartInput {
  menuItemId: string
  name: string
  price: number
  categoryName: string
}

interface CartContextValue {
  items: CartItem[]
  orderNote: string
  tableToken: string
  count: number
  total: number
  addItem: (input: AddToCartInput, quantity: number) => void
  setQuantity: (menuItemId: string, quantity: number) => void
  removeItem: (menuItemId: string) => void
  setItemNote: (menuItemId: string, notes: string) => void
  setOrderNote: (note: string) => void
  setTableToken: (token: string) => void
  clear: () => void
}

const CartContext = createContext<CartContextValue | null>(null)

function loadCart(): CartState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as CartState
      if (parsed && Array.isArray(parsed.items)) {
        return {
          items: parsed.items,
          orderNote: parsed.orderNote ?? '',
          tableToken: parsed.tableToken ?? '',
        }
      }
    }
  } catch {
    // ignore corrupt storage
  }
  return { items: [], orderNote: '', tableToken: '' }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<CartState>(loadCart)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      // ignore storage errors
    }
  }, [state])

  const addItem = useCallback((input: AddToCartInput, quantity: number) => {
    const qty = Math.max(1, Math.floor(quantity))
    setState((current) => {
      const existing = current.items.find(
        (item) => item.menuItemId === input.menuItemId,
      )
      if (existing) {
        return {
          ...current,
          items: current.items.map((item) =>
            item.menuItemId === input.menuItemId
              ? { ...item, quantity: item.quantity + qty }
              : item,
          ),
        }
      }
      return {
        ...current,
        items: [
          ...current.items,
          {
            menuItemId: input.menuItemId,
            name: input.name,
            price: input.price,
            categoryName: input.categoryName,
            quantity: qty,
            notes: '',
          },
        ],
      }
    })
  }, [])

  const setQuantity = useCallback((menuItemId: string, quantity: number) => {
    setState((current) => ({
      ...current,
      items: current.items
        .map((item) =>
          item.menuItemId === menuItemId
            ? { ...item, quantity: Math.max(1, Math.floor(quantity)) }
            : item,
        )
        .filter((item) => item.quantity > 0),
    }))
  }, [])

  const removeItem = useCallback((menuItemId: string) => {
    setState((current) => ({
      ...current,
      items: current.items.filter((item) => item.menuItemId !== menuItemId),
    }))
  }, [])

  const setItemNote = useCallback((menuItemId: string, notes: string) => {
    setState((current) => ({
      ...current,
      items: current.items.map((item) =>
        item.menuItemId === menuItemId ? { ...item, notes } : item,
      ),
    }))
  }, [])

  const setOrderNote = useCallback((note: string) => {
    setState((current) => ({ ...current, orderNote: note }))
  }, [])

  const setTableToken = useCallback((token: string) => {
    setState((current) =>
      current.tableToken === token ? current : { ...current, tableToken: token },
    )
  }, [])

  const clear = useCallback(() => {
    setState((current) => ({ ...current, items: [], orderNote: '' }))
  }, [])

  const count = useMemo(
    () => state.items.reduce((sum, item) => sum + item.quantity, 0),
    [state.items],
  )

  const total = useMemo(
    () => state.items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [state.items],
  )

  const value = useMemo<CartContextValue>(
    () => ({
      items: state.items,
      orderNote: state.orderNote,
      tableToken: state.tableToken,
      count,
      total,
      addItem,
      setQuantity,
      removeItem,
      setItemNote,
      setOrderNote,
      setTableToken,
      clear,
    }),
    [
      state.items,
      state.orderNote,
      state.tableToken,
      count,
      total,
      addItem,
      setQuantity,
      removeItem,
      setItemNote,
      setOrderNote,
      setTableToken,
      clear,
    ],
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart(): CartContextValue {
  const context = useContext(CartContext)
  if (!context) {
    throw new Error('useCart must be used within CartProvider')
  }
  return context
}
