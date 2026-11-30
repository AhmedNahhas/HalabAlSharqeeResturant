import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
  ConflictException,
} from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'
import { RealtimeGateway } from '../realtime/realtime.gateway'
import { CreateOrderDto, CreateOrderItemDto } from './dto/create-order.dto'
import { ModifyOrderDto } from './dto/modify-order.dto'
import { UpdateOrderStatusDto } from './dto/update-order-status.dto'
import { OrderStatus, PaymentStatus, Prisma } from '@prisma/client'
import { generateOrderAccessToken, hashToken } from '../common/utils/token.util'

const ALLOWED_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  NEW: ['ACCEPTED', 'CANCELLED'],
  ACCEPTED: ['PREPARING', 'CANCELLED'],
  PREPARING: ['READY', 'CANCELLED'],
  READY: ['SERVED'],
  SERVED: [],
  CANCELLED: [],
}

@Injectable()
export class OrdersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly realtime: RealtimeGateway,
  ) {}

  // ---------- Public: create ----------
  async createPublic(dto: CreateOrderDto, idempotencyKey?: string) {
    if (idempotencyKey) {
      const existing = await this.prisma.order.findUnique({ where: { idempotencyKey } })
      if (existing) {
        return { order: existing, orderAccessToken: null, replayed: true }
      }
    }

    const table = await this.prisma.diningTable.findUnique({ where: { publicToken: dto.tableToken } })
    if (!table || !table.isActive) {
      throw new NotFoundException('الطاولة غير موجودة أو غير مفعّلة')
    }
    if (!dto.items || dto.items.length === 0) {
      throw new BadRequestException('يجب إضافة أصناف إلى الطلب')
    }

    const menuItemIds = Array.from(new Set(dto.items.map((i) => i.menuItemId)))
    const menuItems = await this.prisma.menuItem.findMany({ where: { id: { in: menuItemIds } } })
    const menuMap = new Map(menuItems.map((m) => [m.id, m]))

    for (const line of dto.items) {
      const mi = menuMap.get(line.menuItemId)
      if (!mi || !mi.isActive) {
        throw new BadRequestException('أحد الأصناف غير موجود أو غير مفعّل')
      }
      if (!mi.isAvailable) {
        throw new BadRequestException(`الصنف «${mi.name}» غير متوفر حالياً`)
      }
    }

    const accessToken = generateOrderAccessToken()
    const accessTokenHash = hashToken(accessToken)

    const order = await this.prisma.$transaction(async (tx) => {
      await tx.$executeRaw`SELECT pg_advisory_xact_lock(918273)`
      const rows = await tx.$queryRaw<Array<{ max: bigint }>>`
        SELECT COALESCE(MAX("orderNumber"), 1000) AS max FROM orders
      `
      const nextNumber = BigInt(rows[0].max) + 1n

      const builtItems = dto.items.map((line) => {
        const mi = menuMap.get(line.menuItemId)!
        const unitPrice = new Prisma.Decimal(mi.price)
        const quantity = line.quantity
        const lineTotal = unitPrice.mul(quantity)
        return {
          menuItemId: mi.id,
          itemNameSnapshot: mi.name,
          unitPrice,
          quantity,
          lineTotal,
          notes: line.notes,
        }
      })

      const subtotal = builtItems.reduce((sum, it) => sum.add(it.lineTotal), new Prisma.Decimal(0))

      const created = await tx.order.create({
        data: {
          orderNumber: nextNumber,
          tableId: table.id,
          status: OrderStatus.NEW,
          paymentStatus: PaymentStatus.UNPAID,
          subtotal,
          discountAmount: new Prisma.Decimal(0),
          totalAmount: subtotal,
          customerNote: dto.customerNote,
          orderAccessTokenHash: accessTokenHash,
          idempotencyKey: idempotencyKey || null,
          items: { create: builtItems },
          statusHistory: {
            create: {
              newStatus: OrderStatus.NEW,
              note: 'تم إنشاء الطلب',
            },
          },
        },
        include: { items: true },
      })
      return created
    })

    this.realtime.emit('order.created', { id: order.id, orderNumber: order.orderNumber.toString() })

    return { order, orderAccessToken: accessToken, replayed: false }
  }

  // ---------- Public: access helpers ----------
  private async getOrderForToken(orderId: string, token?: string) {
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
      include: { items: true, table: true, statusHistory: { orderBy: { createdAt: 'asc' } } },
    })
    if (!order) throw new NotFoundException('الطلب غير موجود')
    if (!token || hashToken(token) !== order.orderAccessTokenHash) {
      throw new ForbiddenException('رمز الوصول غير صالح')
    }
    return order
  }

  async getPublicOrder(orderId: string, token?: string) {
    return this.getOrderForToken(orderId, token)
  }

  async getPublicStatus(orderId: string, token?: string) {
    const order = await this.getOrderForToken(orderId, token)
    return {
      id: order.id,
      orderNumber: order.orderNumber.toString(),
      status: order.status,
      paymentStatus: order.paymentStatus,
      createdAt: order.createdAt,
    }
  }

  async modifyPublic(orderId: string, token: string | undefined, dto: ModifyOrderDto) {
    const order = await this.getOrderForToken(orderId, token)
    if (order.status !== OrderStatus.NEW) {
      throw new ConflictException('لا يمكن تعديل الطلب بعد قبوله من المطبخ')
    }

    let builtItems: any[] | undefined
    if (dto.items) {
      if (dto.items.length === 0) throw new BadRequestException('يجب إضافة أصناف إلى الطلب')
      const ids = Array.from(new Set(dto.items.map((i) => i.menuItemId)))
      const menuItems = await this.prisma.menuItem.findMany({ where: { id: { in: ids } } })
      const map = new Map(menuItems.map((m) => [m.id, m]))
      builtItems = dto.items.map((line: CreateOrderItemDto) => {
        const mi = map.get(line.menuItemId)
        if (!mi || !mi.isActive) throw new BadRequestException('أحد الأصناف غير موجود أو غير مفعّل')
        if (!mi.isAvailable) throw new BadRequestException(`الصنف «${mi.name}» غير متوفر حالياً`)
        const unitPrice = new Prisma.Decimal(mi.price)
        return {
          menuItemId: mi.id,
          itemNameSnapshot: mi.name,
          unitPrice,
          quantity: line.quantity,
          lineTotal: unitPrice.mul(line.quantity),
          notes: line.notes,
        }
      })
    }

    const updated = await this.prisma.$transaction(async (tx) => {
      const data: Prisma.OrderUpdateInput = {}
      if (dto.customerNote !== undefined) data.customerNote = dto.customerNote

      if (builtItems) {
        const subtotal = builtItems.reduce((s, it) => s.add(it.lineTotal), new Prisma.Decimal(0))
        data.subtotal = subtotal
        data.totalAmount = subtotal
        await tx.orderItem.deleteMany({ where: { orderId } })
        data.items = { create: builtItems }
      }

      const result = await tx.order.update({
        where: { id: orderId },
        data,
        include: { items: true },
      })

      await tx.orderStatusHistory.create({
        data: {
          orderId,
          newStatus: result.status,
          note: 'تم تعديل الطلب من العميل',
        },
      })
      return result
    })

    this.realtime.emit('order.updated', { id: updated.id })
    return updated
  }

  async cancelPublic(orderId: string, token: string | undefined, reason?: string) {
    const order = await this.getOrderForToken(orderId, token)
    if (order.status !== OrderStatus.NEW) {
      throw new ConflictException('لا يمكن إلغاء الطلب بعد قبوله من المطبخ')
    }
    return this.applyStatus(orderId, OrderStatus.CANCELLED, null, reason || 'إلغاء من العميل')
  }

  // ---------- Shared status transition ----------
  async applyStatus(orderId: string, newStatus: OrderStatus, changedByUserId: string | null, note?: string) {
    return this.prisma.$transaction(async (tx) => {
      const order = await tx.order.findUnique({ where: { id: orderId } })
      if (!order) throw new NotFoundException('الطلب غير موجود')

      if (order.status === newStatus) return order

      const allowed = ALLOWED_TRANSITIONS[order.status] || []
      if (!allowed.includes(newStatus)) {
        throw new BadRequestException(`لا يمكن الانتقال من حالة ${order.status} إلى ${newStatus}`)
      }

      const now = new Date()
      const data: Prisma.OrderUpdateInput = { status: newStatus }
      if (newStatus === OrderStatus.ACCEPTED) data.acceptedAt = now
      if (newStatus === OrderStatus.PREPARING) data.preparingAt = now
      if (newStatus === OrderStatus.READY) data.readyAt = now
      if (newStatus === OrderStatus.SERVED) data.servedAt = now
      if (newStatus === OrderStatus.CANCELLED) {
        data.cancelledAt = now
        data.cancelledReason = note || null
      }

      const updated = await tx.order.update({ where: { id: orderId }, data })

      await tx.orderStatusHistory.create({
        data: {
          orderId,
          changedByUserId,
          oldStatus: order.status,
          newStatus,
          note,
        },
      })

      return updated
    })
  }

  async updateStatus(id: string, dto: UpdateOrderStatusDto, changedByUserId: string | null) {
    const updated = await this.applyStatus(id, dto.status, changedByUserId, dto.note)
    this.realtime.emit('order.status.updated', {
      id: updated.id,
      status: updated.status,
    })
    return updated
  }

  // ---------- Admin ----------
  async adminFindAll(filters: { search?: string; status?: OrderStatus; tableId?: string; from?: string; to?: string }) {
    const where: Prisma.OrderWhereInput = {}
    if (filters.status) where.status = filters.status
    if (filters.tableId) where.tableId = filters.tableId
    if (filters.search) {
      where.OR = [
        { orderNumber: Number(filters.search) as any },
        { table: { label: { contains: filters.search, mode: 'insensitive' } } },
      ]
    }
    if (filters.from || filters.to) {
      where.createdAt = {}
      if (filters.from) where.createdAt.gte = new Date(filters.from)
      if (filters.to) where.createdAt.lte = new Date(filters.to)
    }
    return this.prisma.order.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: { items: true, table: true },
      take: 200,
    })
  }

  async adminFindOne(id: string) {
    const order = await this.prisma.order.findUnique({
      where: { id },
      include: { items: true, table: true, statusHistory: { orderBy: { createdAt: 'asc' } }, payments: true },
    })
    if (!order) throw new NotFoundException('الطلب غير موجود')
    return order
  }

  async adminUpdate(id: string, dto: ModifyOrderDto, changedByUserId: string) {
    const order = await this.adminFindOne(id)
    let builtItems: any[] | undefined
    if (dto.items) {
      const ids = Array.from(new Set(dto.items.map((i) => i.menuItemId)))
      const menuItems = await this.prisma.menuItem.findMany({ where: { id: { in: ids } } })
      const map = new Map(menuItems.map((m) => [m.id, m]))
      builtItems = dto.items.map((line) => {
        const mi = map.get(line.menuItemId)
        const unitPrice = new Prisma.Decimal(mi ? mi.price : 0)
        return {
          menuItemId: mi ? mi.id : null,
          itemNameSnapshot: mi ? mi.name : 'صنف',
          unitPrice,
          quantity: line.quantity,
          lineTotal: unitPrice.mul(line.quantity),
          notes: line.notes,
        }
      })
    }

    const updated = await this.prisma.$transaction(async (tx) => {
      const data: Prisma.OrderUpdateInput = {}
      if (dto.customerNote !== undefined) data.customerNote = dto.customerNote
      if (builtItems) {
        const subtotal = builtItems.reduce((s, it) => s.add(it.lineTotal), new Prisma.Decimal(0))
        data.subtotal = subtotal
        data.totalAmount = subtotal
        await tx.orderItem.deleteMany({ where: { orderId: id } })
        data.items = { create: builtItems }
      }
      const result = await tx.order.update({ where: { id }, data, include: { items: true } })
      await tx.orderStatusHistory.create({
        data: {
          orderId: id,
          changedByUserId,
          oldStatus: order.status,
          newStatus: result.status,
          note: 'تعديل إداري للطلب',
        },
      })
      return result
    })

    this.realtime.emit('order.updated', { id: updated.id })
    return updated
  }

  async adminCancel(id: string, reason: string | undefined, changedByUserId: string) {
    const updated = await this.applyStatus(id, OrderStatus.CANCELLED, changedByUserId, reason || 'إلغاء إداري')
    this.realtime.emit('order.status.updated', { id: updated.id, status: updated.status })
    return updated
  }

  // ---------- Kitchen ----------
  async kitchenFindActive() {
    return this.prisma.order.findMany({
      where: { status: { in: [OrderStatus.NEW, OrderStatus.ACCEPTED, OrderStatus.PREPARING, OrderStatus.READY] } },
      orderBy: { createdAt: 'asc' },
      include: { items: true, table: true },
    })
  }

  async kitchenFindOne(id: string) {
    const order = await this.prisma.order.findUnique({
      where: { id },
      include: { items: true, table: true },
    })
    if (!order) throw new NotFoundException('الطلب غير موجود')
    return order
  }

  async kitchenHistory() {
    return this.prisma.order.findMany({
      where: { status: { in: [OrderStatus.SERVED, OrderStatus.CANCELLED] } },
      orderBy: { createdAt: 'desc' },
      include: { items: true, table: true },
      take: 100,
    })
  }
}