import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useStore } from '../../context/StoreContext'
import { useCart } from '../../context/CartContext'
import { FoodImage } from '../../components/FoodImage'
import { QuantityStepper } from '../../components/QuantityStepper'
import { EmptyState } from '../../components/EmptyState'
import { CartIcon, TrashIcon, WarningIcon } from '../../components/icons'
import { formatMoney } from '../../lib/format'

export function CartPage() {
  const {
    items,
    orderNote,
    setOrderNote,
    setQuantity,
    removeItem,
    setItemNote,
    tableToken,
    total,
    clear,
  } = useCart()
  const { tables, menuItems, settings, createOrder } = useStore()
  const navigate = useNavigate()
  const [error, setError] = useState('')

  const table =
    tables.find((entry) => entry.publicToken === tableToken) ??
    tables.find((entry) => entry.isActive)
  const menuById = new Map(menuItems.map((item) => [item.id, item]))
  const menuHref = tableToken ? `/menu?table=${tableToken}` : '/menu'

  const handleSubmit = () => {
    if (!table) {
      setError('تعذر تحديد الطاولة. يرجى مسح رمز الطاولة من جديد.')
      return
    }
    try {
      const order = createOrder({
        tableId: table.id,
        items: items.map((item) => ({
          menuItemId: item.menuItemId,
          quantity: item.quantity,
          notes: item.notes || undefined,
        })),
        customerNote: orderNote || undefined,
      })
      clear()
      navigate(`/orders/${order.id}`)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'تعذر إرسال الطلب')
    }
  }

  if (items.length === 0) {
    return (
      <div className="page-narrow">
        <EmptyState
          icon={<CartIcon />}
          title="طلبك فارغ"
          description="أضف بعض الأطباق من القائمة لتبدأ طلبك."
          action={
            <Link className="btn btn--gold" to={menuHref}>
              تصفح القائمة
            </Link>
          }
        />
      </div>
    )
  }

  return (
    <div className="cart-page">
      <div className="cart-page__head">
        <div>
          <h1>طلبك</h1>
          {table && (
            <p className="cart-page__table">
              طاولة {table.tableNumber}
              {table.label ? ` — ${table.label}` : ''}
            </p>
          )}
        </div>
        <Link className="back-link" to={menuHref}>
          إضافة المزيد
        </Link>
      </div>

      <div className="cart-layout">
        <div className="cart-items">
          {items.map((item) => {
            const menuItem = menuById.get(item.menuItemId)
            return (
              <div className="cart-item" key={item.menuItemId}>
                <div className="cart-item__thumb">
                  <FoodImage
                    name={item.name}
                    imagePath={menuItem?.imagePath}
                  />
                </div>
                <div className="cart-item__body">
                  <div className="cart-item__top">
                    <div>
                      <h3>{item.name}</h3>
                      {item.categoryName && (
                        <span className="cart-item__category">{item.categoryName}</span>
                      )}
                    </div>
                    <button
                      type="button"
                      className="icon-btn icon-btn--danger"
                      onClick={() => removeItem(item.menuItemId)}
                      aria-label={`حذف ${item.name}`}
                    >
                      <TrashIcon />
                    </button>
                  </div>
                  <div className="cart-item__controls">
                    <QuantityStepper
                      value={item.quantity}
                      onChange={(value) => setQuantity(item.menuItemId, value)}
                    />
                    <span className="cart-item__price">
                      {formatMoney(item.price * item.quantity, settings.currencyCode)}
                    </span>
                  </div>
                  <input
                    className="input input--sm"
                    type="text"
                    value={item.notes}
                    onChange={(event) =>
                      setItemNote(item.menuItemId, event.target.value)
                    }
                    placeholder="ملاحظات على هذا الصنف (اختياري)"
                    aria-label={`ملاحظات على ${item.name}`}
                  />
                </div>
              </div>
            )
          })}

          <div className="cart-note">
            <label htmlFor="order-note">ملاحظات عامة على الطلب (اختياري)</label>
            <textarea
              id="order-note"
              className="textarea"
              rows={3}
              value={orderNote}
              onChange={(event) => setOrderNote(event.target.value)}
              placeholder="مثال: بدون بصل، أو أي طلب خاص..."
            />
          </div>
        </div>

        <aside className="cart-summary">
          <h2>ملخص الطلب</h2>
          <div className="cart-summary__row">
            <span>عدد العناصر</span>
            <span>{items.reduce((sum, item) => sum + item.quantity, 0)}</span>
          </div>
          <div className="cart-summary__row">
            <span>المجموع</span>
            <span>{formatMoney(total, settings.currencyCode)}</span>
          </div>
          <div className="cart-summary__total">
            <span>الإجمالي</span>
            <strong>{formatMoney(total, settings.currencyCode)}</strong>
          </div>

          {error && (
            <div className="notice notice--error">
              <WarningIcon />
              {error}
            </div>
          )}

          <button
            type="button"
            className="btn btn--dark btn--block btn--lg"
            onClick={handleSubmit}
          >
            إرسال الطلب
          </button>
          <p className="cart-summary__hint">
            سيتم احتساب الأسعار النهائية من المطعم عند تأكيد الطلب.
          </p>
        </aside>
      </div>
    </div>
  )
}
