import { API_BASE_URL } from './config'
import type {
  Category,
  DiningTable,
  MenuItem,
  Order,
  OrderStatus,
  Payment,
  PaymentMethod,
  RestaurantSettings,
  User,
  UserRole,
} from '../data/types'

export interface ApiError extends Error {
  status?: number
}

async function request<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const headers = new Headers(options.headers)
  const isForm = options.body instanceof FormData
  if (!headers.has('Content-Type') && options.body && !isForm) {
    headers.set('Content-Type', 'application/json')
  }

  const res = await fetch(`${API_BASE_URL}${path}`, {
    credentials: 'include',
    ...options,
    headers,
  })

  if (res.status === 204) return undefined as T

  const text = await res.text()
  const data = text ? JSON.parse(text) : null

  if (!res.ok) {
    const message =
      (data && (data.message || data.error)) ||
      (Array.isArray(data?.message) ? data.message.join(', ') : undefined) ||
      'حدث خطأ غير متوقع'
    const err = new Error(
      Array.isArray(data?.message) ? data.message.join(', ') : String(message),
    ) as ApiError
    err.status = res.status
    throw err
  }

  return data as T
}

export interface PublicTable {
  id: string
  tableNumber: number
  label: string | null
}

export interface CreateOrderLine {
  menuItemId: string
  quantity: number
  notes?: string
}

export interface CreateOrderResult {
  order: Order
  orderAccessToken: string | null
  replayed: boolean
}

