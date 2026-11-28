import { useState } from 'react'
import { useStore } from '../../context/StoreContext'
import { Link } from 'react-router-dom'
import { Logo } from '../../components/Logo'
import { QrImage } from '../../components/QrImage'
import { downloadTableQr } from '../../lib/qr'
import { PrintIcon, RefreshIcon, DownloadIcon } from '../../components/icons'

export function QrSignPage() {
  const { tables } = useStore()
  const [tableId, setTableId] = useState<string | null>(null)

  const activeTables = tables
    .filter((t) => t.isActive)
    .sort((a, b) => a.tableNumber - b.tableNumber)

  const table = tableId
    ? activeTables.find((t) => t.id === tableId) ?? null
    : null

  const handleDownload = () => {
    if (!table) return
    void downloadTableQr(table.publicToken, table.tableNumber)
  }

  return (
    <div className="qr-sign-page">
      <div className="qr-sign-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <div>
            <Link to="/admin/tables" className="back-link" style={{ color: 'inherit', textDecoration: 'none' }}>
              <span style={{ marginInlineEnd: 6 }}><RefreshIcon /></span>
              العودة إلى الطاولات
            </Link>
          </div>
          <button
            type="button"
            className="btn btn--ghost btn--sm"
            onClick={handleDownload}
          >
            <DownloadIcon />
            تحميل
          </button>
        </div>

        <Logo tone="light" size="lg" showText />

        {table ? (
          <>
            <h1>امسح الرمز</h1>
            <p>للعرض القائمة وطلب الطعام من طاولتك</p>

            <div className="qr-stage">
              <QrImage
                value={`${window.location.origin}/menu?table=${table.publicToken}`}
                size={260}
              />
            </div>

            <div className="table-badge big">
              طاولة {table.tableNumber}
              {table.label ? ` — ${table.label}` : ''}
            </div>

            <div className="qr-actions">
              <button
                type="button"
                className="btn btn--ghost btn--sm"
                onClick={() => window.print()}
              >
                <PrintIcon />
                طباعة
              </button>
            </div>

            <p className="qr-hint">
              الرابط: http://[IP الخادم]:5174/menu?table={table.publicToken}
            </p>
          </>
        ) : (
          <>
            <h1>اختر الطاولة</h1>
            <p>اختر طاولة لتصميم لافتة رمز QR الخاصة بها.</p>
            <div className="menu-form__fields" style={{ display: 'flex', flexDirection: 'column', gap: 8, alignItems: 'center' }}>
              <select
                className="select"
                value={tableId ?? ''}
                onChange={(e) => setTableId(e.target.value || null)}
                aria-label="اختر الطاولة"
                style={{ minWidth: 220 }}
              >
                <option value="">— اختر طاولة —</option>
                {activeTables.map((t) => (
                  <option key={t.id} value={t.id}>
                    طاولة {t.tableNumber} {t.label ? `— ${t.label}` : ''}
                  </option>
                ))}
              </select>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
