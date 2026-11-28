import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useStore } from '../../context/StoreContext'
import { Badge } from '../../components/Badge'
import { EmptyState } from '../../components/EmptyState'
import { Logo } from '../../components/Logo'
import { ClockIcon, KitchenIcon, LogoutIcon } from '../../components/icons'
import { formatTime, timeAgo } from '../../lib/format'
import {
  orderStatusLabels,
  orderStatusTone,
} from '../../lib/labels'
import type { Order, OrderStatus } from '../../data/types'

type KitchenTab = 'active' | 'ready' | 'history'

const tabLabels: Record<KitchenTab, string> = {
  active: 'قيد التنفيذ',
  ready: 'جاهزة',
  history: 'السجل',
}

const nextAction: Partial<
  Record<OrderStatus, { label: string; next: OrderStatus }>
> = {
  NEW: { label: 'قبول الطلب', next: 'ACCEPTED' },
  ACCEPTED: { label: 'بدء التحضير', next: 'PREPARING' },
  PREPARING: { label: 'جاهز', next: 'READY' },
  READY: { label: 'تم التقديم', next: 'SERVED' },
}

function OrderCard({
  order,
  tableNumber,
  onAdvance,
}: {
  order: Order
  tableNumber: number | undefined
  onAdvance: (orderId: string, status: OrderStatus) => void
}) {
  const action = nextAction[order.status]
  return (
    <article className={`kitchen-card ${order.status === 'NEW' ? 'is-new' : ''}`}>
      <header className="kitchen-card__head">
        <div className="kitchen-card__table">
          <span>طاولة</span>
          <strong>{tableNumber ?? '—'}</strong>
        </div>
        <div className="kitchen-card__meta">
          <span className="kitchen-card__number">طلب #{order.orderNumber}</span>
          <span className="kitchen-card__time">
            <ClockIcon />
            {formatTime(order.createdAt)} · {timeAgo(order.createdAt)}
          </span>
        </div>
        <Badge tone={orderStatusTone[order.status]} dot>
          {orderStatusLabels[order.status]}
        </Badge>
      </header>

      <ul className="kitchen-items">
        {order.items.map((item) => (
          <li key={item.id} className="kitchen-item">
            <span className="kitchen-item__qty">{item.quantity}×</span>
            <div className="kitchen-item__text">
              <strong>{item.itemNameSnapshot}</strong>
              {item.notes && <span className="kitchen-item__note">{item.notes}</span>}
            </div>
          </li>
        ))}
      </ul>

      {order.customerNote && (
        <div className="kitchen-note">
          <span>ملاحظة عامة</span>
          <p>{order.customerNote}</p>
        </div>
      )}

      {action && (
        <button
          type="button"
          className={`btn btn--block ${
            order.status === 'PREPARING' ? 'btn--green' : 'btn--gold'
          }`}
          onClick={() => onAdvance(order.id, action.next)}
        >
          {action.label}
        </button>
      )}
    </article>
  )
}

export function KitchenPage() {
  const { orders, tables, setOrderStatus } = useStore()
  const [tab, setTab] = useState<KitchenTab>('active')
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 30000)
    return () => window.clearInterval(timer)
  }, [])

  const activeOrders = useMemo(
    () =>
      orders
        .filter((order) =>
          ['NEW', 'ACCEPTED', 'PREPARING'].includes(order.status),
        )
        .sort(
          (a, b) =>
            new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
        ),
    [orders],
  )

  const readyOrders = useMemo(
    () =>
      orders
        .filter((order) => order.status === 'READY')
        .sort(
          (a, b) =>
            new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
        ),
    [orders],
  )

  const historyOrders = useMemo(
    () =>
      orders
        .filter((order) => ['SERVED', 'CANCELLED'].includes(order.status))
        .sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
        ),
    [orders],
  )

  const current =
    tab === 'active' ? activeOrders : tab === 'ready' ? readyOrders : historyOrders

  const tableNumber = (tableId: string) =>
    tables.find((table) => table.id === tableId)?.tableNumber

  const counts: Record<KitchenTab, number> = {
    active: activeOrders.length,
    ready: readyOrders.length,
    history: historyOrders.length,
  }

  return (
    <div className="kitchen-app">
      <header className="kitchen-topbar">
        <Link to="/kitchen" className="kitchen-topbar__brand">
          <Logo tone="light" size="sm" />
          <span className="kitchen-topbar__title">المطبخ</span>
        </Link>
        <div className="kitchen-topbar__right">
          <span className="live-chip">
            <span className="live-chip__dot" />
            مباشر
          </span>
          <span className="kitchen-clock">
            {now.toLocaleTimeString('ar-SY-u-nu-latn', {
              hour: '2-digit',
              minute: '2-digit',
            })}
          </span>
          <Link to="/login" className="icon-btn icon-btn--onDark" aria-label="تسجيل الخروج">
            <LogoutIcon />
          </Link>
        </div>
      </header>

      <div className="kitchen-tabs" role="tablist" aria-label="حالات الطلبات">
        {(Object.keys(tabLabels) as KitchenTab[]).map((key) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={tab === key}
            className={`kitchen-tab ${tab === key ? 'is-active' : ''}`}
            onClick={() => setTab(key)}
          >
            {tabLabels[key]}
            <span className="kitchen-tab__count">{counts[key]}</span>
          </button>
        ))}
      </div>

      <main className="kitchen-board">
        {current.length === 0 ? (
          <EmptyState
            icon={<KitchenIcon />}
            title="لا توجد طلبات"
            description={
              tab === 'active'
                ? 'ستظهر الطلبات الجديدة هنا فور وصولها.'
                : 'لا توجد طلبات في هذا القسم حالياً.'
            }
          />
        ) : (
          <div className="kitchen-grid">
            {current.map((order) => (
              <OrderCard
                key={order.id}
                order={order}
                tableNumber={tableNumber(order.tableId)}
                onAdvance={setOrderStatus}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