export const api = {
  // ---- Auth ----
  login: (username: string, password: string) =>
    request<{ user: User }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    }),
  logout: () => request<{ success: boolean }>('/auth/logout', { method: 'POST' }),
  me: () => request<User>('/auth/me'),

  // ---- Public ----
  getPublicSettings: () =>
    request<Pick<RestaurantSettings, 'restaurantName' | 'currencyCode' | 'timezone'>>(
      '/public/settings',
    ),
  getPublicMenu: () =>
    request<{ categories: Category[]; items: MenuItem[] }>('/public/menu'),
  getPublicTable: (token: string) =>
    request<PublicTable>(`/public/tables/${encodeURIComponent(token)}`),
  createPublicOrder: (input: {
    tableToken: string
    items: CreateOrderLine[]
    customerNote?: string
    idempotencyKey?: string
  }) =>
    request<CreateOrderResult>('/public/orders', {
      method: 'POST',
      headers: input.idempotencyKey
        ? { 'Idempotency-Key': input.idempotencyKey }
        : undefined,
      body: JSON.stringify({
        tableToken: input.tableToken,
        items: input.items,
        customerNote: input.customerNote,
      }),
    }),
  getPublicOrder: (orderId: string, token: string) =>
    request<Order>(`/public/orders/${orderId}`, {
      headers: { 'x-order-token': token },
    }),

  // ---- Admin: categories ----
  listCategories: () => request<Category[]>('/admin/categories'),
  createCategory: (input: { name: string; description?: string }) =>
    request<Category>('/admin/categories', {
      method: 'POST',
      body: JSON.stringify(input),
    }),
  updateCategory: (id: string, patch: Partial<Category>) =>
    request<Category>(`/admin/categories/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(patch),
    }),
  deleteCategory: (id: string) =>
    request<{ success: boolean }>(`/admin/categories/${id}`, { method: 'DELETE' }),
  setCategoryActive: (id: string, isActive: boolean) =>
    request<Category>(`/admin/categories/${id}/activation`, {
      method: 'PATCH',
      body: JSON.stringify({ isActive }),
    }),

  // ---- Admin: menu items ----
  listMenuItems: () => request<MenuItem[]>('/admin/menu-items'),
  createMenuItem: (input: Partial<MenuItem> & { categoryId: string; name: string; price: number }) =>
    request<MenuItem>('/admin/menu-items', {
      method: 'POST',
      body: JSON.stringify(input),
    }),
  updateMenuItem: (id: string, patch: Partial<MenuItem>) =>
    request<MenuItem>(`/admin/menu-items/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(patch),
    }),
  deleteMenuItem: (id: string) =>
    request<{ success: boolean }>(`/admin/menu-items/${id}`, { method: 'DELETE' }),
  setMenuItemAvailability: (id: string, isAvailable: boolean) =>
    request<MenuItem>(`/admin/menu-items/${id}/availability`, {
      method: 'PATCH',
      body: JSON.stringify({ isAvailable }),
    }),
  uploadItemImage: (id: string, file: File) => {
    const form = new FormData()
    form.append('file', file)
    return request<MenuItem>(`/admin/menu-items/${id}/image`, {
      method: 'POST',
      headers: {},
      body: form,
    })
  },
  deleteItemImage: (id: string) =>
    request<MenuItem>(`/admin/menu-items/${id}/image`, { method: 'DELETE' }),

  // ---- Admin: tables ----
  listTables: () => request<DiningTable[]>('/admin/tables'),
  createTable: (input: { tableNumber: number; label?: string }) =>
    request<DiningTable>('/admin/tables', {
      method: 'POST',
      body: JSON.stringify(input),
    }),
  updateTable: (id: string, patch: Partial<DiningTable>) =>
    request<DiningTable>(`/admin/tables/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(patch),
    }),
  deleteTable: (id: string) =>
    request<{ success: boolean }>(`/admin/tables/${id}`, { method: 'DELETE' }),
  rotateTableToken: (id: string) =>
    request<DiningTable>(`/admin/tables/${id}/rotate-token`, { method: 'POST' }),
  tableQrUrl: (id: string) => `${API_BASE_URL}/admin/tables/${id}/qr`,

  // ---- Admin: orders ----
  listOrders: () => request<Order[]>('/admin/orders'),
  getOrder: (id: string) => request<Order>(`/admin/orders/${id}`),
  adminUpdateOrder: (id: string, patch: { customerNote?: string }) =>
    request<Order>(`/admin/orders/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(patch),
    }),
  adminCancelOrder: (id: string, reason?: string) =>
    request<Order>(`/admin/orders/${id}/cancel`, {
      method: 'POST',
      body: JSON.stringify({ reason }),
    }),
  adminSetOrderStatus: (id: string, status: OrderStatus) =>
    request<Order>(`/admin/orders/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),

  // ---- Kitchen ----
  kitchenList: () => request<Order[]>('/kitchen/orders'),
  kitchenHistory: () => request<Order[]>('/kitchen/orders/history'),
  kitchenSetStatus: (id: string, status: OrderStatus) =>
    request<Order>(`/kitchen/orders/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),

  // ---- Admin: payments ----
  listPayments: () => request<Payment[]>('/admin/payments'),
  recordPayment: (
    orderId: string,
    input: { amount: number; method: PaymentMethod; note?: string },
  ) =>
    request<{ payment: Payment; paymentStatus: string }>(
      `/admin/orders/${orderId}/payments`,
      { method: 'POST', body: JSON.stringify(input) },
    ),
  refundPayment: (paymentId: string, note?: string) =>
    request<{ payment: Payment; paymentStatus: string }>(
      `/admin/payments/${paymentId}/refund`,
      { method: 'POST', body: JSON.stringify({ note }) },
    ),

  // ---- Admin: users ----
  listUsers: () => request<User[]>('/admin/users'),
  createUser: (input: { fullName: string; username: string; password: string; role: UserRole }) =>
    request<User>('/admin/users', { method: 'POST', body: JSON.stringify(input) }),
  updateUser: (id: string, patch: Partial<User>) =>
    request<User>(`/admin/users/${id}`, { method: 'PATCH', body: JSON.stringify(patch) }),
  setUserActive: (id: string, isActive: boolean) =>
    request<User>(`/admin/users/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ isActive }),
    }),

  // ---- Admin: settings ----
  getSettings: () => request<RestaurantSettings>('/admin/settings'),
  updateSettings: (patch: Partial<RestaurantSettings>) =>
    request<RestaurantSettings>('/admin/settings', {
      method: 'PATCH',
      body: JSON.stringify(patch),
    }),
}