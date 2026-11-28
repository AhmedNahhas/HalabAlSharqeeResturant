export type UserRole = 'ADMIN' | 'CHEF'

export type OrderStatus =
  | 'NEW'
  | 'ACCEPTED'
  | 'PREPARING'
  | 'READY'
  | 'SERVED'
  | 'CANCELLED'

export type PaymentStatus =
  | 'UNPAID'
  | 'PARTIALLY_PAID'
  | 'PAID'
  | 'REFUNDED'

export type PaymentMethod = 'CASH' | 'CARD' | 'OTHER'

export type PaymentRecordStatus = 'COMPLETED' | 'REFUNDED'

export interface User {
  id: string
  fullName: string
  username: string
  role: UserRole
  isActive: boolean
}

export interface Category {
  id: string
  name: string
  description?: string
  sortOrder: number
  isActive: boolean
}

export interface MenuItem {
  id: string
  categoryId: string
  name: string
  description?: string
  price: number
  imagePath: string
  isAvailable: boolean
  isActive: boolean
  sortOrder: number
}

export interface DiningTable {
  id: string
  tableNumber: number
  label?: string
  publicToken: string
  isActive: boolean
}

export interface OrderItem {
  id: string
  menuItemId: string | null
  itemNameSnapshot: string
  unitPrice: number
  quantity: number
  lineTotal: number
  notes?: string
}

export interface Order {
  id: string
  orderNumber: number
  tableId: string
  status: OrderStatus
  paymentStatus: PaymentStatus
  subtotal: number
  discountAmount: number
  totalAmount: number
  customerNote?: string
  createdAt: string
  acceptedAt?: string
  preparingAt?: string
  readyAt?: string
  servedAt?: string
  cancelledAt?: string
  cancelledReason?: string
  items: OrderItem[]
}

export interface Payment {
  id: string
  orderId: string
  amount: number
  method: PaymentMethod
  status: PaymentRecordStatus
  receivedByUserId?: string
  paidAt: string
  note?: string
}

export interface RestaurantSettings {
  restaurantName: string
  currencyCode: string
  timezone: string
}
