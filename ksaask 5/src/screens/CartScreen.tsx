import React from 'react';
import { ResilientImage } from '../components/ResilientImage';
import { getEffectivePrice, STORE_LOGO_URL } from '../data/initialData';
import { CartItem, Order, Product } from '../types';

interface CartScreenProps {
  products: Product[];
  cart: CartItem[];
  deliveryFee: number;
  submittedOrder?: Order;
  onBack: () => void;
  onUpdateQty: (productId: string, qty: number) => void;
  onRemoveItem: (productId: string) => void;
  onSubmitVerification: () => void;
  onProceedToDelivery: () => void;
}

function formatTimer(seconds: number): string {
  const safe = Math.max(0, seconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export const CartScreen: React.FC<CartScreenProps> = ({
  products,
  cart,
  deliveryFee,
  submittedOrder,
  onBack,
  onUpdateQty,
  onRemoveItem,
  onSubmitVerification,
  onProceedToDelivery,
}) => {
  const resolvedItems = cart
    .map((ci) => {
      const product = products.find((p) => p.id === ci.productId);
      if (!product) return null;
      return { product, quantity: ci.quantity };
    })
    .filter((item): item is { product: Product; quantity: number } => item !== null);

  const totalCount = resolvedItems.reduce((sum, i) => sum + i.quantity, 0);
  const subtotal = resolvedItems.reduce(
    (sum, i) => sum + getEffectivePrice(i.product) * i.quantity,
    0
  );
  const grandTotal = resolvedItems.length > 0 ? subtotal + deliveryFee : 0;

  const isSent =
    submittedOrder &&
    (submittedOrder.status === 'pending_verification' ||
      submittedOrder.status === 'approved_hold' ||
      submittedOrder.status === 'rejected_out_of_stock');

  const cartDiffersFromOrder =
    submittedOrder?.status === 'pending_verification' &&
    (submittedOrder.items.length !== resolvedItems.length ||
      resolvedItems.some((ri) => {
        const match = submittedOrder.items.find((oi) => oi.productId === ri.product.id);
        return !match || match.quantity !== ri.quantity;
      }));

  const isPendingUnchanged =
    submittedOrder?.status === 'pending_verification' && !cartDiffersFromOrder;

  return (
    <div className="min-h-full w-full bg-light-surface flex flex-col relative pb-36">
      {/* Sticky Store Header */}
      <header className="sticky top-0 z-20 bg-light-surface-container-lowest border-b border-light-outline-variant/50 px-page-margin py-gutter-md flex items-center justify-between gap-gutter-sm">
        <div className="flex items-center gap-gutter-sm min-w-0">
          <button
            type="button"
            onClick={onBack}
            aria-label="العودة إلى المتجر"
            className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-low text-light-on-surface border border-light-outline-variant/60 hover:bg-light-surface-container transition-colors duration-state-change ease-state-change shrink-0"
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
              سلة المشتريات
            </h1>
            <p className="font-body text-label-sm text-light-on-surface-variant truncate">
              كصك ستور • طلب وتوصيل
            </p>
          </div>
        </div>

        <span
          role="status"
          className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-light-primary/10 text-light-primary tabular-nums shrink-0"
        >
          <span className="font-mono text-label-sm">{totalCount}</span>
          <span className="font-body text-label-sm">منتجات</span>
        </span>
      </header>

      {/* Main Scrollable Content */}
      <main className="flex-1 px-page-margin pt-gutter-lg flex flex-col gap-gutter-lg">
        {/* Workflow Stage Indicator */}
        <section
          aria-label="مرحلة الطلب"
          className="bg-light-surface-container-low rounded-lg p-gutter-md flex items-center justify-between gap-gutter-sm border border-light-outline-variant/40"
        >
          <div className="flex items-center gap-gutter-sm">
            <span className="w-8 h-8 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center font-mono text-label-sm tabular-nums shrink-0">
              1
            </span>
            <div>
              <p className="font-label text-label-lg text-light-on-surface">
                المرحلة 1: التحقق من التوفر
              </p>
              <p className="font-body text-label-sm text-light-on-surface-variant text-balance">
                يؤكد الموظف التوفر ويحجز الكمية مؤقتاً
              </p>
            </div>
          </div>

          <span
            role="status"
            className={`inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full shrink-0 ${
              submittedOrder?.status === 'rejected_out_of_stock'
                ? 'bg-light-error-container text-light-on-error-container'
                : isSent
                  ? 'bg-success-container text-on-success-container'
                  : 'bg-warning-container text-on-warning-container'
            }`}
          >
            <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
              inventory_2
            </span>
            <span className="font-body text-label-sm">
              {submittedOrder?.status === 'approved_hold'
                ? 'تمت الموافقة'
                : submittedOrder?.status === 'rejected_out_of_stock'
                  ? 'غير متوفر'
                  : submittedOrder?.status === 'pending_verification'
                    ? 'بانتظار رد المحل'
                    : 'جاهز للإرسال'}
            </span>
          </span>
        </section>

        {/* Sent / Approved Confirmation Banner */}
        {submittedOrder?.status === 'pending_verification' && (
          <section
            aria-live="polite"
            className="bg-success-container text-on-success-container rounded-lg p-gutter-lg flex flex-col gap-gutter-sm border border-success/20"
          >
            <div className="flex items-center justify-between gap-gutter-sm">
              <div className="flex items-center gap-gutter-sm">
                <span
                  className="material-symbols-outlined text-[22px]"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                >
                  mark_email_read
                </span>
                <h2 className="font-title text-title-md">
                  تم إرسال طلب التحقق #{submittedOrder.id}
                </h2>
              </div>
              <span className="font-mono text-mono-md tabular-nums">
                {formatTimer(submittedOrder.holdSecondsLeft)}
              </span>
            </div>
            <p className="font-body text-body-md text-pretty">
              الطلب الآن لدى موظف المحل للتأكد من الكميات على الرف. فور الموافقة وحجز الكمية مؤقتاً سيصلك إشعار لإدخال موقع التوصيل وطريقة الدفع.
            </p>
          </section>
        )}

        {submittedOrder?.status === 'approved_hold' && (
          <section
            aria-live="polite"
            className="bg-success-container text-on-success-container rounded-lg p-gutter-lg flex flex-col gap-gutter-sm border border-success/20"
          >
            <div className="flex items-center justify-between gap-gutter-sm">
              <div className="flex items-center gap-gutter-sm">
                <span
                  className="material-symbols-outlined text-[22px]"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                >
                  verified
                </span>
                <h2 className="font-title text-title-md">
                  تمت الموافقة وحجز الكمية #{submittedOrder.id}
                </h2>
              </div>
              <span className="font-mono text-mono-md tabular-nums">
                {formatTimer(submittedOrder.holdSecondsLeft)}
              </span>
            </div>
            <p className="font-body text-body-md text-pretty">
              أكد موظف المحل توفر جميع الأصناف. أدخل الآن موقع التوصيل ورقم المستلم لاعتماد الطلبية.
            </p>
            <button
              type="button"
              onClick={onProceedToDelivery}
              className="mt-gutter-xs w-full min-h-11 rounded-full bg-success text-on-success font-label text-label-lg flex items-center justify-center gap-gutter-xs"
            >
              <span>إدخال بيانات التوصيل والدفع</span>
              <span className="material-symbols-outlined text-[18px]">chevron_left</span>
            </button>
          </section>
        )}

        {submittedOrder?.status === 'rejected_out_of_stock' && (
          <section
            aria-live="polite"
            className="bg-light-error-container text-light-on-error-container rounded-lg p-gutter-lg flex flex-col gap-gutter-xs border border-light-error/20"
          >
            <div className="flex items-center gap-gutter-sm">
              <span className="material-symbols-outlined text-[22px]">cancel</span>
              <h2 className="font-title text-title-md">
                الطلب #{submittedOrder.id} غير متوفر حالياً
              </h2>
            </div>
            <p className="font-body text-body-md">
              أفاد موظف المعرض بعدم توفر أحد الأصناف. يمكنك تعديل السلة وإعادة إرسال التحقق.
            </p>
          </section>
        )}

        {/* Cart Items List */}
        <section aria-label="المنتجات المختارة" className="flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between">
            <h2 className="font-title text-title-md text-light-on-surface">المنتجات المختارة</h2>
            <span className="font-body text-label-sm text-light-on-surface-variant">
              تعديل الكمية متاح قبل الإرسال
            </span>
          </div>

          {resolvedItems.length === 0 ? (
            <div className="bg-light-surface-container-lowest rounded-lg p-gutter-xl border border-light-outline-variant/40 text-center flex flex-col items-center gap-gutter-md">
              <span className="material-symbols-outlined text-[32px] text-light-on-surface-variant">
                shopping_bag
              </span>
              <p className="font-body text-body-md text-light-on-surface-variant">
                سلة المشتريات فارغة حالياً. أضف منتجات من المعرض للتحقق من توفرها.
              </p>
              <button
                type="button"
                onClick={onBack}
                className="min-h-11 px-gutter-xl rounded-full bg-light-primary text-light-on-primary font-label text-label-lg"
              >
                العودة للمعرض
              </button>
            </div>
          ) : (
            resolvedItems.map(({ product, quantity }) => {
              const effPrice = getEffectivePrice(product);
              const itemSubtotal = effPrice * quantity;

              return (
                <article
                  key={product.id}
                  className="bg-light-surface-container-lowest text-light-on-surface rounded-lg p-gutter-md shadow-sm border border-light-outline-variant/40 flex items-center gap-gutter-md"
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
                      <button
                        type="button"
                        onClick={() => onRemoveItem(product.id)}
                        aria-label={`حذف ${product.name}`}
                        className="w-7 h-7 rounded-full text-light-on-surface-variant hover:text-light-error hover:bg-light-error-container/30 flex items-center justify-center shrink-0"
                      >
                        <span className="material-symbols-outlined text-[16px]">delete</span>
                      </button>
                    </div>
                    <p className="font-body text-label-sm text-light-on-surface-variant">
                      {product.description}
                    </p>
                    <div className="flex items-center justify-between gap-gutter-sm pt-gutter-xs">
                      <span className="font-mono text-mono-md text-light-primary tabular-nums">
                        {itemSubtotal.toFixed(2)} د.ل
                      </span>

                      <div
                        role="group"
                        aria-label={`كمية ${product.name}`}
                        className="inline-flex items-center gap-gutter-xs bg-light-surface-container-low border border-light-outline-variant/60 rounded-full p-gutter-xs"
                      >
                        <button
                          type="button"
                          onClick={() => onUpdateQty(product.id, Math.max(1, quantity - 1))}
                          aria-label={`إنقاص كمية ${product.name}`}
                          className="w-8 h-8 rounded-full bg-light-surface-container-lowest text-light-on-surface flex items-center justify-center hover:bg-light-surface-container-high transition-colors duration-state-change"
                        >
                          <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                            remove
                          </span>
                        </button>
                        <input
                          type="number"
                          inputMode="numeric"
                          min={1}
                          max={10}
                          step={1}
                          value={quantity}
                          onChange={(e) => {
                            const val = parseInt(e.target.value, 10) || 1;
                            onUpdateQty(product.id, Math.max(1, Math.min(10, val)));
                          }}
                          aria-label="الكمية"
                          className="w-7 text-center bg-transparent border-0 p-0 font-mono text-mono-md text-light-on-surface tabular-nums focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => onUpdateQty(product.id, Math.min(10, quantity + 1))}
                          aria-label={`زيادة كمية ${product.name}`}
                          className="w-8 h-8 rounded-full bg-light-surface-container-lowest text-light-primary border border-light-outline-variant/60 flex items-center justify-center hover:bg-light-surface-container-high transition-colors duration-state-change"
                        >
                          <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                            add
                          </span>
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })
          )}
        </section>

        {/* Preliminary Summary Card */}
        {resolvedItems.length > 0 && (
          <section aria-label="ملخص السلة المبدئي">
            <article className="bg-light-surface-container-lowest text-light-on-surface rounded-lg p-gutter-lg shadow-sm border border-light-outline-variant/40 flex flex-col gap-gutter-md">
              <header className="flex items-center justify-between border-b border-light-outline-variant/40 pb-gutter-sm">
                <h2 className="font-title text-title-md text-light-on-surface">
                  ملخص الطلب المبدئي
                </h2>
                <span className="font-body text-label-sm text-light-on-surface-variant">
                  الدفع بعد تأكيد التوفر
                </span>
              </header>

              <div className="flex flex-col gap-gutter-sm">
                <div className="flex items-center justify-between">
                  <span className="font-body text-body-md text-light-on-surface-variant">
                    قيمة المنتجات
                  </span>
                  <span className="font-mono text-mono-md text-light-on-surface tabular-nums">
                    {subtotal.toFixed(2)} د.ل
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-body text-body-md text-light-on-surface-variant">
                    رسوم التوصيل التقديرية
                  </span>
                  <span className="font-mono text-mono-md text-light-on-surface tabular-nums">
                    {deliveryFee.toFixed(2)} د.ل
                  </span>
                </div>
                <div className="flex items-center justify-between border-t border-light-outline-variant/40 pt-gutter-sm">
                  <span className="font-title text-title-md text-light-on-surface">
                    الإجمالي المتوقع
                  </span>
                  <span className="font-mono text-mono-md text-light-primary tabular-nums">
                    {grandTotal.toFixed(2)} د.ل
                  </span>
                </div>
              </div>
            </article>
          </section>
        )}
      </main>

      {/* Sticky Bottom Action Bar */}
      <footer className="fixed bottom-0 inset-x-0 z-30 max-w-[390px] mx-auto bg-light-surface-container-lowest border-t border-light-outline-variant/60 px-page-margin py-gutter-md shadow-lg flex flex-col gap-gutter-sm">
        <div className="flex items-center justify-between text-light-on-surface-variant">
          <span className="font-body text-label-sm">لن يتم خصم أي مبلغ قبل موافقة المحل</span>
          <span className="font-mono text-mono-md text-light-primary tabular-nums">
            {grandTotal.toFixed(2)} د.ل
          </span>
        </div>

        <button
          type="button"
          disabled={resolvedItems.length === 0 || isPendingUnchanged}
          onClick={
            submittedOrder?.status === 'approved_hold' && !cartDiffersFromOrder
              ? onProceedToDelivery
              : onSubmitVerification
          }
          className={`w-full inline-flex items-center justify-center gap-gutter-sm min-h-[48px] px-gutter-xl py-gutter-md rounded-full bg-light-primary text-light-on-primary shadow-sm hover:bg-light-primary-container active:scale-[0.98] transition-colors duration-state-change ease-state-change ${
            resolvedItems.length === 0 || isPendingUnchanged
              ? 'opacity-70 cursor-not-allowed'
              : ''
          }`}
        >
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
            {submittedOrder?.status === 'approved_hold' ? 'send' : 'fact_check'}
          </span>
          <span className="font-label text-label-lg">
            {isPendingUnchanged
              ? 'تم الإرسال — بانتظار الموظف'
              : cartDiffersFromOrder
                ? 'تحديث طلب التحقق من التوفر'
                : submittedOrder?.status === 'approved_hold'
                  ? 'متابعة لبيانات التوصيل'
                  : 'إرسال طلب التحقق من التوفر'}
          </span>
        </button>
      </footer>
    </div>
  );
};
