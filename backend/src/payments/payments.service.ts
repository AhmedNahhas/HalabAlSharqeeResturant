import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'
import { CreatePaymentDto } from './dto/create-payment.dto'
import { PaymentRecordStatus, PaymentStatus, Prisma } from '@prisma/client'

@Injectable()
export class PaymentsService {
  constructor(private readonly prisma: PrismaService) {}

  private async recomputePaymentStatus(orderId: string) {
    const order = await this.prisma.order.findUnique({ where: { id: orderId } })
    if (!order) throw new NotFoundException('الطلب غير موجود')
    const payments = await this.prisma.payment.findMany({ where: { orderId } })
    const completed = payments
      .filter((p) => p.status === PaymentRecordStatus.COMPLETED)
      .reduce((s, p) => s.add(p.amount), new Prisma.Decimal(0))
    const refunded = payments
      .filter((p) => p.status === PaymentRecordStatus.REFUNDED)
      .reduce((s, p) => s.add(p.amount), new Prisma.Decimal(0))
    const net = completed.sub(refunded)
    const total = order.totalAmount

    let status: PaymentStatus
    if (refunded.gt(0) && net.lte(0)) status = PaymentStatus.REFUNDED
    else if (net.lte(0)) status = PaymentStatus.UNPAID
    else if (net.gte(total)) status = PaymentStatus.PAID
    else status = PaymentStatus.PARTIALLY_PAID

    await this.prisma.order.update({ where: { id: orderId }, data: { paymentStatus: status } })
    return status
  }

  async create(orderId: string, dto: CreatePaymentDto, receivedByUserId: string) {
    const order = await this.prisma.order.findUnique({ where: { id: orderId } })
    if (!order) throw new NotFoundException('الطلب غير موجود')
    if (order.status === 'CANCELLED') throw new BadRequestException('لا يمكن تسجيل دفعة لطلب ملغى')

    const payment = await this.prisma.payment.create({
      data: {
        orderId,
        amount: dto.amount,
        method: dto.method,
        status: PaymentRecordStatus.COMPLETED,
        receivedByUserId,
        note: dto.note,
      },
    })
    const paymentStatus = await this.recomputePaymentStatus(orderId)
    return { payment, paymentStatus }
  }

  async listForOrder(orderId: string) {
    return this.prisma.payment.findMany({
      where: { orderId },
      orderBy: { paidAt: 'desc' },
    })
  }

  async listAll() {
    return this.prisma.payment.findMany({ orderBy: { paidAt: 'desc' } })
  }

  async refund(paymentId: string, note?: string, receivedByUserId?: string) {
    const payment = await this.prisma.payment.findUnique({ where: { id: paymentId } })
    if (!payment) throw new NotFoundException('الدفعة غير موجودة')
    if (payment.status === PaymentRecordStatus.REFUNDED) {
      throw new BadRequestException('تم استرجاع هذه الدفعة مسبقاً')
    }
    const updated = await this.prisma.payment.update({
      where: { id: paymentId },
      data: { status: PaymentRecordStatus.REFUNDED, note: note ?? payment.note, receivedByUserId },
    })
    const paymentStatus = await this.recomputePaymentStatus(payment.orderId)
    return { payment: updated, paymentStatus }
  }
}