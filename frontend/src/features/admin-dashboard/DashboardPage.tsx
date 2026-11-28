import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useStore } from '../../context/StoreContext'
import { PageHeader } from '../../components/PageHeader'
import { StatCard } from '../../components/StatCard'
import { ChartIcon, ReceiptIcon, TableIcon } from '../../components/icons'
import { RevenueChart } from './RevenueChart'
import { formatDate, formatMoney } from '../../lib/format'
import {
  getRevenueSeries,
  getTableStats,
  startOfDay,
  startOfMonth,
  startOfWeek,
  sumCollected,
  sumOrderValue,
  type Period,
} from '../../lib/stats'

const periodLabels: Record<Period, string> = {
  day: 'يومي',
  week: 'أسبوعي',
  month: 'شهري',
}

export function DashboardPage() {
  const { orders, payments, tables, settings } = useStore()
  const [period, setPeriod] = useState<Period>('day')

  const now = useMemo(() => new Date(), [])
  const todayStart = startOfDay(now)
  const weekStart = startOfWeek(now)
  const monthStart = startOfMonth(now)

  const revenueToday = sumCollected(payments, { from: todayStart, to: now })
  const revenueWeek = sumCollected(payments, { from: weekStart, to: now })
  const revenueMonth = sumCollected(payments, { from: monthStart, to: now })

  const monthRange = { from: monthStart, to: now }
  const orderValueMonth = sumOrderValue(orders, monthRange)
  const collectedMonth = sumCollected(payments, monthRange)

  const series = getRevenueSeries(payments, period, now)
  const tableStats = getTableStats(tables, orders, payments, monthRange)
  const ranking = tableStats.filter((row) => row.orderValue > 0).slice(0, 5)

  return (
    <div className="admin-page">
      <PageHeader
        title="لوحة التحكم"
        subtitle={formatDate(now.toISOString())}
        actions={
          <Link className="btn btn--ghost" to="/admin/reports">
            عرض التقارير
          </Link>
        }
      />

      <div className="stat-grid">
        <StatCard
          label="إيرادات اليوم"
          value={formatMoney(revenueToday, settings.currencyCode)}
          tone="green"
          icon={<ChartIcon />}
          hint="المبالغ المحصّلة فعلياً"
        />
        <StatCard
          label="إيرادات هذا الأسبوع"
          value={formatMoney(revenueWeek, settings.currencyCode)}
          tone="blue"
          icon={<ChartIcon />}
          hint="من بداية الأسبوع"
        />
        <StatCard
          label="إيرادات هذا الشهر"
          value={formatMoney(revenueMonth, settings.currencyCode)}
          tone="purple"
          icon={<ChartIcon />}
          hint="من بداية الشهر"
        />
      </div>

      <div className="dashboard-grid">
        <section className="panel">
          <div className="panel__head">
            <div>
              <h2>الإيرادات</h2>
              <p className="panel__sub">
                قيمة الطلبات {formatMoney(orderValueMonth, settings.currencyCode)} ·
                المحصّل {formatMoney(collectedMonth, settings.currencyCode)}
              </p>
            </div>
            <div className="segmented" role="tablist" aria-label="فترة المخطط">
              {(Object.keys(periodLabels) as Period[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={period === key}
                  className={`segmented__btn ${period === key ? 'is-active' : ''}`}
                  onClick={() => setPeriod(key)}
                >
                  {periodLabels[key]}
                </button>
              ))}
            </div>
          </div>
          <RevenueChart data={series} currencyCode={settings.currencyCode} />
        </section>

        <section className="panel">
          <div className="panel__head">
            <div>
              <h2>ترتيب الطاولات</h2>
              <p className="panel__sub">حسب قيمة الطلبات هذا الشهر</p>
            </div>
            <TableIcon className="panel__icon" />
          </div>
          {ranking.length === 0 ? (
            <p className="muted">لا توجد بيانات لهذا الشهر بعد.</p>
          ) : (
            <ol className="ranking">
              {ranking.map((row, index) => (
                <li key={row.table.id} className="ranking__item">
                  <span className={`ranking__rank ranking__rank--${index + 1}`}>
                    {index + 1}
                  </span>
                  <div className="ranking__info">
                    <strong>طاولة {row.table.tableNumber}</strong>
                    <span>{row.orderCount} طلب</span>
                  </div>
                  <span className="ranking__value">
                    {formatMoney(row.orderValue, settings.currencyCode)}
                  </span>
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>

      <section className="panel">
        <div className="panel__head">
          <div>
            <h2>إحصائيات الطاولات</h2>
            <p className="panel__sub">هذا الشهر — قيمة الطلبات منفصلة عن المبالغ المحصّلة</p>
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
              {tableStats.map((row) => (
                <tr key={row.table.id}>
                  <td>
                    <span className="table-name">
                      طاولة {row.table.tableNumber}
                      {row.table.label && <small>{row.table.label}</small>}
                    </span>
                  </td>
                  <td>{row.orderCount}</td>
                  <td>{formatMoney(row.orderValue, settings.currencyCode)}</td>
                  <td className="text-green">
                    {formatMoney(row.collected, settings.currencyCode)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
