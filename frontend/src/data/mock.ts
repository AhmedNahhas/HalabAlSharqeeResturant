import type {
  Category,
  DiningTable,
  MenuItem,
  Order,
  OrderItem,
  OrderStatus,
  Payment,
  PaymentStatus,
  RestaurantSettings,
  User,
} from './types'

export interface StoreState {
  categories: Category[]
  menuItems: MenuItem[]
  tables: DiningTable[]
  orders: Order[]
  payments: Payment[]
  users: User[]
  settings: RestaurantSettings
}

export const seedCategories: Category[] = [
  { id: 'cat-grill', name: 'مشويات', sortOrder: 1, isActive: true },
  { id: 'cat-starters', name: 'مقبلات', sortOrder: 2, isActive: true },
  { id: 'cat-drinks', name: 'مشروبات', sortOrder: 3, isActive: true },
  { id: 'cat-desserts', name: 'حلويات', sortOrder: 4, isActive: true },
]

export const seedMenuItems: MenuItem[] = [
  {
    id: 'item-mashawi',
    categoryId: 'cat-grill',
    name: 'مشاوي مشكلة',
    description: 'تشكيلة من الكباب والشيش طاووق وريش الغنم مع الخضار المشوية.',
    price: 95000,
    imagePath: '',
    isAvailable: true,
    isActive: true,
    sortOrder: 1,
  },
  {
    id: 'item-kabab',
    categoryId: 'cat-grill',
    name: 'كباب حلبي',
    description: 'كباب لحم مفروم على الطريقة الحلبية مع البقدونس والبصل.',
    price: 78000,
    imagePath: '',
    isAvailable: true,
    isActive: true,
    sortOrder: 2,
  },
  {
    id: 'item-shish',
    categoryId: 'cat-grill',
    name: 'شيش طاووق',
    description: 'قطع دجاج متبلة بالزبادي والليمون مشوية على الفحم.',
    price: 68000,
    imagePath: '',
    isAvailable: true,
    isActive: true,
    sortOrder: 3,
  },
  {
    id: 'item-riyash',
    categoryId: 'cat-grill',
    name: 'ريش غنم',
    description: 'ريش غنم طازجة مشوية على الفحم مع خبز التنور.',
    price: 110000,
    imagePath: '',
    isAvailable: false,
    isActive: true,
    sortOrder: 4,
  },
  {
    id: 'item-hummus',
    categoryId: 'cat-starters',
    name: 'حمص بالطحينة',
    description: 'حمص كريمي بالطحينة وزيت الزيتون وحبات الحمص المحمصة.',
    price: 22000,
    imagePath: '',
    isAvailable: true,
    isActive: true,
    sortOrder: 1,
  },
  {
    id: 'item-mutabbal',
    categoryId: 'cat-starters',
    name: 'متبل باذنجان',
    description: 'باذنجان مشوي على الفحم مع الطحينة والليمون.',
    price: 20000,
    imagePath: '',
    isAvailable: true,
    isActive: true,
    sortOrder: 2,
  },
  {
    id: 'item-tabbouleh',
    categoryId: 'cat-starters',
    name: 'تبولة',
    description: 'بقدونس وبرغل وطماطم ونعناع مع عصير الليمون.',
    price: 18000,
    imagePath: '',
    isAvailable: true,
    isActive: true,
    sortOrder: 3,
  },
  {
    id: 'item-fattoush',
    categoryId: 'cat-starters',
    name: 'فتوش',
    description: 'خضار طازجة مع خبز محمص ودبس الرمان.',
    price: 19000,
    imagePath: '',
    isAvailable: true,
    isActive: true,
    sortOrder: 4,
  },
  {
    id: 'item-lemon',
    categoryId: 'cat-drinks',
    name: 'عصير ليمون بالنعناع',
    description: 'ليمون طازج مع النعناع والثلج.',
    price: 12000,
    imagePath: '',
    isAvailable: true,
    isActive: true,
    sortOrder: 1,
  },
  {
    id: 'item-licorice',
    categoryId: 'cat-drinks',
    name: 'عرق سوس',
    description: 'شراب عرق السوس البارد المنعش.',
    price: 8000,
    imagePath: '',
    isAvailable: true,
    isActive: true,
    sortOrder: 2,
  },
  {
    id: 'item-tea',
    categoryId: 'cat-drinks',
    name: 'شاي',
    description: 'شاي أحمر ساخن مع النعناع.',
    price: 7000,
    imagePath: '',
    isAvailable: true,
    isActive: true,
    sortOrder: 3,
  },
  {
    id: 'item-soda',
    categoryId: 'cat-drinks',
    name: 'مشروب غازي',
    description: 'مشروب غازي بارد متنوع النكهات.',
    price: 9000,
    imagePath: '',
    isAvailable: true,
    isActive: true,
    sortOrder: 4,
  },
  {
    id: 'item-kunafa',
    categoryId: 'cat-desserts',
    name: 'كنافة نابلسية',
    description: 'كنافة بالجبن مع القطر والفستق الحلبي.',
    price: 30000,
    imagePath: '',
    isAvailable: true,
    isActive: true,
    sortOrder: 1,
  },
  {
    id: 'item-baklava',
    categoryId: 'cat-desserts',
    name: 'بقلاوة',
    description: 'بقلاوة بالفستق الحلبي مقرمشة بالقطر.',
    price: 26000,
    imagePath: '',
    isAvailable: true,
    isActive: true,
    sortOrder: 2,
  },
  {
    id: 'item-muhallabia',
    categoryId: 'cat-desserts',
    name: 'مهلبية',
    description: 'مهلبية باردة بالحليب وماء الورد.',
    price: 18000,
    imagePath: '',
    isAvailable: true,
    isActive: true,
    sortOrder: 3,
  },
]

