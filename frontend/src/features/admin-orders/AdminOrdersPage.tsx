import { useEffect, useMemo, useState } from 'react'
import { useStore } from '../../context/StoreContext'
import { PageHeader } from '../../components/PageHeader'
import { Badge } from '../../components/Badge'
import { Modal } from '../../components/Modal'
import { EmptyState } from '../../components/EmptyState'
import { ReceiptIcon, SearchIcon } from '../../components/icons'
import { formatDateTime, formatMoney, formatTime, toDateInputValue } from '../../lib/format'
import {
  orderStatusLabels,
  orderStatusTone,
  paymentMethodLabels,
  paymentStatusLabels,
  paymentStatusTone,
} from '../../lib/labels'
import type { Order, OrderStatus, PaymentMethod } from '../../data/types'
import { endOfDay, parseDateInput, startOfDay } from '../../lib/stats'

const statusOptions: OrderStatus[] = [
  'NEW',
  'ACCEPTED',
  'PREPARING',
  'READY',
  'SERVED',
  'CANCELLED',
]

const methodOptions: PaymentMethod[] = ['CASH', 'CARD', 'OTHER']

function OrderDetailModal({ order, onClose }: { order: Order; onClose: () => void }) {
  const {
    tables,
    payments,
    settings,
    setOrderStatus,
    cancelOrder,
    recordPayment,
    refundPayment,
  } = useStore()
  const table = tables.find((entry) => entry.id === order.tableId)
  const orderPayments = payments.filter((payment) => payment.orderId === order.id)
  const netPaid = orderPayments.reduce((sum, payment) => {
    if (payment.status === 'COMPLETED') return sum + payment.amount
    return sum - payment.amount
  }, 0)
  const remaining = Math.max(0, order.totalAmount - netPaid)

  const [status, setStatus] = useState<OrderStatus>(order.status)
  const [cancelReason, setCancelReason] = useState('')
  const [amount, setAmount] = useState('')
  const [method, setMethod] = useState<PaymentMethod>('CASH')

  useEffect(() => {
    setStatus(order.status)
  }, [order.status])

  const handleStatus = () => {
    if (status !== order.status) setOrderStatus(order.id, status)
  }

  const handleCancel = () => {
    if (window.confirm('هل أنت متأكد من إلغاء هذا الطلب؟')) {
      cancelOrder(order.id, cancelReason)
      setCancelReason('')
    }
  }

  const handlePayment = () => {
    const value = amount.trim() ? Number(amount) : remaining
    if (!value || value <= 0) return
    recordPayment(order.id, { amount: value, method })
    setAmount('')
  }

  return (
    <Modal
      open
      title={`الطلب #${order.orderNumber}`}
      onClose={onClose}
      size="lg"
      footer={
        <div className="modal-actions">
          <button type="button" className="btn btn--ghost" onClick={onClose}>
            إغلاق
          </button>
        </div>
      }
    >
      <div className="order-detail">
        <div className="order-detail__meta">
          <div>
            <span className="order-detail__label">الطاولة</span>
            <strong>{table ? `طاولة ${table.tableNumber}` : '—'}</strong>
            {table?.label && <small>{table.label}</small>}
          </div>
          <div>
            <span className="order-detail__label">الوقت</span>
            <strong>{formatTime(order.createdAt)}</strong>
            <small>{formatDateTime(order.createdAt)}</small>
          </div>
          <div>
            <span className="order-detail__label">الحالة</span>
            <Badge tone={orderStatusTone[order.status]} dot>
              {orderStatusLabels[order.status]}
            </Badge>
          </div>
          <div>
            <span className="order-detail__label">الدفع</span>
            <Badge tone={paymentStatusTone[order.paymentStatus]}>
              {paymentStatusLabels[order.paymentStatus]}
            </Badge>
          </div>
        </div>

        <ul className="order-detail__items">
          {order.items.map((item) => (
            <li key={item.id}>
              <span className="order-detail__qty">{item.quantity}×</span>
              <div>
                <strong>{item.itemNameSnapshot}</strong>
                <small>{formatMoney(item.unitPrice, settings.currencyCode)} للوحدة</small>
                {item.notes && <span className="order-detail__note">{item.notes}</span>}
              </div>
              <span>{formatMoney(item.lineTotal, settings.currencyCode)}</span>
            </li>
          ))}
        </ul>

        {order.customerNote && (
          <div className="order-detail__note-box">
            <span>ملاحظة العميل</span>
            <p>{order.customerNote}</p>
          </div>
        )}

        <div className="order-detail__total">
          <span>الإجمالي</span>
          <strong>{formatMoney(order.totalAmount, settings.currencyCode)}</strong>
        </div>

        <div className="order-detail__section">
          <h3>تغيير الحالة</h3>
          <div className="inline-form">
            <select
              className="select"
              value={status}
              onChange={(event) => setStatus(event.target.value as OrderStatus)}
              aria-label="حالة الطلب"
            >
              {statusOptions.map((option) => (
                <option key={option} value={option}>
                  {orderStatusLabels[option]}
                </option>
              ))}
            </select>
            <button
              type="button"
              className="btn btn--dark"
              onClick={handleStatus}
              disabled={status === order.status}
            >
              تحديث الحالة
            </button>
          </div>
          <p className="muted small">
            تُسجَّل تغييرات الحالة الإدارية في سجل التدقيق عند ربط الخادم.
          </p>
        </div>

        {order.status !== 'CANCELLED' && (
          <div className="order-detail__section">
            <h3>إلغاء الطلب</h3>
            <div className="inline-form">
              <input
                className="input"
                type="text"
                value={cancelReason}
                onChange={(event) => setCancelReason(event.target.value)}
                placeholder="سبب الإلغاء"
                aria-label="سبب الإلغاء"
              />
              <button type="button" className="btn btn--danger" onClick={handleCancel}>
                إلغاء الطلب
              </button>
            </div>
          </div>
        )}

        <div className="order-detail__section">
          <h3>الدفعات</h3>
          {orderPayments.length === 0 ? (
            <p className="muted small">لا توجد دفعات مسجلة.</p>
          ) : (
            <ul className="payment-list">
              {orderPayments.map((payment) => (
                <li key={payment.id} className="payment-row">
                  <span>{formatMoney(payment.amount, settings.currencyCode)}</span>
                  <span>{paymentMethodLabels[payment.method]}</span>
                  <Badge tone={payment.status === 'COMPLETED' ? 'green' : 'red'}>
                    {payment.status === 'COMPLETED' ? 'مكتملة' : 'مسترجعة'}
                  </Badge>
                  <span className="muted small">{formatDateTime(payment.paidAt)}</span>
                  {payment.status === 'COMPLETED' && (
                    <button
                      type="button"
                      className="btn btn--ghost btn--sm"
                      onClick={() => refundPayment(payment.id)}
                    >
                      استرجاع
                    </button>
                  )}
                </li>
              ))}
            </ul>
          )}

          <div className="inline-form">
            <input
              className="input"
              type="number"
              min={0}
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              placeholder={`المبلغ المتبقي ${formatMoney(remaining, settings.currencyCode)}`}
              aria-label="مبلغ الدفعة"
            />
            <select
              className="select"
              value={method}
              onChange={(event) => setMethod(event.target.value as PaymentMethod)}
              aria-label="طريقة الدفع"
            >
              {methodOptions.map((option) => (
                <option key={option} value={option}>
                  {paymentMethodLabels[option]}
                </option>
              ))}
            </select>
            <button type="button" className="btn btn--gold" onClick={handlePayment}>
              تسجيل دفعة
            </button>
          </div>
        </div>
      </div>
    </Modal>
  )
}

export function AdminOrdersPage() {
  const { orders, tables, settings } = useStore()
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState<'ALL' | OrderStatus>('ALL')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [selectedId, setSelectedId] = useState<string | null>(null)

  const filtered = useMemo(() => {
    const fromDate = parseDateInput(from)
    const toDate = parseDateInput(to)
    const fromTime = fromDate ? startOfDay(fromDate).getTime() : null
    const toTime = toDate ? endOfDay(toDate).getTime() : null
    const term = search.trim()

    return orders
      .filter((order) => {
        if (status !== 'ALL' && order.status !== status) return false
        const created = new Date(order.createdAt).getTime()
        if (fromTime !== null && created < fromTime) return false
        if (toTime !== null && created > toTime) return false
        if (term) {
          const table = tables.find((entry) => entry.id === order.tableId)
          const matchesNumber = String(order.orderNumber).includes(term)
          const matchesTable = table ? String(table.tableNumber) === term : false
          if (!matchesNumber && !matchesTable) return false
        }
        return true
      })
      .sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      )
  }, [orders, tables, search, status, from, to])

  const selectedOrder = selectedId
    ? orders.find((order) => order.id === selectedId) ?? null
    : null

  return (
    <div className="admin-page">
      <PageHeader
        title="الطلبات"
        subtitle={`${filtered.length} طلب`}
        actions={
          <button
            type="button"
            className="btn btn--ghost"
            onClick={() => {
              setSearch('')
              setStatus('ALL')
              setFrom('')
              setTo('')
            }}
          >
            إعادة ضبط
          </button>
        }
      />

      <div className="filters">
        <div className="search-field">
          <SearchIcon />
          <input
            className="input"
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="رقم الطلب أو رقم الطاولة"
            aria-label="بحث"
          />
        </div>
        <select
          className="select"
          value={status}
          onChange={(event) => setStatus(event.target.value as 'ALL' | OrderStatus)}
          aria-label="تصفية بالحالة"
        >
          <option value="ALL">كل الحالات</option>
          {statusOptions.map((option) => (
            <option key={option} value={option}>
              {orderStatusLabels[option]}
            </option>
          ))}
        </select>
        <input
          className="input"
          type="date"
          value={from}
          max={toDateInputValue(new Date())}
          onChange={(event) => setFrom(event.target.value)}
          aria-label="من تاريخ"
        />
        <input
          className="input"
          type="date"
          value={to}
          onChange={(event) => setTo(event.target.value)}
          aria-label="إلى تاريخ"
        />
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<ReceiptIcon />}
          title="لا توجد طلبات مطابقة"
          description="جرّب تعديل البحث أو الفلاتر."
        />
      ) : (
        <div className="panel panel--flush">
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>رقم الطلب</th>
                  <th>الطاولة</th>
                  <th>الأصناف</th>
                  <th>الإجمالي</th>
                  <th>الدفع</th>
                  <th>الحالة</th>
                  <th>الوقت</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {filtered.map((order) => {
                  const table = tables.find((entry) => entry.id === order.tableId)
                  const itemCount = order.items.reduce(
                    (sum, item) => sum + item.quantity,
                    0,
                  )
                  return (
                    <tr key={order.id}>
                      <td className="text-strong">#{order.orderNumber}</td>
                      <td>{table ? `طاولة ${table.tableNumber}` : '—'}</td>
                      <td>{itemCount}</td>
                      <td>{formatMoney(order.totalAmount, settings.currencyCode)}</td>
                      <td>
                        <Badge tone={paymentStatusTone[order.paymentStatus]}>
                          {paymentStatusLabels[order.paymentStatus]}
                        </Badge>
                      </td>
                      <td>
                        <Badge tone={orderStatusTone[order.status]} dot>
                          {orderStatusLabels[order.status]}
                        </Badge>
                      </td>
                      <td className="muted">{formatTime(order.createdAt)}</td>
                      <td>
                        <button
                          type="button"
                          className="btn btn--ghost btn--sm"
                          onClick={() => setSelectedId(order.id)}
                        >
                          عرض
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {selectedOrder && (
        <OrderDetailModal
          key={selectedOrder.id}
          order={selectedOrder}
          onClose={() => setSelectedId(null)}
        />
      )}
    </div>
  )
}
