import React, { useState } from 'react';
import { ResilientImage } from '../components/ResilientImage';
import { STORE_LOGO_URL } from '../data/initialData';
import { Order } from '../types';

interface DriverScreenProps {
  order: Order;
  dispatchedOrders: Order[];
  onSelectOrder: (orderId: string) => void;
  onConfirmPickup: (orderId: string) => void;
  onConfirmDelivery: (orderId: string) => void;
}

export const DriverScreen: React.FC<DriverScreenProps> = ({
  order,
  dispatchedOrders,
  onSelectOrder,
  onConfirmPickup,
  onConfirmDelivery,
}) => {
  const [mapOpen, setMapOpen] = useState(false);

  const isPickedUp = order.status === 'out_for_delivery' || order.status === 'delivered';
  const isDelivered = order.status === 'delivered';

  const statusText = isDelivered
    ? 'تم التسليم بنجاح'
    : isPickedUp
      ? 'في الطريق للزبون'
      : 'استلام فوري';

  const totalPieces = order.items.reduce((s, i) => s + i.quantity, 0);

  return (
    <div className="min-h-full w-full bg-light-surface flex flex-col relative pb-32">
      {/* Sticky Driver Header */}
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
              مندوب التوصيل
            </h1>
            <p className="font-body text-label-sm text-light-on-surface-variant truncate">
              كصك ستور • طلبية #{order.id}
            </p>
          </div>
        </div>

        <span
          role="status"
          className={`inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full shrink-0 ${
            isDelivered
              ? 'bg-success-container text-on-success-container'
              : isPickedUp
                ? 'bg-light-primary/10 text-light-primary'
                : 'bg-warning-container text-on-warning-container'
          }`}
        >
          <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
            {isDelivered ? 'check_circle' : 'notifications_active'}
          </span>
          <span className="font-body text-label-sm">{statusText}</span>
        </span>
      </header>

      {/* Main Scrollable Content */}
      <main className="flex-1 px-page-margin pt-gutter-lg flex flex-col gap-gutter-lg">
        {/* Multi-order switcher when multiple deliveries are dispatched */}
        {dispatchedOrders.length > 1 && (
          <div className="flex items-center gap-gutter-sm overflow-x-auto pb-gutter-xs">
            {dispatchedOrders.map((o) => {
              const active = o.id === order.id;
              return (
                <button
                  key={o.id}
                  type="button"
                  onClick={() => onSelectOrder(o.id)}
                  className={`min-h-9 px-gutter-md rounded-full font-label text-label-sm shrink-0 whitespace-nowrap border transition-colors ${
                    active
                      ? 'bg-light-primary text-light-on-primary border-light-primary'
                      : 'bg-light-surface-container-lowest text-light-on-surface border-light-outline-variant/60'
                  }`}
                >
                  طلبية #{o.id}
                </button>
              );
            })}
          </div>
        )}
        {/* Instant Pickup Notification Banner */}
        <section
          aria-label="إشعار الاستلام الفوري"
          className="bg-light-primary/10 border border-light-primary/20 rounded-lg p-gutter-md flex items-start gap-gutter-sm"
        >
          <span
            className="material-symbols-outlined text-[22px] text-light-primary shrink-0"
            style={{ fontVariationSettings: "'FILL' 1" }}
          >
            local_shipping
          </span>
          <div>
            <h2 className="font-title text-title-md text-light-primary">
              {isDelivered
                ? 'تم إتمام تسليم الطلبية بنجاح'
                : isPickedUp
                  ? 'الطلبية بحوزتك — في الطريق للزبون'
                  : 'طلبية جاهزة للاستلام من المعرض'}
            </h2>
            <p className="font-body text-label-sm text-light-on-surface-variant text-pretty">
              {isDelivered
                ? 'شكراً لك، تم تحديث حالة الفاتورة والطلب في النظام.'
                : 'يرجى مطابقة المنتجات وحالة الفاتورة قبل التحرك للزبون.'}
            </p>
          </div>
        </section>

        {/* Payment & Invoice Status Card (بالقيمة أو خالص) */}
        <section aria-label="حالة الفاتورة وطريقة الدفع">
          <article className="bg-light-surface-container-lowest rounded-lg p-gutter-lg shadow-sm border border-light-outline-variant/50 flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between gap-gutter-sm">
              <span className="font-title text-title-md text-light-on-surface">
                حالة الفاتورة والدفع
              </span>
              <span
                className={`inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full font-body text-label-sm ${
                  order.paymentMethod === 'cod'
                    ? 'bg-warning-container text-on-warning-container'
                    : 'bg-success-container text-on-success-container'
                }`}
              >
                {order.paymentMethod === 'cod' ? 'تحصيل بالقيمة' : 'خالص / مدفوع مسبقاً'}
              </span>
            </div>
            <div className="p-gutter-md rounded bg-light-surface-container-low flex items-center justify-between">
              <span className="font-body text-body-md text-light-on-surface">
                {order.paymentMethod === 'cod'
                  ? 'المبلغ المطلوب تحصيله نقداً:'
                  : 'المبلغ المطلوب عند التسليم:'}
              </span>
              <span className="font-mono text-mono-md text-light-primary tabular-nums">
                {order.paymentMethod === 'cod' ? `${order.total.toFixed(2)} د.ل` : '0.00 د.ل'}
              </span>
            </div>
          </article>
        </section>

        {/* Customer Location & Phone Card */}
        <section aria-label="بيانات الزبون والموقع">
          <article className="bg-light-surface-container-lowest rounded-lg p-gutter-lg shadow-sm border border-light-outline-variant/50 flex flex-col gap-gutter-md">
            <header className="flex items-center justify-between border-b border-light-outline-variant/40 pb-gutter-sm">
              <h2 className="font-title text-title-md text-light-on-surface">
                بيانات المستلم والموقع
              </h2>
              <span className="font-body text-label-sm text-light-on-surface-variant">
                {order.customerName}
              </span>
            </header>

            <div className="flex flex-col gap-gutter-sm">
              <div className="flex items-start gap-gutter-sm">
                <span className="material-symbols-outlined text-[20px] text-light-primary shrink-0">
                  location_on
                </span>
                <p className="font-body text-body-md text-light-on-surface">
                  {order.deliveryAddress}
                </p>
              </div>
              <div className="flex items-center gap-gutter-sm">
                <span className="material-symbols-outlined text-[20px] text-light-primary shrink-0">
                  call
                </span>
                <span
                  className="font-mono text-mono-md text-light-on-surface tabular-nums"
                  dir="ltr"
                >
                  {order.recipientPhone}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-gutter-sm pt-gutter-xs">
              <a
                href={`tel:${order.recipientPhone.replace(/\s+/g, '')}`}
                className="min-h-11 rounded-full bg-light-surface-container-low border border-light-outline-variant/60 flex items-center justify-center gap-gutter-xs text-light-on-surface hover:bg-light-surface-container transition-colors"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  call
                </span>
                <span className="font-label text-label-lg">اتصال</span>
              </a>
              <button
                type="button"
                onClick={() => setMapOpen(true)}
                className="min-h-11 rounded-full bg-light-surface-container-low border border-light-outline-variant/60 flex items-center justify-center gap-gutter-xs text-light-on-surface hover:bg-light-surface-container transition-colors"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  map
                </span>
                <span className="font-label text-label-lg">الخريطة</span>
              </button>
            </div>
          </article>
        </section>

        {/* Order Products List (To Verify at Pickup) */}
        <section aria-label="المنتجات داخل الطلبية" className="flex flex-col gap-gutter-sm">
          <div className="flex items-center justify-between">
            <h2 className="font-title text-title-md text-light-on-surface">
              محتويات الطلبية ({totalPieces} قطع)
            </h2>
            <span className="font-body text-label-sm text-light-on-surface-variant">
              مجهزة ومغلفة
            </span>
          </div>

          <article className="bg-light-surface-container-lowest rounded-lg p-gutter-md shadow-sm border border-light-outline-variant/40 flex flex-col gap-gutter-sm">
            {order.items.map((item, idx) => (
              <div
                key={item.productId}
                className={`flex items-center justify-between gap-gutter-sm ${
                  idx > 0 ? 'pt-gutter-sm border-t border-light-outline-variant/30' : ''
                }`}
              >
                <div className="flex items-center gap-gutter-sm min-w-0">
                  <ResilientImage
                    src={item.image}
                    alt={item.name}
                    className="w-12 h-12 rounded object-cover shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="font-body text-body-md text-light-on-surface truncate">
                      {item.name}
                    </p>
                    <p className="font-body text-label-sm text-light-on-surface-variant">
                      {item.unitPrice.toFixed(2)} د.ل{item.quantity > 1 ? ' للقطعة' : ''}
                    </p>
                  </div>
                </div>
                <span className="font-mono text-mono-md text-light-primary tabular-nums shrink-0">
                  ×{item.quantity}
                </span>
              </div>
            ))}
          </article>
        </section>
      </main>

      {/* Sticky Bottom Action Bar: Pickup from Store -> Deliver to Customer */}
      <footer className="fixed bottom-0 inset-x-0 z-30 max-w-[390px] mx-auto bg-light-surface-container-lowest border-t border-light-outline-variant/60 px-page-margin py-gutter-md shadow-lg flex flex-col gap-gutter-sm">
        {!isPickedUp ? (
          <button
            type="button"
            onClick={() => onConfirmPickup(order.id)}
            className="w-full inline-flex items-center justify-center gap-gutter-sm min-h-12 px-gutter-xl rounded-full bg-light-primary text-light-on-primary shadow-sm hover:bg-light-primary-container active:scale-[0.98] transition-colors duration-state-change ease-state-change"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              inventory
            </span>
            <span className="font-label text-label-lg">تأكيد استلام الطلبية من المحل</span>
          </button>
        ) : (
          <button
            type="button"
            disabled={isDelivered}
            onClick={() => onConfirmDelivery(order.id)}
            className={`w-full inline-flex items-center justify-center gap-gutter-sm min-h-12 px-gutter-xl rounded-full bg-success text-on-success shadow-sm active:scale-[0.98] transition-colors duration-state-change ease-state-change ${
              isDelivered ? 'opacity-70 cursor-not-allowed' : ''
            }`}
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              check_circle
            </span>
            <span className="font-label text-label-lg">
              {isDelivered ? 'تم تسليم الطلبية بنجاح' : 'تأكيد تسليم الطلبية للزبون'}
            </span>
          </button>
        )}
      </footer>

      {/* Route Map Modal Sheet */}
      {mapOpen && (
        <div
          className="fixed inset-0 z-40 max-w-[390px] mx-auto bg-light-on-surface/50 flex items-end"
          onClick={() => setMapOpen(false)}
        >
          <div
            className="w-full bg-light-surface rounded-t-xl p-gutter-lg flex flex-col gap-gutter-md shadow-xl border-t border-light-outline-variant"
            onClick={(e) => e.stopPropagation()}
          >
            <header className="flex items-center justify-between gap-gutter-sm border-b border-light-outline-variant/40 pb-gutter-sm">
              <div>
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  مسار التوصيل
                </h2>
                <p className="font-body text-label-sm text-light-on-surface-variant">
                  {order.deliveryAddress}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setMapOpen(false)}
                aria-label="إغلاق الخريطة"
                className="w-10 h-10 rounded-full bg-light-surface-container-low flex items-center justify-center"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </header>

            <div className="bg-light-surface-container-low rounded-lg p-gutter-lg border border-light-outline-variant/50 flex flex-col gap-gutter-md">
              <svg
                viewBox="0 0 320 140"
                className="w-full h-36 rounded bg-light-surface-container-lowest border border-light-outline-variant/40"
                aria-hidden="true"
              >
                <path
                  d="M 20 110 Q 95 25, 165 75 T 295 35"
                  fill="none"
                  stroke="#9B0000"
                  strokeWidth="3"
                  strokeDasharray="6 4"
                />
                <circle cx="20" cy="110" r="8" fill="#14532D" />
                <circle cx="295" cy="35" r="8" fill="#9B0000" />
              </svg>
              <div className="flex items-center justify-between text-light-on-surface">
                <span className="font-body text-body-md">المسافة المقدرة من المعرض</span>
                <span className="font-mono text-mono-md text-light-primary tabular-nums">
                  4.8 كم • 15 دقيقة
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setMapOpen(false)}
              className="w-full min-h-11 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg"
            >
              إغلاق
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