const tableLabels = [
  'قرب النافذة',
  'وسط القاعة',
  'الحديقة',
  'قرب المدخل',
  'الشرفة',
  'العائلة',
  'الزاوية',
  'القسم الخارجي',
]

export const seedTables: DiningTable[] = tableLabels.map((label, index) => ({
  id: `table-${index + 1}`,
  tableNumber: index + 1,
  label,
  publicToken: `tbl-${index + 1}-${(index + 3) * 73919}${(index + 1) * 517}`,
  isActive: true,
}))

export const seedUsers: User[] = [
  {
    id: 'user-admin',
    fullName: 'أبو محمد',
    username: 'admin',
    role: 'ADMIN',
    isActive: true,
  },
  {
    id: 'user-chef',
    fullName: 'الشيف أحمد',
    username: 'chef',
    role: 'CHEF',
    isActive: true,
  },
  {
    id: 'user-chef-2',
    fullName: 'الشيف سامر',
    username: 'chef2',
    role: 'CHEF',
    isActive: true,
  },
]

export const seedSettings: RestaurantSettings = {
  restaurantName: 'حلب الشرقي',
  currencyCode: 'SYP',
  timezone: 'Asia/Damascus',
}

const menuById = new Map(seedMenuItems.map((item) => [item.id, item]))

function at(daysAgo: number, hour: number, minute: number): string {
  const date = new Date()
  date.setDate(date.getDate() - daysAgo)
  date.setHours(hour, minute, 0, 0)
  return date.toISOString()
}

function buildItems(
  orderId: string,
  lines: Array<{ id: string; qty: number; notes?: string }>,
): OrderItem[] {
  return lines.map((line, index) => {
    const item = menuById.get(line.id)
    const unitPrice = item ? item.price : 0
    return {
      id: `${orderId}-item-${index + 1}`,
      menuItemId: line.id,
      itemNameSnapshot: item ? item.name : 'صنف',
      unitPrice,
      quantity: line.qty,
      lineTotal: unitPrice * line.qty,
      notes: line.notes,
    }
  })
}

interface OrderSeed {
  number: number
  table: number
  status: OrderStatus
  payment: PaymentStatus
  daysAgo: number
  hour: number
  minute: number
  lines: Array<{ id: string; qty: number; notes?: string }>
  customerNote?: string
}

