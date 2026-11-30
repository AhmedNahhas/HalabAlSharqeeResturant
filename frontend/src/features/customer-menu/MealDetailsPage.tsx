import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { useStore } from '../../context/StoreContext'
import { useCart } from '../../context/CartContext'
import { FoodImage } from '../../components/FoodImage'
import { QuantityStepper } from '../../components/QuantityStepper'
import { EmptyState } from '../../components/EmptyState'
import { Badge } from '../../components/Badge'
import { ArrowRightIcon, CartIcon } from '../../components/icons'
import { formatMoney } from '../../lib/format'

export function MealDetailsPage() {
  const { itemId } = useParams()
  const [searchParams] = useSearchParams()
  const token = searchParams.get('table') ?? ''
  const { menuItems, categories, settings, loading } = useStore()
  const { addItem, setTableToken } = useCart()
  const navigate = useNavigate()
  const [quantity, setQuantity] = useState(1)

  useEffect(() => {
    if (token) setTableToken(token)
  }, [token, setTableToken])

  const item = menuItems.find((entry) => entry.id === itemId && entry.isActive)
  const category = categories.find((entry) => entry.id === item?.categoryId)

  if (loading) {
    return (
      <div className="page-narrow">
        <EmptyState title="جاري التحميل" description="يرجى الانتظار..." />
      </div>
    )
  }

  if (!item) {
    return (
      <div className="page-narrow">
        <EmptyState
          title="الصنف غير موجود"
          description="ربما تم حذف هذا الصنف أو أنه لم يعد متاحاً."
          action={
            <Link className="btn btn--gold" to={token ? `/menu?table=${token}` : '/menu'}>
              العودة إلى القائمة
            </Link>
          }
        />
      </div>
    )
  }

  const handleAdd = () => {
    addItem(
      {
        menuItemId: item.id,
        name: item.name,
        price: item.price,
        categoryName: category?.name ?? '',
      },
      quantity,
    )
    navigate('/cart')
  }

  return (
    <div className="page-narrow meal-details">
      <Link
        to={token ? `/menu?table=${token}` : '/menu'}
        className="back-link"
      >
        <ArrowRightIcon />
        العودة إلى القائمة
      </Link>

      <div className="meal-details__card">
        <div className="meal-details__media">
          <FoodImage name={item.name} imagePath={item.imagePath} />
          {category && <span className="meal-details__category">{category.name}</span>}
        </div>
        <div className="meal-details__body">
          <div className="meal-details__title">
            <h1>{item.name}</h1>
            {!item.isAvailable && <Badge tone="red">غير متوفر حالياً</Badge>}
          </div>
          {item.description && <p className="meal-details__desc">{item.description}</p>}

          <div className="meal-details__price">
            <span>السعر</span>
            <strong>{formatMoney(item.price, settings.currencyCode)}</strong>
          </div>

          <div className="meal-details__qty">
            <span>الكمية</span>
            <QuantityStepper value={quantity} onChange={setQuantity} />
          </div>

          <button
            type="button"
            className="btn btn--gold btn--block btn--lg"
            onClick={handleAdd}
            disabled={!item.isAvailable}
          >
            <CartIcon />
            أضف إلى الطلب
          </button>
        </div>
      </div>
    </div>
  )
}
