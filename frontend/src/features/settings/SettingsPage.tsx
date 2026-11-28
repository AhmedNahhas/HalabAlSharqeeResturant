import { useState } from 'react'
import { useStore } from '../../context/StoreContext'
import { PageHeader } from '../../components/PageHeader'
import { Modal } from '../../components/Modal'
import { Badge } from '../../components/Badge'
import { EmptyState } from '../../components/EmptyState'
import {
  PlusIcon,
  EditIcon,
} from '../../components/icons'
import type { User, UserRole } from '../../data/types'

function UserForm({
  user,
  onClose,
}: {
  user: User | null
  onClose: () => void
}) {
  const { addUser, updateUser } = useStore()
  const [fullName, setFullName] = useState(user?.fullName ?? '')
  const [username, setUsername] = useState(user?.username ?? '')
  const [role, setRole] = useState(user?.role ?? 'ADMIN')

  const handleSave = () => {
    if (!fullName.trim() || !username.trim()) return
    if (user) {
      updateUser(user.id, {
        fullName: fullName.trim(),
        username: username.trim(),
        role,
      })
    } else {
      addUser({ fullName: fullName.trim(), username: username.trim(), role })
    }
    onClose()
  }

  const roleOptions: UserRole[] = ['ADMIN', 'CHEF']

  return (
    <Modal
      open
      title={user ? 'تعديل مستخدم' : 'إضافة مستخدم'}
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
            disabled={!fullName.trim() || !username.trim()}
          >
            حفظ
          </button>
        </div>
      }
    >
      <div className="menu-form__fields">
        <label className="field">
          <span>الاسم الكامل</span>
          <input
            className="input"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="مثال: أبو محمد"
            aria-label="الاسم الكامل"
          />
        </label>
        <label className="field">
          <span>اسم المستخدم</span>
          <input
            className="input"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="مثال: admin"
            aria-label="اسم المستخدم"
          />
        </label>
        <label className="field">
          <span>الدور</span>
          <select
            className="select"
            value={role}
            onChange={(e) => setRole(e.target.value as UserRole)}
            aria-label="الدور"
          >
            {roleOptions.map((option) => (
              <option key={option} value={option}>
                {option === 'ADMIN' ? 'مدير' : 'شيف'}
              </option>
            ))}
          </select>
        </label>
      </div>
    </Modal>
  )
}

export function SettingsPage() {
  const {
    settings,
    updateSettings,
    users,
    toggleUserActive,
  } = useStore()
  const [editing, setEditing] = useState<User | 'new' | null>(null)
  const [restaurantName, setRestaurantName] = useState(settings.restaurantName)
  const [currencyCode, setCurrencyCode] = useState(settings.currencyCode)
  const [timezone, setTimezone] = useState(settings.timezone)

  const handleSettingsSave = () => {
    updateSettings({
      restaurantName: restaurantName.trim(),
      currencyCode: currencyCode.trim(),
      timezone: timezone.trim(),
    })
  }

  return (
    <div className="admin-page">
      <PageHeader
        title="الإعدادات"
        subtitle="إعدادات المطعم وإدارة المستخدمين"
      />

      <section className="panel">
        <div className="panel__head">
          <div>
            <h2>إعدادات المطعم</h2>
            <p className="panel__sub">
              الاسم، العملة، والمنطقة الزمنية
            </p>
          </div>
        </div>
        <form className="settings-form" onSubmit={(e) => {
          e.preventDefault()
          handleSettingsSave()
        }}>
          <label className="field">
            <span>اسم المطعم</span>
            <input
              className="input"
              value={restaurantName}
              onChange={(e) => setRestaurantName(e.target.value)}
              placeholder="مثال: مطعم لذّة"
              aria-label="اسم المطعم"
            />
          </label>
          <label className="field">
            <span>العملة</span>
            <select
              className="select"
              value={currencyCode}
              onChange={(e) => setCurrencyCode(e.target.value)}
              aria-label="العملة"
            >
              <option value="SYP">ل.س (اللبكة السورية)</option>
              <option value="USD">$ (الدولار الأمريكي)</option>
              <option value="SAR">ر.س (الريال السعودي)</option>
              <option value="AED">د.إ (الدرهم الإماراتي)</option>
              <option value="TRY">₺ (الليرة التركية)</option>
              <option value="EUR">€ (اليورو)</option>
            </select>
          </label>
          <label className="field">
            <span>المنطقة الزمنية</span>
            <input
              className="input"
              value={timezone}
              onChange={(e) => setTimezone(e.target.value)}
              placeholder="Asia/Damascus"
              aria-label="المنطقة الزمنية"
            />
          </label>
          <button type="submit" className="btn btn--gold">
            حفظ الإعدادات
          </button>
        </form>
      </section>

      <section className="panel" style={{ marginTop: 16 }}>
        <div className="panel__head">
          <div>
            <h2>إدارة المستخدمين</h2>
            <p className="panel__sub">
              حسابات المدير والشيف
            </p>
          </div>
          <button
            type="button"
            className="btn btn--gold"
            onClick={() => setEditing('new')}
          >
            <PlusIcon />
            مستخدم
          </button>
        </div>
        {users.length === 0 ? (
          <EmptyState title="لا يوجد مستخدمون" description="أضف مستخدماً أول." />
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>الاسم</th>
                  <th>اسم المستخدم</th>
                  <th>الدور</th>
                  <th>الحالة</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id}>
                    <td>{user.fullName}</td>
                    <td>{user.username}</td>
                    <td>
                      <Badge tone={user.role === 'ADMIN' ? 'blue' : 'green'}>
                        {user.role === 'ADMIN' ? 'مدير' : 'شيف'}
                      </Badge>
                    </td>
                    <td>
                      <Badge tone={user.isActive ? 'green' : 'gray'}>
                        {user.isActive ? 'نشط' : 'معطل'}
                      </Badge>
                    </td>
                    <td>
                      <div className="menu-row__actions">
                        <button
                          type="button"
                          className="btn btn--ghost btn--sm"
                          onClick={() => setEditing(user)}
                        >
                          <EditIcon />
                        </button>
                        <button
                          type="button"
                          className="btn btn--ghost btn--sm"
                          onClick={() => toggleUserActive(user.id)}
                        >
                          {user.isActive ? 'تعطيل' : 'تفعيل'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {editing && (
        <UserForm
          user={editing === 'new' ? null : editing}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  )
}