const orderSeeds: OrderSeed[] = [
  {
    number: 1018,
    table: 2,
    status: 'NEW',
    payment: 'UNPAID',
    daysAgo: 0,
    hour: 13,
    minute: 24,
    lines: [
      { id: 'item-mashawi', qty: 1 },
      { id: 'item-hummus', qty: 2 },
      { id: 'item-lemon', qty: 2 },
    ],
    customerNote: 'بدون بصل مع المشاوي من فضلكم.',
  },
  {
    number: 1017,
    table: 5,
    status: 'NEW',
    payment: 'UNPAID',
    daysAgo: 0,
    hour: 13,
    minute: 12,
    lines: [
      { id: 'item-shish', qty: 2, notes: 'دجاج إضافي' },
      { id: 'item-fattoush', qty: 1 },
    ],
  },
  {
    number: 1016,
    table: 1,
    status: 'PREPARING',
    payment: 'UNPAID',
    daysAgo: 0,
    hour: 12,
    minute: 51,
    lines: [
      { id: 'item-kabab', qty: 2 },
      { id: 'item-tabbouleh', qty: 1 },
      { id: 'item-soda', qty: 3 },
    ],
  },
  {
    number: 1015,
    table: 3,
    status: 'ACCEPTED',
    payment: 'UNPAID',
    daysAgo: 0,
    hour: 12,
    minute: 40,
    lines: [
      { id: 'item-mashawi', qty: 2 },
      { id: 'item-mutabbal', qty: 1 },
    ],
    customerNote: 'الطاولة في الحديقة.',
  },
  {
    number: 1014,
    table: 7,
    status: 'READY',
    payment: 'PAID',
    daysAgo: 0,
    hour: 12,
    minute: 20,
    lines: [
      { id: 'item-shish', qty: 1 },
      { id: 'item-kunafa', qty: 1 },
    ],
  },
  {
    number: 1013,
    table: 4,
    status: 'SERVED',
    payment: 'PAID',
    daysAgo: 0,
    hour: 11,
    minute: 45,
    lines: [
      { id: 'item-kabab', qty: 1 },
      { id: 'item-hummus', qty: 1 },
      { id: 'item-tea', qty: 2 },
    ],
  },
  {
    number: 1012,
    table: 6,
    status: 'SERVED',
    payment: 'PAID',
    daysAgo: 0,
    hour: 11,
    minute: 10,
    lines: [
      { id: 'item-mashawi', qty: 1 },
      { id: 'item-baklava', qty: 2 },
    ],
  },
  {
    number: 1011,
    table: 8,
    status: 'CANCELLED',
    payment: 'UNPAID',
    daysAgo: 0,
    hour: 10,
    minute: 55,
    lines: [{ id: 'item-riyash', qty: 1 }],
    customerNote: 'تم الإلغاء بطلب من الزبون.',
  },
  {
    number: 1010,
    table: 2,
    status: 'SERVED',
    payment: 'PAID',
    daysAgo: 1,
    hour: 20,
    minute: 30,
    lines: [
      { id: 'item-mashawi', qty: 2 },
      { id: 'item-fattoush', qty: 2 },
      { id: 'item-soda', qty: 4 },
    ],
  },
  {
    number: 1009,
    table: 3,
    status: 'SERVED',
    payment: 'PARTIALLY_PAID',
    daysAgo: 1,
    hour: 19,
    minute: 15,
    lines: [
      { id: 'item-kabab', qty: 2 },
      { id: 'item-kunafa', qty: 2 },
    ],
  },
  {
    number: 1008,
    table: 5,
    status: 'SERVED',
    payment: 'PAID',
    daysAgo: 2,
    hour: 21,
    minute: 5,
    lines: [
      { id: 'item-shish', qty: 3 },
      { id: 'item-tabbouleh', qty: 2 },
      { id: 'item-lemon', qty: 3 },
    ],
  },
  {
    number: 1007,
    table: 1,
    status: 'SERVED',
    payment: 'PAID',
    daysAgo: 3,
    hour: 18,
    minute: 40,
    lines: [
      { id: 'item-mashawi', qty: 1 },
      { id: 'item-hummus', qty: 1 },
      { id: 'item-baklava', qty: 1 },
    ],
  },
  {
    number: 1006,
    table: 7,
    status: 'SERVED',
    payment: 'PAID',
    daysAgo: 5,
    hour: 20,
    minute: 10,
    lines: [
      { id: 'item-kabab', qty: 3 },
      { id: 'item-mutabbal', qty: 2 },
      { id: 'item-tea', qty: 3 },
    ],
  },
  {
    number: 1005,
    table: 4,
    status: 'SERVED',
    payment: 'REFUNDED',
    daysAgo: 8,
    hour: 19,
    minute: 25,
    lines: [
      { id: 'item-shish', qty: 2 },
      { id: 'item-fattoush', qty: 1 },
    ],
  },
  {
    number: 1004,
    table: 6,
    status: 'SERVED',
    payment: 'PAID',
    daysAgo: 12,
    hour: 20,
    minute: 0,
    lines: [
      { id: 'item-mashawi', qty: 2 },
      { id: 'item-kunafa', qty: 3 },
    ],
  },
  {
    number: 1003,
    table: 8,
    status: 'SERVED',
    payment: 'PAID',
    daysAgo: 18,
    hour: 18,
    minute: 30,
    lines: [
      { id: 'item-kabab', qty: 1 },
      { id: 'item-hummus', qty: 2 },
      { id: 'item-soda', qty: 2 },
    ],
  },
  {
    number: 1002,
    table: 2,
    status: 'SERVED',
    payment: 'PAID',
    daysAgo: 24,
    hour: 21,
    minute: 15,
    lines: [
      { id: 'item-mashawi', qty: 3 },
      { id: 'item-tabbouleh', qty: 2 },
      { id: 'item-baklava', qty: 2 },
    ],
  },
]

