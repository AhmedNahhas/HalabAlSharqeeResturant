import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useStore } from '../../context/StoreContext'
import { Badge } from '../../components/Badge'
import { EmptyState } from '../../components/EmptyState'
import { CheckIcon, ClockIcon, ReceiptIcon } from '../../components/icons'
import {
  formatDateTime,
  formatMoney,
  formatTime,
} from '../../lib/format'
import {
  orderStatusLabels,
  orderStatusTone,
  paymentStatusLabels,
  paymentStatusTone,
} from '../../lib/labels'
import type { OrderStatus } from '../../data/types'
import { api } from '../../lib/api'

const flow = ['NEW', 'ACCEPTED', 'PREPARING', 'READY', 'SERVED'] as const

const stepLabels: Record<Exclude<OrderStatus, 'CANCELLED'>, string> = {
  NEW: 'تم إرسال الطلب',
  ACCEPTED: 'تم قبول الطلب',
  PREPARING: 'قيد التحضير',
  READY: 'جاهز للتقديم',
  SERVED: 'تم التقديم',
}

type OrderWithTable = {
  id: string
  orderNumber: string
  status: OrderStatus
  paymentStatus: import('../../data/types').PaymentStatus
  createdAt: string
  acceptedAt?: string | null
  preparingAt?: string | null
  readyAt?: string | null
  servedAt?: string | null
  cancelledReason?: string | null
  customerNote?: string | null
  totalAmount: number
  items: Array<{
    id: string
    itemNameSnapshot: string
    quantity: number
    lineTotal: number
    notes?: string | null
  }>
  table?: { tableNumber: number; label?: string | null } | null
}

export function OrderTrackingPage() {
  const { orderId } = useParams()
  const { settings } = useStore()
  const [order, setOrder] = useState<OrderWithTable | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    if (!orderId) {
      setLoading(false)
      return
    }
    let token = ''
    try {
      token = sessionStorage.getItem(`hsh-order-token-${orderId}`) ?? ''
    } catch {
      token = ''
    }
    api
      .getPublicOrder(orderId, token)
      .then((o) => {
        if (active) setOrder(o as unknown as OrderWithTable)
      })
      .catch(() => {
        if (active) setOrder(null)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [orderId])

  if (loading) {
    return (
      <div className="page-narrow">
        <EmptyState
          icon={<ReceiptIcon />}
          title="جاري تحميل الطلب"
          description="يرجى الانتظار..."
        />
      </div>
    )
  }

  if (!order) {
    return (
      <div className="page-narrow">
        <EmptyState
          icon={<ReceiptIcon />}
          title="الطلب غير موجود"
          description="لم نتمكن من العثور على هذا الطلب."
          action={
            <Link className="btn btn--gold" to="/menu">
              العودة إلى القائمة
            </Link>
          }
        />
      </div>
    )
  }

  const currentIndex = flow.indexOf(order.status as (typeof flow)[number])
  const isCancelled = order.status === 'CANCELLED'

  const timestamps: Record<Exclude<OrderStatus, 'CANCELLED'>, string | undefined> = {
    NEW: order.createdAt,
    ACCEPTED: order.acceptedAt ?? undefined,
    PREPARING: order.preparingAt ?? undefined,
    READY: order.readyAt ?? undefined,
    SERVED: order.servedAt ?? undefined,
  }

  return (
    <div className="page-narrow tracking-page">
      <div className="tracking-head">
        <div>
          <span className="tracking-head__eyebrow">طلب رقم</span>
          <h1>#{order.orderNumber}</h1>
          <p>
            {order.table ? `طاولة ${order.table.tableNumber}` : 'طاولة'} —{' '}
            {formatDateTime(order.createdAt)}
          </p>
        </div>
        <div className="tracking-head__badges">
          <Badge tone={orderStatusTone[order.status]} dot>
            {orderStatusLabels[order.status]}
          </Badge>
          <Badge tone={paymentStatusTone[order.paymentStatus]}>
            {paymentStatusLabels[order.paymentStatus]}
          </Badge>
        </div>
      </div>

      {isCancelled ? (
        <div className="notice notice--error">
          تم إلغاء هذا الطلب
          {order.cancelledReason ? `: ${order.cancelledReason}` : '.'}
        </div>
      ) : (
        <div className="tracking-card">
          <ol className="timeline">
            {flow.map((step, index) => {
              const done = currentIndex >= index
              const active = currentIndex === index
              return (
                <li
                  key={step}
                  className={`timeline__item ${done ? 'is-done' : ''} ${
                    active ? 'is-active' : ''
                  }`}
                >
                  <span className="timeline__marker" aria-hidden="true">
                    {done ? <CheckIcon /> : <ClockIcon />}
                  </span>
                  <div className="timeline__text">
                    <strong>{stepLabels[step]}</strong>
                    {timestamps[step] && (
                      <span>{formatTime(timestamps[step] as string)}</span>
                    )}
                  </div>
                </li>
              )
            })}
          </ol>
          {order.status === 'NEW' && (
            <p className="tracking-card__hint">
              طلبك في انتظار قبول المطبخ. يمكنك تعديل الطلب في هذه المرحلة.
            </p>
          )}
        </div>
      )}

      <div className="tracking-card">
        <h2>تفاصيل الطلب</h2>
        <ul className="tracking-items">
          {order.items.map((item) => (
            <li key={item.id} className="tracking-item">
              <div className="tracking-item__main">
                <span className="tracking-item__qty">{item.quantity}×</span>
                <div>
                  <strong>{item.itemNameSnapshot}</strong>
                  {item.notes && <span className="tracking-item__note">{item.notes}</span>}
                </div>
              </div>
              <span>{formatMoney(item.lineTotal, settings.currencyCode)}</span>
            </li>
          ))}
        </ul>

        {order.customerNote && (
          <div className="tracking-note">
            <span>ملاحظة الطلب</span>
            <p>{order.customerNote}</p>
          </div>
        )}

        <div className="tracking-total">
          <span>الإجمالي</span>
          <strong>{formatMoney(order.totalAmount, settings.currencyCode)}</strong>
        </div>
      </div>

      <div className="tracking-actions">
        <Link className="btn btn--gold" to="/menu">
          العودة إلى القائمة
        </Link>
      </div>
    </div>
  )
}