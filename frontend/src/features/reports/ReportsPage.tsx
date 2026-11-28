import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useStore } from '../../context/StoreContext'
import { PageHeader } from '../../components/PageHeader'
import { StatCard } from '../../components/StatCard'
import { RevenueChart } from '../admin-dashboard/RevenueChart'
import { ChartIcon, ReceiptIcon, TableIcon } from '../../components/icons'
import {
  formatDate,
  formatMoney,
  toDateInputValue,
} from '../../lib/format'
import {
  getRevenueSeries,
  getTableStats,
  getTopItems,
  startOfDay,
  sumCollected,
  sumOrderValue,
  type Period,
} from '../../lib/stats'

const periodLabels: Record<Period, string> = {
  day: 'يومي',
  week: 'أسبوعي',
  month: 'شهري',
}

export function ReportsPage() {
  const { orders, payments, tables, settings } = useStore()
  const [period, setPeriod] = useState<Period>('month')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')

  const now = useMemo(() => new Date(), [])

  const range = useMemo(() => {
    const fromDate = from ? new Date(from) : undefined
    const toDate = to ? new Date(to) : undefined
    if (fromDate && toDate) return { from: startOfDay(fromDate), to: toDate }
    return undefined
  }, [from, to])

  const series = useMemo(
    () => getRevenueSeries(payments, period, now),
    [payments, period, now],
  )

  const monthRange = range ?? { from: startOfDay(now), to: now }
  const orderValueMonth = sumOrderValue(orders, monthRange)
  const collectedMonth = sumCollected(payments, monthRange)

  const tableStats = getTableStats(tables, orders, payments, monthRange)
  const topItems = getTopItems(orders, monthRange)

  const revenueToday = sumCollected(payments, {
    from: startOfDay(now),
    to: now,
  })

  return (
    <div className="admin-page">
      <PageHeader
        title="التقارير"
        subtitle={formatDate(now.toISOString())}
        actions={
          <Link className="btn btn--ghost" to="/admin">
            العودة إلى لوحة التحكم
          </Link>
        }
      />

      <div className="stat-grid">
        <StatCard
          label="المبلغ المحصّل اليوم"
          value={formatMoney(revenueToday, settings.currencyCode)}
          tone="green"
          icon={<ChartIcon />}
          hint="اليوم"
        />
        <StatCard
          label="قيمة الطلبات هذا المدى"
          value={formatMoney(orderValueMonth, settings.currencyCode)}
          tone="blue"
          icon={<ChartIcon />}
          hint="باستثناء الملغاة"
        />
        <StatCard
          label="المبالغ المحصّلة هذا المدى"
          value={formatMoney(collectedMonth, settings.currencyCode)}
          tone="purple"
          icon={<ReceiptIcon />}
          hint="المدفوعات المكتملة ناقص الاسترجاعات"
        />
      </div>

      <div className="reports-toolbar">
        <div className="segmented" role="tablist" aria-label="فترة التقرير">
          {(Object.keys(periodLabels) as Period[]).map((key) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={period === key && !range}
              className={`segmented__btn ${
                period === key && !range ? 'is-active' : ''
              }`}
              onClick={() => {
                setPeriod(key)
                setFrom('')
                setTo('')
              }}
            >
              {periodLabels[key]}
            </button>
          ))}
        </div>
        <div className="field" style={{ minWidth: 160 }}>
          <span>من تاريخ</span>
          <input
            className="input"
            type="date"
            value={from}
            max={toDateInputValue(new Date())}
            onChange={(e) => setFrom(e.target.value)}
            aria-label="من تاريخ"
          />
        </div>
        <div className="field" style={{ minWidth: 160 }}>
          <span>إلى تاريخ</span>
          <input
            className="input"
            type="date"
            value={to}
            max={toDateInputValue(new Date())}
            onChange={(e) => setTo(e.target.value)}
            aria-label="إلى تاريخ"
          />
        </div>
      </div>

      <div className="reports-grid">
        <section className="panel">
          <div className="panel__head">
            <div>
              <h2>مخطط الإيرادات</h2>
              <p className="panel__sub">
                المبالغ المحصّلة وفق الفترة المختارة
              </p>
            </div>
            <TableIcon className="panel__icon" />
          </div>
          <RevenueChart
            data={series}
            currencyCode={settings.currencyCode}
          />
        </section>

        <section className="panel">
          <div className="panel__head">
            <div>
              <h2>الأصناف الأكثر طلباً</h2>
              <p className="panel__sub">
                حسب الكمية في الفترة المختارة
              </p>
            </div>
            <ChartIcon className="panel__icon" />
          </div>
          {topItems.length === 0 ? (
            <p className="muted">لا توجد بيانات لهذه الفترة بعد.</p>
          ) : (
            <ul className="top-items">
              {topItems.map((item, index) => (
                <li key={item.name}>
                  <span>
                    {index + 1}. {item.name}
                  </span>
                  <span>
                    {item.quantity} × — {formatMoney(item.total, settings.currencyCode)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className="panel">
        <div className="panel__head">
          <div>
            <h2>إحصائيات الطاولات</h2>
            <p className="panel__sub">
              قيمة الطلبات والمبالغ المحصّلة لكل طاولة
            </p>
          </div>
          <ReceiptIcon className="panel__icon" />
        </div>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>الطاولة</th>
                <th>عدد الطلبات</th>
                <th>قيمة الطلبات</th>
                <th>المبالغ المحصّلة</th>
              </tr>
            </thead>
            <tbody>
              {tableStats.length === 0 ? (
                <tr>
                  <td colSpan={4} className="muted">
                    لا توجد بيانات لهذه الفترة بعد.
                  </td>
                </tr>
              ) : (
                tableStats.map((row) => (
                  <tr key={row.table.id}>
                    <td>
                      <span className="table-name">
                        طاولة {row.table.tableNumber}
                      </span>
                    </td>
                    <td>{row.orderCount}</td>
                    <td>{formatMoney(row.orderValue, settings.currencyCode)}</td>
                    <td className="text-green">
                      {formatMoney(row.collected, settings.currencyCode)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
