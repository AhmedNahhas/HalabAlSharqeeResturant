import { Link, Outlet } from 'react-router-dom'
import { useStore } from '../context/StoreContext'
import { useCart } from '../context/CartContext'
import { Logo } from '../components/Logo'
import { CartIcon } from '../components/icons'

export function CustomerLayout() {
  const { tables } = useStore()
  const { tableToken, count } = useCart()
  const table = tables.find((item) => item.publicToken === tableToken)
  const menuHref = tableToken ? `/menu?table=${tableToken}` : '/menu'

  return (
    <div className="customer-app">
      <header className="customer-topbar">
        <div className="customer-topbar__inner">
          <Link to={menuHref} className="customer-topbar__brand" aria-label="حلب الشرقي">
            <Logo tone="light" />
          </Link>
          <div className="customer-topbar__actions">
            {table && (
              <span className="table-chip">طاولة {table.tableNumber}</span>
            )}
            <Link
              to="/cart"
              className="cart-button"
              aria-label={`طلبك، ${count} عنصر`}
            >
              <CartIcon />
              <span className="cart-button__label">طلبك</span>
              {count > 0 && <span className="cart-button__count">{count}</span>}
            </Link>
          </div>
        </div>
      </header>
      <main className="customer-main">
        <Outlet />
      </main>
    </div>
  )
}
