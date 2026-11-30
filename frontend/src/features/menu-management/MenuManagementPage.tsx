import { useMemo, useRef, useState } from 'react'
import { useStore } from '../../context/StoreContext'
import { PageHeader } from '../../components/PageHeader'
import { Modal } from '../../components/Modal'
import { Badge } from '../../components/Badge'
import { FoodImage } from '../../components/FoodImage'
import { EmptyState } from '../../components/EmptyState'
import {
  EditIcon,
  ImageIcon,
  MenuBookIcon,
  PlusIcon,
  TrashIcon,
} from '../../components/icons'
import { formatMoney } from '../../lib/format'
import type { Category, MenuItem } from '../../data/types'

function MenuItemForm({
  item,
  defaultCategoryId,
  onClose,
}: {
  item: MenuItem | null
  defaultCategoryId: string
  onClose: () => void
}) {
  const { categories, settings, addMenuItem, updateMenuItem } = useStore()
  const [name, setName] = useState(item?.name ?? '')
  const [description, setDescription] = useState(item?.description ?? '')
  const [price, setPrice] = useState(item ? String(item.price) : '')
  const [categoryId, setCategoryId] = useState(
    item?.categoryId ?? defaultCategoryId,
  )
  const [imagePath, setImagePath] = useState(item?.imagePath ?? '')
  const [isAvailable, setIsAvailable] = useState(item?.isAvailable ?? true)
  const fileRef = useRef<HTMLInputElement>(null)

  const canSave = name.trim().length > 0 && Number(price) > 0 && categoryId

  const handleFile = (file: File | undefined) => {
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => setImagePath(String(reader.result))
    reader.readAsDataURL(file)
  }

  const handleSave = () => {
    if (!canSave) return
    const payload = {
      categoryId,
      name: name.trim(),
      description: description.trim() || undefined,
      price: Math.round(Number(price)),
      imagePath,
      isAvailable,
    }
    if (item) {
      updateMenuItem(item.id, payload)
    } else {
      addMenuItem(payload)
    }
    onClose()
  }

  return (
    <Modal
      open
      title={item ? 'تعديل الصنف' : 'إضافة صنف'}
      onClose={onClose}
      size="lg"
      footer={
        <div className="modal-actions">
          <button type="button" className="btn btn--ghost" onClick={onClose}>
            إلغاء
          </button>
          <button
            type="button"
            className="btn btn--gold"
            onClick={handleSave}
            disabled={!canSave}
          >
            حفظ
          </button>
        </div>
      }
    >
      <div className="menu-form">
        <div className="menu-form__media">
          <FoodImage name={name || 'صنف جديد'} imagePath={imagePath} />
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            hidden
            onChange={(event) => handleFile(event.target.files?.[0])}
          />
          <button
            type="button"
            className="btn btn--dark btn--block"
            onClick={() => fileRef.current?.click()}
          >
            <ImageIcon />
            {imagePath ? 'تغيير الصورة' : 'اختيار صورة'}
          </button>
          {imagePath && (
            <button
              type="button"
              className="btn btn--ghost btn--block btn--sm"
              onClick={() => setImagePath('')}
            >
              إزالة الصورة
            </button>
          )}
        </div>

        <div className="menu-form__fields">
          <label className="field">
            <span>اسم الصنف</span>
            <input
              className="input"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="مثال: كباب حلبي"
            />
          </label>
          <label className="field">
            <span>الوصف</span>
            <textarea
              className="textarea"
              rows={3}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="وصف قصير للصنف"
            />
          </label>
          <div className="field-row">
            <label className="field">
              <span>السعر ({settings.currencyCode})</span>
              <input
                className="input"
                type="number"
                min={0}
                value={price}
                onChange={(event) => setPrice(event.target.value)}
                placeholder="0"
              />
            </label>
            <label className="field">
              <span>القسم</span>
              <select
                className="select"
                value={categoryId}
                onChange={(event) => setCategoryId(event.target.value)}
              >
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <label className="switch-row">
            <input
              type="checkbox"
              checked={isAvailable}
              onChange={(event) => setIsAvailable(event.target.checked)}
            />
            <span>متوفر للطلب الآن</span>
          </label>
        </div>
      </div>
    </Modal>
  )
}

