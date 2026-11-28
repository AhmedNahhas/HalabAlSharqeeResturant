import type { DiningTable, Order, Payment } from '../data/types'
import { formatMonth, formatShortDate } from './format'

export type Period = 'day' | 'week' | 'month'

export interface Range {
  from?: Date
  to?: Date
}

export function startOfDay(date: Date): Date {
  const result = new Date(date)
  result.setHours(0, 0, 0, 0)
  return result
}

export function endOfDay(date: Date): Date {
  const result = new Date(date)
  result.setHours(23, 59, 59, 999)
  return result
}

export function startOfWeek(date: Date): Date {
  const result = startOfDay(date)
  result.setDate(result.getDate() - result.getDay())
  return result
}

export function startOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), 1)
}

export function periodStart(period: Period, now: Date): Date {
  if (period === 'day') return startOfDay(now)
  if (period === 'week') return startOfWeek(now)
  return startOfMonth(now)
}

function inRange(iso: string, range?: Range): boolean {
  if (!range) return true
  const time = new Date(iso).getTime()
  if (range.from && time < range.from.getTime()) return false
  if (range.to && time > range.to.getTime()) return false
  return true
}

export function sumOrderValue(orders: Order[], range?: Range): number {
  return orders
    .filter((order) => order.status !== 'CANCELLED' && inRange(order.createdAt, range))
    .reduce((sum, order) => sum + order.totalAmount, 0)
}

export function sumCollected(payments: Payment[], range?: Range): number {
  return payments
    .filter((payment) => inRange(payment.paidAt, range))
    .reduce((sum, payment) => {
      if (payment.status === 'COMPLETED') return sum + payment.amount
      return sum - payment.amount
    }, 0)
}

export interface TableStat {
  table: DiningTable
  orderCount: number
  orderValue: number
  collected: number
}

export function getTableStats(
  tables: DiningTable[],
  orders: Order[],
  payments: Payment[],
  range?: Range,
): TableStat[] {
  return tables
    .map((table) => {
      const tableOrders = orders.filter(
        (order) =>
          order.tableId === table.id &&
          order.status !== 'CANCELLED' &&
          inRange(order.createdAt, range),
      )
      const orderIds = new Set(tableOrders.map((order) => order.id))
      const tablePayments = payments.filter(
        (payment) => orderIds.has(payment.orderId) && inRange(payment.paidAt, range),
      )
      return {
        table,
        orderCount: tableOrders.length,
        orderValue: tableOrders.reduce((sum, order) => sum + order.totalAmount, 0),
        collected: sumCollected(tablePayments),
      }
    })
    .sort((a, b) => b.orderValue - a.orderValue)
}

export interface TopItem {
  name: string
  quantity: number
  total: number
}

export function getTopItems(
  orders: Order[],
  range?: Range,
  limit = 5,
): TopItem[] {
  const map = new Map<string, TopItem>()
  for (const order of orders) {
    if (order.status === 'CANCELLED') continue
    if (!inRange(order.createdAt, range)) continue
    for (const item of order.items) {
      const current = map.get(item.itemNameSnapshot) ?? {
        name: item.itemNameSnapshot,
        quantity: 0,
        total: 0,
      }
      current.quantity += item.quantity
      current.total += item.lineTotal
      map.set(item.itemNameSnapshot, current)
    }
  }
  return [...map.values()]
    .sort((a, b) => b.quantity - a.quantity)
    .slice(0, limit)
}

export interface RevenuePoint {
  label: string
  value: number
}

interface Bucket {
  start: Date
  end: Date
  label: string
}

function buildBuckets(period: Period, now: Date): Bucket[] {
  const buckets: Bucket[] = []
  if (period === 'day') {
    for (let i = 6; i >= 0; i -= 1) {
      const start = startOfDay(now)
      start.setDate(start.getDate() - i)
      const end = new Date(start)
      end.setDate(end.getDate() + 1)
      buckets.push({ start, end, label: formatShortDate(start.toISOString()) })
    }
    return buckets
  }
  if (period === 'week') {
    const thisWeek = startOfWeek(now)
    for (let i = 5; i >= 0; i -= 1) {
      const start = new Date(thisWeek)
      start.setDate(start.getDate() - i * 7)
      const end = new Date(start)
      end.setDate(end.getDate() + 7)
      buckets.push({ start, end, label: formatShortDate(start.toISOString()) })
    }
    return buckets
  }
  for (let i = 5; i >= 0; i -= 1) {
    const start = new Date(now.getFullYear(), now.getMonth() - i, 1)
    const end = new Date(now.getFullYear(), now.getMonth() - i + 1, 1)
    buckets.push({ start, end, label: formatMonth(start) })
  }
  return buckets
}

export function getRevenueSeries(
  payments: Payment[],
  period: Period,
  now = new Date(),
): RevenuePoint[] {
  return buildBuckets(period, now).map((bucket) => {
    const value = sumCollected(payments, {
      from: bucket.start,
      to: new Date(bucket.end.getTime() - 1),
    })
    return { label: bucket.label, value }
  })
}

export function parseDateInput(value: string): Date | undefined {
  if (!value) return undefined
  const [year, month, day] = value.split('-').map(Number)
  if (!year || !month || !day) return undefined
  return new Date(year, month - 1, day)
}