function buildOrders(): Order[] {
  return orderSeeds.map((seed) => {
    const id = `order-${seed.number}`
    const items = buildItems(id, seed.lines)
    const subtotal = items.reduce((sum, item) => sum + item.lineTotal, 0)
    const createdAt = at(seed.daysAgo, seed.hour, seed.minute)
    const order: Order = {
      id,
      orderNumber: seed.number,
      tableId: `table-${seed.table}`,
      status: seed.status,
      paymentStatus: seed.payment,
      subtotal,
      discountAmount: 0,
      totalAmount: subtotal,
      customerNote: seed.customerNote,
      createdAt,
      items,
    }
    if (seed.status !== 'NEW') order.acceptedAt = createdAt
    if (['PREPARING', 'READY', 'SERVED'].includes(seed.status)) {
      order.preparingAt = createdAt
    }
    if (['READY', 'SERVED'].includes(seed.status)) order.readyAt = createdAt
    if (seed.status === 'SERVED') order.servedAt = createdAt
    if (seed.status === 'CANCELLED') {
      order.cancelledAt = createdAt
      order.cancelledReason = 'إلغاء تجريبي'
    }
    return order
  })
}

function buildPayments(orders: Order[]): Payment[] {
  const payments: Payment[] = []
  for (const order of orders) {
    if (order.paymentStatus === 'UNPAID') continue
    const base = {
      id: `payment-${order.orderNumber}`,
      orderId: order.id,
      method: 'CASH' as const,
      receivedByUserId: 'user-admin',
      paidAt: order.servedAt ?? order.createdAt,
    }
    if (order.paymentStatus === 'PARTIALLY_PAID') {
      payments.push({
        ...base,
        amount: Math.round(order.totalAmount / 2),
        status: 'COMPLETED',
      })
    } else if (order.paymentStatus === 'REFUNDED') {
      payments.push({
        ...base,
        amount: order.totalAmount,
        status: 'REFUNDED',
      })
    } else {
      payments.push({
        ...base,
        amount: order.totalAmount,
        status: 'COMPLETED',
      })
    }
  }
  return payments
}

export function createSeedState(): StoreState {
  const orders = buildOrders()
  return {
    categories: seedCategories,
    menuItems: seedMenuItems,
    tables: seedTables,
    orders,
    payments: buildPayments(orders),
    users: seedUsers,
    settings: seedSettings,
  }
}
