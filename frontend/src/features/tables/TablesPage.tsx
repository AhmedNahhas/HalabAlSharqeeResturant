import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useStore } from '../../context/StoreContext'
import { PageHeader } from '../../components/PageHeader'
import { Modal } from '../../components/Modal'
import { Badge } from '../../components/Badge'
import { EmptyState } from '../../components/EmptyState'
import {
  PlusIcon,
  EditIcon,
  RefreshIcon,
  DownloadIcon,
  TrashIcon,
} from '../../components/icons'
import { downloadTableQr } from '../../lib/qr'
import type { DiningTable } from '../../data/types'

function TableForm({
  table,
  onClose,
}: {
  table: DiningTable | null
  onClose: () => void
}) {
  const { addTable, updateTable } = useStore()
  const [tableNumber, setTableNumber] = useState(table?.tableNumber ?? '')
  const [label, setLabel] = useState(table?.label ?? '')

  const handleSave = () => {
    const number = Number(tableNumber)
    if (!number || number < 1) return
    if (table) {
      updateTable(table.id, { tableNumber: number, label: label || undefined })
    } else {
      addTable({ tableNumber: number, label: label || undefined })
    }
    onClose()
  }

  return (
    <Modal
      open
      title={table ? 'تعديل الطاولة' : 'إضافة طاولة'}
      onClose={onClose}
      size="sm"
      footer={
        <div className="modal-actions">
          <button type="button" className="btn btn--ghost" onClick={onClose}>
            إلغاء
          </button>
          <button
            type="button"
            className="btn btn--gold"
            onClick={handleSave}
            disabled={!tableNumber || Number(tableNumber) < 1}
          >
            حفظ
          </button>
        </div>
      }
    >
      <div className="menu-form__fields">
        <label className="field">
          <span>رقم الطاولة</span>
          <input
            className="input"
            type="number"
            min={1}
            value={tableNumber}
            onChange={(e) => setTableNumber(e.target.value)}
            placeholder="مثال: 5"
            aria-label="رقم الطاولة"
          />
        </label>
        <label className="field">
          <span>التصنيف (اختياري)</span>
          <input
            className="input"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            placeholder="مثال: قرب النافذة"
            aria-label="تصنيف الطاولة"
          />
        </label>
      </div>
    </Modal>
  )
}

export function TablesPage() {
  const {
    tables,
    updateTable,
    deactivateTable,
    rotateTableToken,
  } = useStore()
  const [searchParams] = useSearchParams()
  const token = searchParams.get('table') ?? ''
  const [editing, setEditing] = useState<DiningTable | 'new' | null>(null)

  const activeTables = tables.filter((t) => t.isActive).sort(
    (a, b) => a.tableNumber - b.tableNumber,
  )
  const inactiveTables = tables.filter((t) => !t.isActive).sort(
    (a, b) => a.tableNumber - b.tableNumber,
  )

  const handleDownload = (table: DiningTable) => {
    void downloadTableQr(table.publicToken, table.tableNumber)
  }

  return (
    <div className="admin-page">
      <PageHeader
        title="إدارة الطاولات"
        subtitle="إضافة وتعديل الطاولات ورموز QR الخاصة بها"
        actions={
          <button
            type="button"
            className="btn btn--gold"
            onClick={() => setEditing('new')}
          >
            <PlusIcon />
            إضافة طاولة
          </button>
        }
      />

      <div className="tables-toolbar">
        {token && (
          <div className="notice">
            رابط القائمة لهذه الجلسة: <code style={{ color: 'inherit' }}>{token}</code>
          </div>
        )}
        <Link to="/qr-sign" className="btn btn--ghost">
          <DownloadIcon />
          تصميم لافتة QR للطباعة
        </Link>
      </div>

      {activeTables.length === 0 && inactiveTables.length === 0 ? (
        <EmptyState
          title="لا توجد طاولات"
          description="أضف طاولة لتبدأ."
          action={
            <button
              type="button"
              className="btn btn--gold"
              onClick={() => setEditing('new')}
            >
              <PlusIcon />
              إضافة طاولة
            </button>
          }
        />
      ) : (
        <>
          <div className="panel panel--flush">
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>الطاولة</th>
                    <th>التصنيف</th>
                    <th>رمز QR</th>
                    <th>الحالة</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {activeTables.map((table) => (
                    <tr key={table.id}>
                      <td>
                        <div className="table-name">
                          طاولة {table.tableNumber}
                        </div>
                      </td>
                      <td>
                        <span className="muted small">{table.label || '—'}</span>
                      </td>
                      <td>
                        <span className="token-chip" title={table.publicToken}>
                          {table.publicToken}
                        </span>
                      </td>
                      <td>
                        <Badge tone="green">نشط</Badge>
                      </td>
                      <td>
                        <div className="menu-row__actions">
                          <button
                            type="button"
                            className="btn btn--ghost btn--sm"
                            onClick={() => setEditing(table)}
                            aria-label={`تعديل الطاولة ${table.tableNumber}`}
                          >
                            <EditIcon />
                          </button>
                          <button
                            type="button"
                            className="btn btn--ghost btn--sm"
                            onClick={() => rotateTableToken(table.id)}
                            title="تجديد الرمز"
                          >
                            <RefreshIcon />
                          </button>
                          <button
                            type="button"
                            className="btn btn--ghost btn--sm"
                            onClick={() => handleDownload(table)}
                            title="تحميل QR"
                          >
                            <DownloadIcon />
                          </button>
                          <button
                            type="button"
                            className="btn btn--ghost btn--sm btn--danger-text"
                            onClick={() => deactivateTable(table.id)}
                          >
                            <TrashIcon />
                            تعطيل
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {inactiveTables.map((table) => (
                    <tr key={table.id}>
                      <td>
                        <div className="table-name" style={{ opacity: 0.65 }}>
                          طاولة {table.tableNumber}
                        </div>
                      </td>
                      <td>
                        <span className="muted small">{table.label || '—'}</span>
                      </td>
                      <td>
                        <span className="token-chip" title={table.publicToken}>
                          {table.publicToken}
                        </span>
                      </td>
                      <td>
                        <Badge tone="gray">معطل</Badge>
                      </td>
                      <td>
                        <div className="menu-row__actions">
                          <button
                            type="button"
                            className="btn btn--ghost btn--sm"
                            onClick={() => setEditing(table)}
                          >
                            <EditIcon />
                          </button>
                          <button
                            type="button"
                            className="btn btn--ghost btn--sm"
                            onClick={() => updateTable(table.id, { isActive: true })}
                          >
                            إعادة تفعيل
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {editing && (
        <TableForm
          table={editing === 'new' ? null : editing}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  )
}
