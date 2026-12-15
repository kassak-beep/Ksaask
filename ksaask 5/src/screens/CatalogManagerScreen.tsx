import React, { useMemo, useState } from 'react';
import { ResilientImage } from '../components/ResilientImage';
import { CATEGORIES, getEffectivePrice, STORE_LOGO_URL } from '../data/initialData';
import { CategoryKey, Product } from '../types';

interface CatalogManagerScreenProps {
  products: Product[];
  onSaveProduct: (product: Omit<Product, 'id'>, existingId?: string) => void;
  onDeleteProduct: (productId: string) => void;
  onBackToStaff: () => void;
}

const FILTER_OPTIONS = ['الكل', 'أطقم عشاء', 'أجهزة منزلية', 'أدوات مطبخ', 'كريستال'];

export const CatalogManagerScreen: React.FC<CatalogManagerScreenProps> = ({
  products,
  onSaveProduct,
  onDeleteProduct,
  onBackToStaff,
}) => {
  const [filter, setFilter] = useState('الكل');
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'add' | 'edit' | 'discount'>('add');
  const [editingProductId, setEditingProductId] = useState<string | undefined>(undefined);

  const [fieldName, setFieldName] = useState('');
  const [fieldCategoryKey, setFieldCategoryKey] = useState<CategoryKey>('dinnerware');
  const [fieldPrice, setFieldPrice] = useState('120');
  const [fieldDiscount, setFieldDiscount] = useState('0');
  const [fieldStock, setFieldStock] = useState('5');
  const [fieldFeatured, setFieldFeatured] = useState(true);

  const filteredProducts = useMemo(() => {
    if (filter === 'الكل') return products;
    return products.filter((p) => p.categoryLabel === filter);
  }, [products, filter]);

  const previewFinal = useMemo(() => {
    const p = parseFloat(fieldPrice) || 0;
    const d = Math.max(0, Math.min(90, parseFloat(fieldDiscount) || 0));
    return p * (1 - d / 100);
  }, [fieldPrice, fieldDiscount]);

  const openAddModal = () => {
    setModalMode('add');
    setEditingProductId(undefined);
    setFieldName('');
    setFieldCategoryKey('dinnerware');
    setFieldPrice('120');
    setFieldDiscount('0');
    setFieldStock('6');
    setFieldFeatured(true);
    setModalOpen(true);
  };

  const openEditModal = (product: Product, mode: 'edit' | 'discount') => {
    setModalMode(mode);
    setEditingProductId(product.id);
    setFieldName(product.name);
    setFieldCategoryKey(product.categoryKey);
    setFieldPrice(String(product.price));
    setFieldDiscount(
      mode === 'discount' && product.discountPercent === 0
        ? '15'
        : String(product.discountPercent)
    );
    setFieldStock(String(product.stock));
    setFieldFeatured(product.featured !== false);
    setModalOpen(true);
  };

  const handleSave = () => {
    const price = Math.max(1, parseFloat(fieldPrice) || 0);
    const discountPercent = Math.max(0, Math.min(90, parseFloat(fieldDiscount) || 0));
    const stock = Math.max(0, parseInt(fieldStock, 10) || 0);
    const catDef = CATEGORIES.find((c) => c.key === fieldCategoryKey) || CATEGORIES[0];
    const existing = products.find((p) => p.id === editingProductId);

    onSaveProduct(
      {
        name: fieldName.trim() || 'صنف جديد',
        categoryKey: catDef.key,
        categoryLabel: catDef.title,
        subCategory: existing?.subCategory || catDef.subs[1] || 'الكل',
        description: existing?.description || `${catDef.title} • متوفر بالمعرض`,
        price,
        discountPercent,
        stock,
        unitLabel: existing?.unitLabel || 'قطع',
        image: existing?.image || catDef.image,
        featured: fieldFeatured,
      },
      editingProductId
    );
    setModalOpen(false);
  };

  return (
    <div className="min-h-full w-full bg-light-surface flex flex-col relative pb-8">
      {/* Sticky Header */}
      <header className="sticky top-0 z-20 bg-light-surface-container-lowest border-b border-light-outline-variant/50 px-page-margin py-gutter-md flex items-center justify-between gap-gutter-sm">
        <div className="flex items-center gap-gutter-sm min-w-0">
          <button
            type="button"
            onClick={onBackToStaff}
            aria-label="العودة للوحة الموظف"
            className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-low text-light-on-surface border border-light-outline-variant/60 shrink-0"
          >
            <span className="material-symbols-outlined text-[20px]">arrow_forward</span>
          </button>
          <ResilientImage
            src={STORE_LOGO_URL}
            alt="شعار كصك ستور"
            className="w-11 h-11 rounded object-contain bg-light-surface-container-lowest border border-light-outline-variant/40 p-gutter-xs shrink-0"
            fallbackIcon="storefront"
          />
          <div className="min-w-0">
            <h1 className="font-headline text-headline-md text-light-on-surface truncate">
              إدارة الأصناف
            </h1>
            <p className="font-body text-label-sm text-light-on-surface-variant truncate">
              كصك ستور • الأسعار والتخفيضات
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center gap-gutter-xs min-h-10 px-gutter-md rounded-full bg-light-primary text-light-on-primary shadow-sm hover:bg-light-primary-container transition-colors duration-state-change shrink-0 whitespace-nowrap"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            add
          </span>
          <span className="font-label text-label-lg">إضافة صنف</span>
        </button>
      </header>

      {/* Main Content */}
      <main className="flex-1 px-page-margin pt-gutter-lg flex flex-col gap-gutter-lg">
        {/* Category Filter Chips */}
        <div className="flex items-center gap-gutter-sm overflow-x-auto pb-gutter-xs">
          {FILTER_OPTIONS.map((opt) => {
            const active = filter === opt;
            const label = opt === 'الكل' ? `الكل (${products.length})` : opt;
            return (
              <button
                key={opt}
                type="button"
                onClick={() => setFilter(opt)}
                className={`min-h-9 px-gutter-md rounded-full font-body text-label-sm shrink-0 whitespace-nowrap transition-colors ${
                  active
                    ? 'bg-light-primary text-light-on-primary'
                    : 'bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant/60'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        {/* Product Management Cards */}
        <section aria-label="قائمة الأصناف" className="flex flex-col gap-gutter-md">
          {filteredProducts.map((product) => {
            const finalPrice = getEffectivePrice(product);
            const hasDiscount = product.discountPercent > 0;

            return (
              <article
                key={product.id}
                className="bg-light-surface-container-lowest text-light-on-surface rounded-lg p-gutter-md shadow-sm border border-light-outline-variant/50 flex flex-col gap-gutter-md"
              >
                <div className="flex items-start gap-gutter-md">
                  <ResilientImage
                    src={product.image}
                    alt={product.name}
                    className="w-20 h-20 rounded object-cover bg-light-surface-container-low shrink-0"
                  />
                  <div className="flex-1 min-w-0 flex flex-col gap-gutter-xs">
                    <div className="flex items-start justify-between gap-gutter-xs">
                      <h2 className="font-title text-title-md text-light-on-surface">
                        {product.name}
                      </h2>
                      {hasDiscount && (
                        <span className="inline-flex items-center px-gutter-sm py-gutter-xs rounded-full bg-warning-container text-on-warning-container font-mono text-label-sm shrink-0">
                          تخفيض {product.discountPercent}%
                        </span>
                      )}
                    </div>
                    <p className="font-body text-label-sm text-light-on-surface-variant">
                      {product.categoryLabel} • بالمخزن:{' '}
                      <span className="font-mono tabular-nums">{product.stock}</span>
                    </p>
                    <div className="flex items-center gap-gutter-sm pt-gutter-xs">
                      <span className="font-mono text-mono-md text-light-primary tabular-nums">
                        {finalPrice.toFixed(2)} د.ل
                      </span>
                      {hasDiscount && (
                        <span className="font-mono text-label-sm text-light-on-surface-variant line-through tabular-nums">
                          {product.price.toFixed(2)} د.ل
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <footer className="grid grid-cols-2 gap-gutter-sm pt-gutter-xs border-t border-light-outline-variant/40">
                  <button
                    type="button"
                    onClick={() => openEditModal(product, 'edit')}
                    className="min-h-10 px-gutter-md rounded-full bg-light-surface-container-low text-light-on-surface border border-light-outline-variant/60 hover:bg-light-surface-container flex items-center justify-center gap-gutter-xs"
                  >
                    <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                      edit
                    </span>
                    <span className="font-body text-label-sm">تعديل الصنف</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => openEditModal(product, 'discount')}
                    className="min-h-10 px-gutter-md rounded-full bg-light-primary/10 text-light-primary hover:bg-light-primary hover:text-light-on-primary transition-colors duration-state-change flex items-center justify-center gap-gutter-xs"
                  >
                    <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                      percent
                    </span>
                    <span className="font-body text-label-sm">
                      {hasDiscount ? 'تعديل التخفيض' : 'إضافة تخفيض'}
                    </span>
                  </button>
                </footer>
              </article>
            );
          })}
        </section>
      </main>

      {/* Add / Edit / Discount Modal Sheet */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-40 max-w-[390px] mx-auto bg-light-on-surface/50 flex items-end"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="w-full bg-light-surface rounded-t-xl p-gutter-lg flex flex-col gap-gutter-md shadow-xl border-t border-light-outline-variant"
            onClick={(e) => e.stopPropagation()}
          >
            <header className="flex items-center justify-between gap-gutter-sm border-b border-light-outline-variant/40 pb-gutter-sm">
              <h2 className="font-headline text-headline-md text-light-on-surface">
                {modalMode === 'add'
                  ? 'إضافة صنف جديد'
                  : modalMode === 'discount'
                    ? 'إضافة أو تعديل تخفيض'
                    : 'تعديل بيانات الصنف'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="إغلاق"
                className="w-10 h-10 rounded-full bg-light-surface-container-low flex items-center justify-center"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </header>

            <div className="flex flex-col gap-gutter-md">
              <div className="flex flex-col gap-gutter-xs">
                <label htmlFor="field-name" className="font-label text-label-lg text-light-on-surface">
                  اسم الصنف
                </label>
                <input
                  id="field-name"
                  type="text"
                  value={fieldName}
                  onChange={(e) => setFieldName(e.target.value)}
                  placeholder="مثال: طقم كؤوس كريستال 6 قطع"
                  className="w-full min-h-12 px-gutter-md rounded bg-light-surface-container-lowest border border-light-outline-variant/70 font-body text-body-md focus:border-light-primary focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-gutter-sm">
                <div className="flex flex-col gap-gutter-xs">
                  <label
                    htmlFor="field-category"
                    className="font-label text-label-lg text-light-on-surface"
                  >
                    الفئة
                  </label>
                  <select
                    id="field-category"
                    value={fieldCategoryKey}
                    onChange={(e) => setFieldCategoryKey(e.target.value as CategoryKey)}
                    className="w-full min-h-12 px-gutter-md rounded bg-light-surface-container-lowest border border-light-outline-variant/70 font-body text-body-md focus:border-light-primary focus:outline-none"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c.key} value={c.key}>
                        {c.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col gap-gutter-xs">
                  <label
                    htmlFor="field-stock"
                    className="font-label text-label-lg text-light-on-surface"
                  >
                    الكمية بالمخزن
                  </label>
                  <input
                    id="field-stock"
                    type="number"
                    min={0}
                    value={fieldStock}
                    onChange={(e) => setFieldStock(e.target.value)}
                    className="w-full min-h-12 px-gutter-md rounded bg-light-surface-container-lowest border border-light-outline-variant/70 font-mono text-mono-md tabular-nums focus:border-light-primary focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-gutter-sm">
                <div className="flex flex-col gap-gutter-xs">
                  <label
                    htmlFor="field-price"
                    className="font-label text-label-lg text-light-on-surface"
                  >
                    السعر (د.ل)
                  </label>
                  <input
                    id="field-price"
                    type="number"
                    step="0.5"
                    value={fieldPrice}
                    onChange={(e) => setFieldPrice(e.target.value)}
                    placeholder="145"
                    className="w-full min-h-12 px-gutter-md rounded bg-light-surface-container-lowest border border-light-outline-variant/70 font-mono text-mono-md tabular-nums focus:border-light-primary focus:outline-none"
                  />
                </div>
                <div className="flex flex-col gap-gutter-xs">
                  <label
                    htmlFor="field-discount"
                    className="font-label text-label-lg text-light-on-surface"
                  >
                    نسبة التخفيض (%)
                  </label>
                  <input
                    id="field-discount"
                    type="number"
                    min={0}
                    max={90}
                    value={fieldDiscount}
                    onChange={(e) => setFieldDiscount(e.target.value)}
                    placeholder="15"
                    className="w-full min-h-12 px-gutter-md rounded bg-light-surface-container-lowest border border-light-outline-variant/70 font-mono text-mono-md tabular-nums focus:border-light-primary focus:outline-none"
                  />
                </div>
              </div>

              <label className="flex items-center gap-gutter-sm p-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant/40 cursor-pointer">
                <input
                  type="checkbox"
                  checked={fieldFeatured}
                  onChange={(e) => setFieldFeatured(e.target.checked)}
                  className="w-4 h-4 rounded-sm text-light-primary border-light-outline focus:ring-light-primary"
                />
                <span className="font-body text-body-md text-light-on-surface">
                  عرض في قسم الأكثر طلباً بالرئيسية
                </span>
              </label>

              <div className="p-gutter-md rounded bg-light-surface-container-low flex items-center justify-between">
                <span className="font-body text-body-md text-light-on-surface-variant">
                  السعر النهائي للزبون:
                </span>
                <span className="font-mono text-mono-md text-light-primary tabular-nums">
                  {previewFinal.toFixed(2)} د.ل
                </span>
              </div>

              <div className="flex items-center gap-gutter-sm">
                <button
                  type="button"
                  onClick={handleSave}
                  className="flex-1 min-h-12 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg shadow-sm hover:bg-light-primary-container"
                >
                  حفظ التعديلات
                </button>
                {editingProductId && (
                  <button
                    type="button"
                    onClick={() => {
                      onDeleteProduct(editingProductId);
                      setModalOpen(false);
                    }}
                    aria-label="حذف الصنف"
                    className="min-h-12 px-gutter-md rounded-full bg-light-error-container text-light-on-error-container font-label text-label-lg hover:opacity-90"
                  >
                    حذف
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
