import type {
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
  UserRole,
} from '../data/types'

export const orderStatusLabels: Record<OrderStatus, string> = {
  NEW: 'جديد',
  ACCEPTED: 'مقبول',
  PREPARING: 'قيد التحضير',
  READY: 'جاهز',
  SERVED: 'تم التقديم',
  CANCELLED: 'ملغي',
}

export const paymentStatusLabels: Record<PaymentStatus, string> = {
  UNPAID: 'غير مدفوع',
  PARTIALLY_PAID: 'مدفوع جزئياً',
  PAID: 'مدفوع',
  REFUNDED: 'مسترجع',
}

export const paymentMethodLabels: Record<PaymentMethod, string> = {
  CASH: 'نقداً',
  CARD: 'بطاقة',
  OTHER: 'أخرى',
}

export const roleLabels: Record<UserRole, string> = {
  ADMIN: 'مدير',
  CHEF: 'شيف',
}

export type Tone =
  | 'gold'
  | 'amber'
  | 'green'
  | 'blue'
  | 'purple'
  | 'red'
  | 'gray'

export const orderStatusTone: Record<OrderStatus, Tone> = {
  NEW: 'gold',
  ACCEPTED: 'blue',
  PREPARING: 'amber',
  READY: 'green',
  SERVED: 'gray',
  CANCELLED: 'red',
}

export const paymentStatusTone: Record<PaymentStatus, Tone> = {
  UNPAID: 'gray',
  PARTIALLY_PAID: 'amber',
  PAID: 'green',
  REFUNDED: 'red',
}
