import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useStore } from '../../context/StoreContext'
import { useCart } from '../../context/CartContext'
import { FoodImage } from '../../components/FoodImage'
import { EmptyState } from '../../components/EmptyState'
import { ArrowLeftIcon } from '../../components/icons'
import { formatMoney } from '../../lib/format'
import { api, type PublicTable } from '../../lib/api'

export function CustomerMenuPage() {
  const [searchParams] = useSearchParams()
  const token = searchParams.get('table') ?? ''
  const { categories, menuItems, settings } = useStore()
  const { setTableToken } = useCart()
  const [selected, setSelected] = useState('all')
  const [table, setTable] = useState<PublicTable | null>(null)
  const [invalidToken, setInvalidToken] = useState(false)

  useEffect(() => {
    if (token) setTableToken(token)
  }, [token, setTableToken])

  useEffect(() => {
    let active = true
    if (!token) {
      setTable(null)
      setInvalidToken(false)
      return
    }
    api
      .getPublicTable(token)
      .then((t) => {
        if (!active) return
        setTable(t)
        setInvalidToken(false)
      })
      .catch(() => {
        if (!active) return
        setTable(null)
        setInvalidToken(true)
      })
    return () => {
      active = false
    }
  }, [token])

  const activeCategories = useMemo(
    () =>
      categories
        .filter((category) => category.isActive)
        .sort((a, b) => a.sortOrder - b.sortOrder),
    [categories],
  )

  const visibleItems = useMemo(
    () =>
      menuItems
        .filter(
          (item) =>
            item.isActive &&
            item.isAvailable &&
            (selected === 'all' || item.categoryId === selected),
        )
        .sort((a, b) => a.sortOrder - b.sortOrder),
    [menuItems, selected],
  )

  const query = token ? `?table=${token}` : ''

  return (
    <div className="menu-page">
      <section className="menu-hero">
        <div className="menu-hero__content">
          <span className="menu-hero__eyebrow">مطعم حلب الشرقي</span>
          <h1>أهلاً بك، اختر طبقك المفضل</h1>
          <p>
            أطباق حلبية أصيلة تُحضّر طازجة. تصفح القائمة، أضف ما يعجبك إلى طلبك،
            وسيصلك إلى طاولتك.
          </p>
          <div className="menu-hero__meta">
            {table && <span className="table-badge">طاولة {table.tableNumber}</span>}
            {table?.label && <span className="menu-hero__label">{table.label}</span>}
          </div>
        </div>
        <div className="menu-hero__media">
          <FoodImage name="مشاوي مشكلة" className="menu-hero__image" />
        </div>
      </section>

      {invalidToken && (
        <div className="notice notice--warn">
          تعذر التعرف على رمز الطاولة في الرابط. يتم عرض قائمة تجريبية.
        </div>
      )}

      <section className="menu-section">
        <div className="menu-section__head">
          <h2>قائمة الطعام</h2>
          <span className="menu-section__count">{visibleItems.length} صنف</span>
        </div>

        <div className="category-bar" role="tablist" aria-label="أقسام القائمة">
          <button
            type="button"
            role="tab"
            aria-selected={selected === 'all'}
            className={`category-pill ${selected === 'all' ? 'is-active' : ''}`}
            onClick={() => setSelected('all')}
          >
            الكل
          </button>
          {activeCategories.map((category) => (
            <button
              key={category.id}
              type="button"
              role="tab"
              aria-selected={selected === category.id}
              className={`category-pill ${selected === category.id ? 'is-active' : ''}`}
              onClick={() => setSelected(category.id)}
            >
              {category.name}
            </button>
          ))}
        </div>

        {visibleItems.length === 0 ? (
          <EmptyState
            title="لا توجد أصناف متاحة"
            description="سيتم عرض الأصناف المتوفرة في هذا القسم قريباً."
          />
        ) : (
          <div className="meal-grid">
            {visibleItems.map((item) => (
              <Link
                key={item.id}
                to={`/menu/item/${item.id}${query}`}
                className="meal-card"
              >
                <div className="meal-card__media">
                  <FoodImage name={item.name} imagePath={item.imagePath} />
                </div>
                <div className="meal-card__body">
                  <h3>{item.name}</h3>
                  {item.description && <p>{item.description}</p>}
                  <div className="meal-card__foot">
                    <span className="price">
                      {formatMoney(item.price, settings.currencyCode)}
                    </span>
                    <span className="meal-card__cta">
                      عرض الطبق
                      <ArrowLeftIcon />
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
