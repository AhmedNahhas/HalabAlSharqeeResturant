import { useState } from 'react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { Logo } from './Logo'
import {
  ChartIcon,
  DashboardIcon,
  KitchenIcon,
  LogoutIcon,
  MenuBookIcon,
  MenuIcon,
  ReceiptIcon,
  SettingsIcon,
  TableIcon,
} from './icons'

const navItems = [
  { to: '/admin', label: 'لوحة التحكم', icon: DashboardIcon, end: true },
  { to: '/admin/orders', label: 'الطلبات', icon: ReceiptIcon, end: false },
  { to: '/admin/menu', label: 'القائمة', icon: MenuBookIcon, end: false },
  { to: '/admin/tables', label: 'الطاولات', icon: TableIcon, end: false },
  { to: '/admin/reports', label: 'التقارير', icon: ChartIcon, end: false },
  { to: '/admin/settings', label: 'الإعدادات', icon: SettingsIcon, end: false },
]

export function AdminLayout() {
  const [open, setOpen] = useState(false)

  return (
    <div className="admin-app">
      <aside className={`admin-sidebar ${open ? 'is-open' : ''}`}>
        <div className="admin-sidebar__head">
          <Link to="/admin" className="admin-sidebar__brand" onClick={() => setOpen(false)}>
            <Logo tone="light" />
          </Link>
        </div>
        <nav className="admin-nav" aria-label="التنقل الإداري">
          {navItems.map((item) => {
            const Icon = item.icon
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `admin-nav__link ${isActive ? 'is-active' : ''}`
                }
              >
                <Icon />
                <span>{item.label}</span>
              </NavLink>
            )
          })}
        </nav>
        <div className="admin-sidebar__foot">
          <Link to="/kitchen" className="admin-nav__link" onClick={() => setOpen(false)}>
            <KitchenIcon />
            <span>شاشة المطبخ</span>
          </Link>
          <Link to="/login" className="admin-nav__link" onClick={() => setOpen(false)}>
            <LogoutIcon />
            <span>تسجيل الخروج</span>
          </Link>
        </div>
      </aside>

      {open && (
        <button
          type="button"
          className="admin-scrim"
          aria-label="إغلاق القائمة"
          onClick={() => setOpen(false)}
        />
      )}

      <div className="admin-main">
        <header className="admin-topbar">
          <button
            type="button"
            className="icon-btn admin-topbar__toggle"
            aria-label="القائمة"
            onClick={() => setOpen((value) => !value)}
          >
            <MenuIcon />
          </button>
          <span className="admin-topbar__title">لوحة الإدارة</span>
          <span className="admin-topbar__user">
            <span className="avatar" aria-hidden="true">م</span>
            <span>المدير</span>
          </span>
        </header>
        <div className="admin-content">
          <Outlet />
        </div>
      </div>
    </div>
  )
}
