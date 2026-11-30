import { Injectable } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'
import { PaymentRecordStatus, Prisma, OrderStatus } from '@prisma/client'

function getOffsetMs(date: Date, tz: string): number {
  const dtf = new Intl.DateTimeFormat('en-US', {
    timeZone: tz,
    hour12: false,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  })
  const parts = dtf.formatToParts(date)
  const map: Record<string, string> = {}
  for (const p of parts) map[p.type] = p.value
  const hour = map.hour === '24' ? 0 : Number(map.hour)
  const asUTC = Date.UTC(
    Number(map.year),
    Number(map.month) - 1,
    Number(map.day),
    hour,
    Number(map.minute),
    Number(map.second),
  )
  return asUTC - date.getTime()
}

@Injectable()
export class ReportsService {
  constructor(private readonly prisma: PrismaService) {}

  private async tz(): Promise<string> {
    const settings = await this.prisma.restaurantSettings.findFirst()
    return settings?.timezone || 'Asia/Damascus'
  }

  private startOfDayUtc(now: Date, tz: string): Date {
    const offset = getOffsetMs(now, tz)
    const local = new Date(now.getTime() + offset)
    const startLocal = Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate())
    return new Date(startLocal - offset)
  }

  private startOfWeekUtc(now: Date, tz: string): Date {
    const dayStart = this.startOfDayUtc(now, tz)
    const offset = getOffsetMs(now, tz)
    const local = new Date(dayStart.getTime() + offset)
    // Week starts Saturday (getUTCDay: Sat=6)
    const diff = (local.getUTCDay() + 1) % 7 // days since Saturday
    return new Date(dayStart.getTime() - diff * 86400000)
  }

  private startOfMonthUtc(now: Date, tz: string): Date {
    const dayStart = this.startOfDayUtc(now, tz)
    const offset = getOffsetMs(now, tz)
    const local = new Date(dayStart.getTime() + offset)
    const startLocal = Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), 1)
    return new Date(startLocal - offset)
  }

  private async collectedBetween(from: Date, to: Date): Promise<Prisma.Decimal> {
    const payments = await this.prisma.payment.findMany({ where: { paidAt: { gte: from, lt: to } } })
    return payments.reduce((sum, p) => {
      const amt = new Prisma.Decimal(p.amount)
      return p.status === PaymentRecordStatus.REFUNDED ? sum.sub(amt) : sum.add(amt)
    }, new Prisma.Decimal(0))
  }

  private async orderValueBetween(from: Date, to: Date): Promise<Prisma.Decimal> {
    const orders = await this.prisma.order.findMany({
      where: { createdAt: { gte: from, lt: to }, status: { not: OrderStatus.CANCELLED } },
    })
    return orders.reduce((sum, o) => sum.add(o.totalAmount), new Prisma.Decimal(0))
  }

  async summary() {
    const tz = await this.tz()
    const now = new Date()
    const dayStart = this.startOfDayUtc(now, tz)
    const weekStart = this.startOfWeekUtc(now, tz)
    const monthStart = this.startOfMonthUtc(now, tz)

    const [dayValue, dayCollected, weekValue, weekCollected, monthValue, monthCollected] =
      await Promise.all([
        this.orderValueBetween(dayStart, now),
        this.collectedBetween(dayStart, now),
        this.orderValueBetween(weekStart, now),
        this.collectedBetween(weekStart, now),
        this.orderValueBetween(monthStart, now),
        this.collectedBetween(monthStart, now),
      ])

    return {
      timezone: tz,
      today: { orderValue: dayValue, collected: dayCollected },
      thisWeek: { orderValue: weekValue, collected: weekCollected },
      thisMonth: { orderValue: monthValue, collected: monthCollected },
    }
  }

  async revenue(from?: string, to?: string) {
    const tz = await this.tz()
    const toDate = to ? new Date(to) : new Date()
    const fromDate = from ? new Date(from) : this.startOfMonthUtc(toDate, tz)
    const collected = await this.collectedBetween(fromDate, toDate)
    const orderValue = await this.orderValueBetween(fromDate, toDate)
    return { from: fromDate, to: toDate, orderValue, collected }
  }

  async tables() {
    const tables = await this.prisma.diningTable.findMany({ orderBy: { tableNumber: 'asc' } })
    const result: Array<{
      tableId: string
      tableNumber: number
      label: string | null
      orderCount: number
      orderValue: Prisma.Decimal
      collected: Prisma.Decimal
    }> = []
    for (const t of tables) {
      const orders = await this.prisma.order.findMany({
        where: { tableId: t.id, status: { not: OrderStatus.CANCELLED } },
      })
      const orderValue = orders.reduce((s, o) => s.add(o.totalAmount), new Prisma.Decimal(0))
      const payments = await this.prisma.payment.findMany({
        where: { order: { tableId: t.id } },
      })
      const collected = payments.reduce((s, p) => {
        const amt = new Prisma.Decimal(p.amount)
        return p.status === PaymentRecordStatus.REFUNDED ? s.sub(amt) : s.add(amt)
      }, new Prisma.Decimal(0))
      result.push({
        tableId: t.id,
        tableNumber: t.tableNumber,
        label: t.label,
        orderCount: orders.length,
        orderValue,
        collected,
      })
    }
    return result.sort((a, b) => b.orderValue.sub(a.orderValue).toNumber())
  }

  async topItems(from?: string, to?: string) {
    const tz = await this.tz()
    const toDate = to ? new Date(to) : new Date()
    const fromDate = from ? new Date(from) : this.startOfMonthUtc(toDate, tz)
    const items = await this.prisma.orderItem.findMany({
      where: { order: { createdAt: { gte: fromDate, lt: toDate }, status: { not: OrderStatus.CANCELLED } } },
    })
    const map = new Map<string, { name: string; quantity: number; revenue: Prisma.Decimal }>()
    for (const it of items) {
      const key = it.itemNameSnapshot
      const entry = map.get(key) || { name: it.itemNameSnapshot, quantity: 0, revenue: new Prisma.Decimal(0) }
      entry.quantity += it.quantity
      entry.revenue = entry.revenue.add(it.lineTotal)
      map.set(key, entry)
    }
    return Array.from(map.values())
      .map((e) => ({ name: e.name, quantity: e.quantity, revenue: e.revenue }))
      .sort((a, b) => b.quantity - a.quantity)
  }

  async orders(from?: string, to?: string) {
    const tz = await this.tz()
    const toDate = to ? new Date(to) : new Date()
    const fromDate = from ? new Date(from) : this.startOfMonthUtc(toDate, tz)
    const grouped = await this.prisma.order.groupBy({
      by: ['status'],
      where: { createdAt: { gte: fromDate, lt: toDate } },
      _count: { _all: true },
    })
    return grouped.map((g) => ({ status: g.status, count: g._count._all }))
  }
}