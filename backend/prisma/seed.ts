import { PrismaClient, UserRole, OrderStatus, PaymentStatus, PaymentMethod } from '@prisma/client'
import * as bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

const categories = [
  { name: 'مشويات', sortOrder: 1 },
  { name: 'مقبلات', sortOrder: 2 },
  { name: 'مشروبات', sortOrder: 3 },
  { name: 'حلويات', sortOrder: 4 },
]

const keyToName: Record<string, string> = {
  'cat-grill': 'مشويات',
  'cat-starters': 'مقبلات',
  'cat-drinks': 'مشروبات',
  'cat-desserts': 'حلويات',
}

const menuItems = [
  { key: 'cat-grill', name: 'مشاوي مشكلة', description: 'تشكيلة من الكباب والشيش طاووق وريش الغنم مع الخضار المشوية.', price: 95000, sortOrder: 1 },
  { key: 'cat-grill', name: 'كباب حلبي', description: 'كباب لحم مفروم على الطريقة الحلبية مع البقدونس والبصل.', price: 78000, sortOrder: 2 },
  { key: 'cat-grill', name: 'شيش طاووق', description: 'قطع دجاج متبلة بالزبادي والليمون مشوية على الفحم.', price: 68000, sortOrder: 3 },
  { key: 'cat-grill', name: 'ريش غنم', description: 'ريش غنم طازجة مشوية على الفحم مع خبز التنور.', price: 110000, sortOrder: 4, isAvailable: false },
  { key: 'cat-starters', name: 'حمص بالطحينة', description: 'حمص كريمي بالطحينة وزيت الزيتون وحبات الحمص المحمصة.', price: 22000, sortOrder: 1 },
  { key: 'cat-starters', name: 'متبل باذنجان', description: 'باذنجان مشوي على الفحم مع الطحينة والليمون.', price: 20000, sortOrder: 2 },
  { key: 'cat-starters', name: 'تبولة', description: 'بقدونس وبرغل وطماطم ونعناع مع عصير الليمون.', price: 18000, sortOrder: 3 },
  { key: 'cat-starters', name: 'فتوش', description: 'خضار طازجة مع خبز محمص ودبس الرمان.', price: 19000, sortOrder: 4 },
  { key: 'cat-drinks', name: 'عصير ليمون بالنعناع', description: 'ليمون طازج مع النعناع والثلج.', price: 12000, sortOrder: 1 },
  { key: 'cat-drinks', name: 'عرق سوس', description: 'شراب عرق السوس البارد المنعش.', price: 8000, sortOrder: 2 },
  { key: 'cat-drinks', name: 'شاي', description: 'شاي أحمر ساخن مع النعناع.', price: 7000, sortOrder: 3 },
  { key: 'cat-drinks', name: 'مشروب غازي', description: 'مشروب غازي بارد متنوع النكهات.', price: 9000, sortOrder: 4 },
  { key: 'cat-desserts', name: 'كنافة نابلسية', description: 'كنافة بالجبن مع القطر والفستق الحلبي.', price: 30000, sortOrder: 1 },
  { key: 'cat-desserts', name: 'بقلاوة', description: 'بقلاوة بالفستق الحلبي مقرمشة بالقطر.', price: 26000, sortOrder: 2 },
  { key: 'cat-desserts', name: 'مهلبية', description: 'مهلبية باردة بالحليب وماء الورد.', price: 18000, sortOrder: 3 },
]

const tableLabels = ['قرب النافذة', 'وسط القاعة', 'الحديقة', 'قرب المدخل', 'الشرفة', 'العائلة', 'الزاوية', 'القسم الخارجي']

async function main() {
  const passwordHash = await bcrypt.hash('admin', 10)

  const admin = await prisma.user.upsert({
    where: { username: 'admin' },
    update: {},
    create: { fullName: 'أبو محمد', username: 'admin', passwordHash, role: UserRole.ADMIN },
  })
  const chef = await prisma.user.upsert({
    where: { username: 'chef' },
    update: {},
    create: { fullName: 'الشيف أحمد', username: 'chef', passwordHash, role: UserRole.CHEF },
  })
  await prisma.user.upsert({
    where: { username: 'chef2' },
    update: {},
    create: { fullName: 'الشيف سامر', username: 'chef2', passwordHash, role: UserRole.CHEF },
  })

  const catIds: Record<string, string> = {}
  for (const c of categories) {
    const existing = await prisma.category.findFirst({ where: { name: c.name } })
    if (existing) {
      catIds[c.name] = existing.id
    } else {
      const created = await prisma.category.create({ data: { name: c.name, sortOrder: c.sortOrder } })
      catIds[c.name] = created.id
    }
  }

  for (const item of menuItems) {
    const existing = await prisma.menuItem.findFirst({ where: { name: item.name } })
    if (existing) continue
    await prisma.menuItem.create({
      data: {
        categoryId: catIds[keyToName[item.key]],
        name: item.name,
        description: item.description,
        price: item.price,
        isAvailable: (item as any).isAvailable ?? true,
        sortOrder: item.sortOrder,
      },
    })
  }

  for (let i = 0; i < tableLabels.length; i++) {
    const tableNumber = i + 1
    const existing = await prisma.diningTable.findUnique({ where: { tableNumber } })
    if (existing) continue
    await prisma.diningTable.create({
      data: {
        tableNumber,
        label: tableLabels[i],
        publicToken: `tbl-${tableNumber}-${Math.random().toString(36).slice(2, 12)}`,
      },
    })
  }

  await prisma.restaurantSettings.create({
    data: { restaurantName: 'حلب الشرقي', currencyCode: 'SYP', timezone: 'Asia/Damascus' },
  }).catch(() => undefined)

  console.log('Seed completed. Admin/chef demo users, categories, menu items, tables, settings ready.')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })