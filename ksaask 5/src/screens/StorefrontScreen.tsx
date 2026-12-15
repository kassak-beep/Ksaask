import React, { useMemo, useState } from 'react';
import { ResilientImage } from '../components/ResilientImage';
import { CATEGORIES, getEffectivePrice, STORE_LOGO_URL } from '../data/initialData';
import { CategoryKey, Order, Product } from '../types';

interface StorefrontScreenProps {
  products: Product[];
  cartCount: number;
  cartSubtotal: number;
  activeOrder?: Order;
  onAddToCart: (productId: string) => void;
  onOpenCart: () => void;
  onOpenTracking: () => void;
  onOpenDeliveryDetails: () => void;
}

export const StorefrontScreen: React.FC<StorefrontScreenProps> = ({
  products,
  cartCount,
  cartSubtotal,
  activeOrder,
  onAddToCart,
  onOpenCart,
  onOpenTracking,
  onOpenDeliveryDetails,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategoryModal, setActiveCategoryModal] = useState<CategoryKey | null>(null);
  const [activeSubcat, setActiveSubcat] = useState('الكل');
  const [justAddedId, setJustAddedId] = useState<string | null>(null);

  const displayedProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) {
      const featured = products.filter((p) => p.featured);
      return featured.length > 0 ? featured : products.slice(0, 4);
    }
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(query) ||
        p.categoryLabel.toLowerCase().includes(query) ||
        p.subCategory.toLowerCase().includes(query) ||
        p.description.toLowerCase().includes(query)
    );
  }, [products, searchQuery]);

  const modalCategoryDef = useMemo(
    () => CATEGORIES.find((c) => c.key === activeCategoryModal) || null,
    [activeCategoryModal]
  );

  const modalProducts = useMemo(() => {
    if (!activeCategoryModal) return [];
    const byCat = products.filter((p) => p.categoryKey === activeCategoryModal);
    if (activeSubcat === 'الكل') return byCat;
    return byCat.filter((p) => p.subCategory === activeSubcat);
  }, [products, activeCategoryModal, activeSubcat]);

  const handleOpenCategory = (key: CategoryKey) => {
    setActiveCategoryModal(key);
    setActiveSubcat('الكل');
  };

  const handleAdd = (productId: string) => {
    onAddToCart(productId);
    setJustAddedId(productId);
    setTimeout(() => {
      setJustAddedId((curr) => (curr === productId ? null : curr));
    }, 900);
  };

  return (
    <div className="min-h-full w-full bg-light-surface flex flex-col relative pb-28">
      {/* Sticky Storefront Header */}
      <header className="sticky top-0 z-20 bg-light-surface-container-lowest border-b border-light-outline-variant/50 px-page-margin py-gutter-md flex items-center justify-between gap-gutter-sm">
        <div className="flex items-center gap-gutter-sm min-w-0">
          <ResilientImage
            src={STORE_LOGO_URL}
            alt="شعار كصك ستور"
            className="w-11 h-11 rounded object-contain bg-light-surface-container-lowest border border-light-outline-variant/40 p-gutter-xs shrink-0"
            fallbackIcon="storefront"
          />
          <div className="min-w-0">
            <h1 className="font-headline text-headline-md text-light-on-surface truncate">
              كصك ستور
            </h1>
            <p className="font-body text-label-sm text-light-on-surface-variant truncate">
              معرض مواد منزلية • تسوق واطلب
            </p>
          </div>
        </div>

        {/* Cart Icon Button with Badge */}
        <button
          type="button"
          onClick={onOpenCart}
          aria-label="سلة المشتريات"
          className="relative inline-flex items-center justify-center w-11 h-11 rounded-full bg-light-surface-container-low text-light-on-surface border border-light-outline-variant/60 hover:bg-light-surface-container transition-colors duration-state-change shrink-0"
        >
          <span className="material-symbols-outlined text-[20px]">shopping_bag</span>
          <span className="absolute -top-1 -left-1 min-w-[20px] h-5 px-1 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center font-mono text-label-sm tabular-nums">
            {cartCount}
          </span>
        </button>
      </header>

      {/* Main Scrollable Content */}
      <main className="flex-1 px-page-margin pt-gutter-lg flex flex-col gap-gutter-xl">
        {/* Contextual Active Order Banner */}
        {activeOrder && activeOrder.status === 'approved_hold' && (
          <button
            type="button"
            onClick={onOpenDeliveryDetails}
            className="w-full text-right bg-success-container text-on-success-container rounded-lg p-gutter-md border border-success/20 flex items-center justify-between gap-gutter-sm hover:opacity-95 transition-opacity"
          >
            <div className="flex items-center gap-gutter-sm min-w-0">
              <span
                className="material-symbols-outlined text-[20px] shrink-0"
                style={{ fontVariationSettings: "'FILL' 1" }}
              >
                verified
              </span>
              <div className="min-w-0">
                <p className="font-title text-label-lg truncate">
                  تمت الموافقة على طلبك #{activeOrder.id}
                </p>
                <p className="font-body text-label-sm truncate">
                  اضغط لإدخال موقع التوصيل وطريقة الدفع
                </p>
              </div>
            </div>
            <span className="material-symbols-outlined text-[20px] shrink-0">chevron_left</span>
          </button>
        )}

        {activeOrder &&
          (activeOrder.status === 'pending_verification' ||
            activeOrder.status === 'ready_to_prepare' ||
            activeOrder.status === 'ready_for_pickup' ||
            activeOrder.status === 'out_for_delivery' ||
            activeOrder.status === 'delivered') && (
            <button
              type="button"
              onClick={onOpenTracking}
              className={`w-full text-right rounded-lg p-gutter-md border flex items-center justify-between gap-gutter-sm transition-colors ${
                activeOrder.status === 'delivered'
                  ? 'bg-success-container/70 text-on-success-container border-success/20'
                  : 'bg-light-primary/10 text-light-primary border-light-primary/20 hover:bg-light-primary/15'
              }`}
            >
              <div className="flex items-center gap-gutter-sm min-w-0">
                <span className="material-symbols-outlined text-[20px] shrink-0">
                  {activeOrder.status === 'delivered'
                    ? 'check_circle'
                    : activeOrder.status === 'pending_verification'
                      ? 'hourglass_top'
                      : 'local_shipping'}
                </span>
                <div className="min-w-0">
                  <p className="font-title text-label-lg truncate">
                    {activeOrder.status === 'delivered'
                      ? `تم تسليم طلبك #${activeOrder.id} بنجاح`
                      : activeOrder.status === 'pending_verification'
                        ? `طلب #${activeOrder.id} بانتظار التحقق من المحل`
                        : `طلب #${activeOrder.id} قيد التنفيذ`}
                  </p>
                  <p className="font-body text-label-sm text-light-on-surface-variant truncate">
                    اضغط لمتابعة حالة الطلب المباشرة
                  </p>
                </div>
              </div>
              <span className="material-symbols-outlined text-[20px] shrink-0">chevron_left</span>
            </button>
          )}

        {/* Search Bar */}
        <div className="relative">
          <span className="material-symbols-outlined text-[20px] text-light-on-surface-variant absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none">
            search
          </span>
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="ابحث عن طقم عشاء، كريستال، أدوات مطبخ..."
            className="w-full min-h-12 pr-11 pl-4 rounded-full bg-light-surface-container-lowest border border-light-outline-variant/70 font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:outline-none"
          />
        </div>

        {/* Categories Grid */}
        {!searchQuery.trim() && (
          <section aria-label="فئات المعرض" className="flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between">
              <h2 className="font-title text-title-md text-light-on-surface">تصفح حسب الفئة</h2>
              <span className="font-body text-label-sm text-light-on-surface-variant">
                اضغط لفتح التقسيمة
              </span>
            </div>

            <div className="grid grid-cols-2 gap-gutter-md items-stretch">
              {CATEGORIES.map((cat) => {
                const catProducts = products.filter((p) => p.categoryKey === cat.key);
                const minPrice =
                  catProducts.length > 0
                    ? Math.min(...catProducts.map((p) => getEffectivePrice(p)))
                    : cat.startsFrom;

                return (
                  <button
                    key={cat.key}
                    type="button"
                    onClick={() => handleOpenCategory(cat.key)}
                    className="h-full text-right bg-light-surface-container-lowest rounded-lg p-gutter-sm shadow-sm border border-light-outline-variant/40 hover:border-light-primary transition-colors duration-state-change flex flex-col gap-gutter-sm"
                  >
                    <ResilientImage
                      src={cat.image}
                      alt={cat.title}
                      className="w-full h-28 rounded object-cover bg-light-surface-container-low"
                    />
                    <div className="px-gutter-xs pb-gutter-xs flex flex-col gap-gutter-xs w-full">
                      <div className="flex items-center justify-between gap-gutter-xs">
                        <h3 className="font-title text-title-md text-light-on-surface">
                          {cat.title}
                        </h3>
                        <span className="material-symbols-outlined text-[18px] text-light-primary">
                          chevron_left
                        </span>
                      </div>
                      <p className="font-body text-label-sm text-light-on-surface-variant">
                        تبدأ من {Math.round(minPrice)} د.ل
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {/* Featured Products with Photo & Price */}
        <section aria-label="منتجات مختارة" className="flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between">
            <h2 className="font-title text-title-md text-light-on-surface">
              {searchQuery.trim() ? 'نتائج البحث' : 'الأكثر طلباً في المعرض'}
            </h2>
            <span className="font-body text-label-sm text-light-on-surface-variant">
              متوفر للتحقق الفوري
            </span>
          </div>

          {displayedProducts.length === 0 ? (
            <div className="bg-light-surface-container-lowest rounded-lg p-gutter-xl border border-light-outline-variant/40 text-center flex flex-col items-center gap-gutter-sm">
              <span className="material-symbols-outlined text-[28px] text-light-on-surface-variant">
                search_off
              </span>
              <p className="font-body text-body-md text-light-on-surface-variant">
                لا توجد منتجات مطابقة لعبارة البحث "{searchQuery}"
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-gutter-md">
              {displayedProducts.map((product) => {
                const effectivePrice = getEffectivePrice(product);
                const hasDiscount = product.discountPercent > 0;
                const isJustAdded = justAddedId === product.id;

                return (
                  <article
                    key={product.id}
                    className="bg-light-surface-container-lowest rounded-lg p-gutter-md shadow-sm border border-light-outline-variant/40 flex items-center gap-gutter-md"
                  >
                    <ResilientImage
                      src={product.image}
                      alt={product.name}
                      className="w-20 h-20 rounded object-cover bg-light-surface-container-low shrink-0"
                    />
                    <div className="flex-1 min-w-0 flex flex-col gap-gutter-xs">
                      <div className="flex items-start justify-between gap-gutter-xs">
                        <h3 className="font-title text-title-md text-light-on-surface text-balance">
                          {product.name}
                        </h3>
                        {hasDiscount && (
                          <span className="inline-flex items-center px-gutter-xs py-0.5 rounded-full bg-warning-container text-on-warning-container font-mono text-[11px] shrink-0">
                            -{product.discountPercent}%
                          </span>
                        )}
                      </div>
                      <p className="font-body text-label-sm text-light-on-surface-variant">
                        {product.categoryLabel} • {product.description}
                      </p>
                      <div className="flex items-center justify-between gap-gutter-sm pt-gutter-xs">
                        <div className="flex items-center gap-gutter-xs">
                          <span className="font-mono text-mono-md text-light-primary tabular-nums">
                            {effectivePrice.toFixed(2)} د.ل
                          </span>
                          {hasDiscount && (
                            <span className="font-mono text-label-sm text-light-on-surface-variant line-through tabular-nums">
                              {product.price.toFixed(2)}
                            </span>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => handleAdd(product.id)}
                          className={`inline-flex items-center gap-gutter-xs min-h-[36px] px-gutter-md rounded-full transition-colors duration-state-change whitespace-nowrap shrink-0 ${
                            isJustAdded
                              ? 'bg-success-container text-on-success-container'
                              : 'bg-light-primary/10 text-light-primary hover:bg-light-primary hover:text-light-on-primary'
                          }`}
                        >
                          <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                            {isJustAdded ? 'check' : 'add_shopping_cart'}
                          </span>
                          <span className="font-body text-label-sm">
                            {isJustAdded ? 'تمت الإضافة' : 'أضف للسلة'}
                          </span>
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </main>

      {/* Sticky Bottom Cart Bar */}
      <footer className="fixed bottom-0 inset-x-0 z-30 max-w-[390px] mx-auto bg-light-surface-container-lowest border-t border-light-outline-variant/60 px-page-margin py-gutter-md shadow-lg flex items-center justify-between gap-gutter-md">
        <div>
          <p className="font-body text-label-sm text-light-on-surface-variant">
            <span className="font-mono tabular-nums">{cartCount}</span> منتجات في السلة
          </p>
          <p className="font-mono text-mono-md text-light-primary tabular-nums">
            {cartSubtotal.toFixed(2)} د.ل
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenCart}
          className="inline-flex items-center justify-center gap-gutter-xs min-h-12 px-gutter-lg rounded-full bg-light-primary text-light-on-primary shadow-sm hover:bg-light-primary-container active:scale-[0.98] transition-colors duration-state-change ease-state-change whitespace-nowrap shrink-0"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            shopping_cart_checkout
          </span>
          <span className="font-label text-label-lg">عرض السلة والتحقق</span>
        </button>
      </footer>

      {/* Internal Category Breakdown Modal / Drawer */}
      {modalCategoryDef && (
        <div
          className="fixed inset-0 z-40 max-w-[390px] mx-auto bg-light-on-surface/50 flex items-end"
          onClick={() => setActiveCategoryModal(null)}
        >
          <div
            className="w-full bg-light-surface rounded-t-xl p-gutter-lg flex flex-col gap-gutter-md shadow-xl border-t border-light-outline-variant"
            onClick={(e) => e.stopPropagation()}
          >
            <header className="flex items-center justify-between gap-gutter-sm border-b border-light-outline-variant/40 pb-gutter-sm">
              <div>
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  {modalCategoryDef.modalTitle}
                </h2>
                <p className="font-body text-label-sm text-light-on-surface-variant">
                  التقسيمة الداخلية للمنتجات
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveCategoryModal(null)}
                aria-label="إغلاق النافذة"
                className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-low text-light-on-surface border border-light-outline-variant/60"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </header>

            {/* Sub-category Chips */}
            <div className="flex flex-wrap gap-gutter-sm">
              {modalCategoryDef.subs.map((sub) => {
                const isSelected = activeSubcat === sub;
                return (
                  <button
                    key={sub}
                    type="button"
                    onClick={() => setActiveSubcat(sub)}
                    className={`px-gutter-md py-gutter-xs rounded-full font-body text-label-sm border transition-colors ${
                      isSelected
                        ? 'bg-light-primary text-light-on-primary border-light-primary'
                        : 'bg-light-surface-container-lowest text-light-on-surface border-light-outline-variant'
                    }`}
                  >
                    {sub}
                  </button>
                );
              })}
            </div>

            {/* Filtered Items */}
            <div className="flex flex-col gap-gutter-sm max-h-[340px] overflow-y-auto">
              {modalProducts.length === 0 ? (
                <p className="font-body text-body-md text-light-on-surface-variant py-gutter-lg text-center">
                  لا توجد أصناف في هذا القسم الفرعي حالياً.
                </p>
              ) : (
                modalProducts.map((item) => {
                  const eff = getEffectivePrice(item);
                  const added = justAddedId === item.id;
                  return (
                    <div
                      key={item.id}
                      className="bg-light-surface-container-lowest rounded-lg p-gutter-sm border border-light-outline-variant/40 flex items-center gap-gutter-sm"
                    >
                      <ResilientImage
                        src={item.image}
                        alt={item.name}
                        className="w-16 h-16 rounded object-cover shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="font-title text-title-md text-light-on-surface truncate">
                          {item.name}
                        </p>
                        <p className="font-mono text-mono-md text-light-primary tabular-nums">
                          {eff.toFixed(2)} د.ل
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleAdd(item.id)}
                        className={`px-gutter-md min-h-[36px] rounded-full font-body text-label-sm shrink-0 transition-colors ${
                          added
                            ? 'bg-success-container text-on-success-container'
                            : 'bg-light-primary text-light-on-primary'
                        }`}
                      >
                        {added ? 'أضيف' : 'أضف'}
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