function CategoryForm({
  category,
  onClose,
}: {
  category: Category | null
  onClose: () => void
}) {
  const { addCategory, updateCategory } = useStore()
  const [name, setName] = useState(category?.name ?? '')
  const [description, setDescription] = useState(category?.description ?? '')

  const handleSave = () => {
    if (!name.trim()) return
    if (category) {
      updateCategory(category.id, {
        name: name.trim(),
        description: description.trim() || undefined,
      })
    } else {
      addCategory({ name: name.trim(), description: description.trim() || undefined })
    }
    onClose()
  }

  return (
    <Modal
      open
      title={category ? 'تعديل القسم' : 'إضافة قسم'}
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
            disabled={!name.trim()}
          >
            حفظ
          </button>
        </div>
      }
    >
      <div className="menu-form__fields">
        <label className="field">
          <span>اسم القسم</span>
          <input
            className="input"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="مثال: مشويات"
          />
        </label>
        <label className="field">
          <span>الوصف</span>
          <textarea
            className="textarea"
            rows={2}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="وصف اختياري"
          />
        </label>
      </div>
    </Modal>
  )
}

export function MenuManagementPage() {
  const {
    categories,
    menuItems,
    settings,
    deleteCategory,
    toggleCategoryActive,
    toggleMenuItemAvailability,
    updateMenuItem,
    deleteMenuItem,
  } = useStore()
  const [selected, setSelected] = useState('all')
  const [editingItem, setEditingItem] = useState<MenuItem | 'new' | null>(null)
  const [editingCategory, setEditingCategory] = useState<Category | 'new' | null>(
    null,
  )

  const sortedCategories = useMemo(
    () => [...categories].sort((a, b) => a.sortOrder - b.sortOrder),
    [categories],
  )

  const groups = useMemo(
    () =>
      sortedCategories
        .filter((category) => selected === 'all' || category.id === selected)
        .map((category) => ({
          category,
          items: menuItems
            .filter((item) => item.categoryId === category.id)
            .sort((a, b) => a.sortOrder - b.sortOrder),
        })),
    [sortedCategories, menuItems, selected],
  )

  const defaultCategoryId =
    selected !== 'all'
      ? selected
      : sortedCategories.find((category) => category.isActive)?.id ??
        sortedCategories[0]?.id ??
        ''

  return (
    <div className="admin-page">
      <PageHeader
        title="إدارة القائمة"
        subtitle="الأقسام والأصناف والأسعار والصور"
        actions={
          <div className="page-header__actions">
            <button
              type="button"
              className="btn btn--ghost"
              onClick={() => setEditingCategory('new')}
            >
              <PlusIcon />
              قسم
            </button>
            <button
              type="button"
              className="btn btn--gold"
              onClick={() => setEditingItem('new')}
              disabled={sortedCategories.length === 0}
            >
              <PlusIcon />
              إضافة صنف
            </button>
          </div>
        }
      />

      <div className="menu-admin">
        <aside className="panel menu-admin__aside">
          <div className="panel__head">
            <h2>الأقسام</h2>
          </div>
          <div className="category-list">
            <button
              type="button"
              className={`category-list__item ${selected === 'all' ? 'is-active' : ''}`}
              onClick={() => setSelected('all')}
            >
              <span>كل الأقسام</span>
              <span className="category-list__count">{menuItems.length}</span>
            </button>
            {sortedCategories.map((category) => {
              const count = menuItems.filter(
                (item) => item.categoryId === category.id,
              ).length
              return (
                <div
                  key={category.id}
                  className={`category-list__item ${
                    selected === category.id ? 'is-active' : ''
                  } ${!category.isActive ? 'is-inactive' : ''}`}
                >
                  <button
                    type="button"
                    className="category-list__main"
                    onClick={() => setSelected(category.id)}
                  >
                    <span>{category.name}</span>
                    <span className="category-list__count">{count}</span>
                  </button>
                  <div className="category-list__actions">
                    <button
                      type="button"
                      className="icon-btn icon-btn--sm"
                      onClick={() => setEditingCategory(category)}
                      aria-label={`تعديل ${category.name}`}
                    >
                      <EditIcon />
                    </button>
                    <button
                      type="button"
                      className="btn btn--ghost btn--xs"
                      onClick={() => toggleCategoryActive(category.id)}
                    >
                      {category.isActive ? 'تعطيل' : 'تفعيل'}
                    </button>
                    <button
                      type="button"
                      className="icon-btn icon-btn--sm icon-btn--danger"
                      title="حذف نهائي"
                      aria-label={`حذف ${category.name}`}
                      onClick={() => {
                        const count = menuItems.filter(
                          (item) => item.categoryId === category.id,
                        ).length
                        if (count > 0) {
                          window.alert(
                            'لا يمكن حذف قسم يحتوي على أصناف. احذف أو انقل الأصناف أولاً.',
                          )
                          return
                        }
                        if (
                          window.confirm(
                            `حذف القسم «${category.name}» نهائياً؟ لا يمكن التراجع.`,
                          )
                        ) {
                          deleteCategory(category.id)
                        }
                      }}
                    >
                      <TrashIcon />
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        </aside>

        <section className="menu-admin__content">
          {groups.every((group) => group.items.length === 0) ? (
            <EmptyState
              icon={<MenuBookIcon />}
              title="لا توجد أصناف"
              description="أضف صنفاً جديداً إلى القائمة."
              action={
                <button
                  type="button"
                  className="btn btn--gold"
                  onClick={() => setEditingItem('new')}
                  disabled={sortedCategories.length === 0}
                >
                  إضافة صنف
                </button>
              }
            />
          ) : (
            groups.map((group) =>
              group.items.length === 0 ? null : (
                <div className="panel menu-group" key={group.category.id}>
                  <div className="panel__head">
                    <h2>
                      {group.category.name}
                      {!group.category.isActive && (
                        <Badge tone="red">معطّل</Badge>
                      )}
                    </h2>
                    <span className="muted small">{group.items.length} صنف</span>
                  </div>
                  <ul className="menu-rows">
                    {group.items.map((item) => (
                      <li
                        key={item.id}
                        className={`menu-row ${!item.isActive ? 'is-inactive' : ''}`}
                      >
                        <div className="menu-row__thumb">
                          <FoodImage name={item.name} imagePath={item.imagePath} />
                        </div>
                        <div className="menu-row__info">
                          <div className="menu-row__title">
                            <strong>{item.name}</strong>
                            <div className="menu-row__badges">
                              <Badge tone={item.isAvailable ? 'green' : 'red'}>
                                {item.isAvailable ? 'متوفر' : 'غير متوفر'}
                              </Badge>
                              {!item.isActive && <Badge tone="gray">معطّل</Badge>}
                            </div>
                          </div>
                          {item.description && <p>{item.description}</p>}
                          <span className="price">
                            {formatMoney(item.price, settings.currencyCode)}
                          </span>
                        </div>
                        <div className="menu-row__actions">
                          <button
                            type="button"
                            className="btn btn--ghost btn--sm"
                            onClick={() => setEditingItem(item)}
                          >
                            <EditIcon />
                            تعديل
                          </button>
                          <button
                            type="button"
                            className="btn btn--ghost btn--sm"
                            onClick={() => toggleMenuItemAvailability(item.id)}
                          >
                            {item.isAvailable ? 'إيقاف التوفر' : 'إتاحة'}
                          </button>
                          {item.isActive ? (
                            <button
                              type="button"
                              className="btn btn--ghost btn--sm"
                              onClick={() => updateMenuItem(item.id, { isActive: false })}
                            >
                              تعطيل
                            </button>
                          ) : (
                            <button
                              type="button"
                              className="btn btn--ghost btn--sm"
                              onClick={() => updateMenuItem(item.id, { isActive: true })}
                            >
                              إعادة تفعيل
                            </button>
                          )}
                          <button
                            type="button"
                            className="btn btn--ghost btn--sm btn--danger-text"
                            onClick={() => {
                              if (
                                window.confirm(
                                  `حذف الصنف «${item.name}» نهائياً؟ لا يمكن التراجع.`,
                                )
                              ) {
                                deleteMenuItem(item.id)
                              }
                            }}
                          >
                            <TrashIcon />
                            حذف نهائي
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              ),
            )
          )}
        </section>
      </div>

      {editingItem && (
        <MenuItemForm
          item={editingItem === 'new' ? null : editingItem}
          defaultCategoryId={defaultCategoryId}
          onClose={() => setEditingItem(null)}
        />
      )}
      {editingCategory && (
        <CategoryForm
          category={editingCategory === 'new' ? null : editingCategory}
          onClose={() => setEditingCategory(null)}
        />
      )}
    </div>
  )
}
