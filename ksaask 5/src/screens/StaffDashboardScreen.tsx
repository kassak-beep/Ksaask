import React, { useState } from 'react';
import { ResilientImage } from '../components/ResilientImage';
import { STORE_LOGO_URL } from '../data/initialData';
import { Order, PaymentMethod } from '../types';

interface StaffDashboardScreenProps {
  orders: Order[];
  onToggleItemVerify: (orderId: string, productId: string) => void;
  onApproveHold: (orderId: string) => void;
  onRejectOutOfStock: (orderId: string) => void;
  onUpdateInvoiceMethod: (orderId: string, method: PaymentMethod) => void;
  onDispatchDriver: (orderId: string) => void;
  onOpenCatalogManager: () => void;
}

export const StaffDashboardScreen: React.FC<StaffDashboardScreenProps> = ({
  orders,
  onToggleItemVerify,
  onApproveHold,
  onRejectOutOfStock,
  onUpdateInvoiceMethod,
  onDispatchDriver,
  onOpenCatalogManager,
}) => {
  const [activeTab, setActiveTab] = useState<'verify' | 'prepare'>('verify');

  const verifyOrders = orders.filter(
    (o) =>
      o.status === 'pending_verification' ||
      o.status === 'approved_hold' ||
      o.status === 'rejected_out_of_stock'
  );

  const prepareOrders = orders.filter(
    (o) =>
      o.status === 'ready_to_prepare' ||
      o.status === 'ready_for_pickup' ||
      o.status === 'out_for_delivery' ||
      o.status === 'delivered'
  );

  const activeCount = orders.filter(
    (o) => o.status !== 'delivered' && o.status !== 'rejected_out_of_stock'
  ).length;

  return (
    <div className="min-h-full w-full bg-light-surface flex flex-col relative pb-8">
      {/* Sticky Store Staff Header */}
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
              لوحة موظف المحل
            </h1>
            <p className="font-body text-label-sm text-light-on-surface-variant truncate">
              كصك ستور • معرض مواد منزلية
            </p>
          </div>
        </div>

        <span
          role="status"
          className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-light-primary/10 text-light-primary tabular-nums shrink-0"
        >
          <span className="font-body text-label-sm">{activeCount} نشطة</span>
        </span>
      </header>

      {/* Main Content */}
      <main className="flex-1 px-page-margin pt-gutter-lg flex flex-col gap-gutter-lg">
        {/* Quick link bar to Catalog Management */}
        <button
          type="button"
          onClick={onOpenCatalogManager}
          className="w-full bg-light-surface-container-lowest rounded-lg px-gutter-md py-gutter-sm border border-light-outline-variant/50 flex items-center justify-between gap-gutter-sm hover:border-light-primary transition-colors"
        >
          <div className="flex items-center gap-gutter-sm">
            <span className="material-symbols-outlined text-[20px] text-light-primary">
              inventory
            </span>
            <span className="font-label text-label-lg text-light-on-surface">
              إدارة الأصناف والأسعار والتخفيضات
            </span>
          </div>
          <span className="material-symbols-outlined text-[18px] text-light-primary">
            chevron_left
          </span>
        </button>

        {/* Staff Queue Tabs */}
        <nav
          aria-label="أقسام الطلبات"
          className="grid grid-cols-2 gap-gutter-xs bg-light-surface-container-low p-gutter-xs rounded-full border border-light-outline-variant/40"
        >
          <button
            type="button"
            onClick={() => setActiveTab('verify')}
            className={`min-h-[40px] px-gutter-md rounded-full transition-colors duration-state-change ease-state-change flex items-center justify-center gap-gutter-xs ${
              activeTab === 'verify'
                ? 'bg-light-primary text-light-on-primary'
                : 'bg-transparent text-light-on-surface-variant hover:bg-light-surface-container'
            }`}
          >
            <span className="font-label text-label-lg whitespace-nowrap">
              التحقق من التوفر
            </span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('prepare')}
            className={`min-h-[40px] px-gutter-md rounded-full transition-colors duration-state-change ease-state-change flex items-center justify-center gap-gutter-xs ${
              activeTab === 'prepare'
                ? 'bg-light-primary text-light-on-primary'
                : 'bg-transparent text-light-on-surface-variant hover:bg-light-surface-container'
            }`}
          >
            <span className="font-label text-label-lg whitespace-nowrap">
              الاعتماد والتجهيز
            </span>
          </button>
        </nav>

        {/* TAB 1: Availability Check Queue */}
        {activeTab === 'verify' && (
          <section aria-label="طلبات التحقق من التوفر" className="flex flex-col gap-gutter-md">
            {verifyOrders.length === 0 ? (
              <div className="bg-light-surface-container-lowest rounded-lg p-gutter-xl border border-light-outline-variant/40 text-center flex flex-col items-center gap-gutter-sm">
                <span className="material-symbols-outlined text-[28px] text-light-on-surface-variant">
                  task_alt
                </span>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  لا توجد طلبات بانتظار التحقق من التوفر حالياً.
                </p>
              </div>
            ) : (
              verifyOrders.map((order) => {
                const totalPieces = order.items.reduce((s, i) => s + i.quantity, 0);
                const isApproved = order.status === 'approved_hold';
                const isRejected = order.status === 'rejected_out_of_stock';

                return (
                  <article
                    key={order.id}
                    className="bg-light-surface-container-lowest text-light-on-surface rounded-lg p-gutter-lg shadow-sm border border-light-outline-variant/50 flex flex-col gap-gutter-md"
                  >
                    <header className="flex items-start justify-between gap-gutter-sm border-b border-light-outline-variant/40 pb-gutter-sm">
                      <div>
                        <div className="flex items-center gap-gutter-sm">
                          <h2 className="font-title text-title-md text-light-on-surface">
                            طلب #{order.id}
                          </h2>
                          <span className="font-body text-label-sm text-light-on-surface-variant">
                            {order.createdAtLabel}
                          </span>
                        </div>
                        <p className="font-body text-label-sm text-light-on-surface-variant">
                          {order.items.length} أصناف • {totalPieces} قطع • إجمالي{' '}
                          {order.total.toFixed(2)} د.ل
                        </p>
                      </div>

                      <span
                        role="status"
                        className={`inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full shrink-0 ${
                          isApproved
                            ? 'bg-success-container text-on-success-container'
                            : isRejected
                              ? 'bg-light-error-container text-light-on-error-container'
                              : 'bg-warning-container text-on-warning-container'
                        }`}
                      >
                        <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                          {isApproved
                            ? 'verified'
                            : isRejected
                              ? 'cancel'
                              : 'hourglass_top'}
                        </span>
                        <span className="font-body text-label-sm">
                          {isApproved
                            ? 'حجز مؤقت 15:00'
                            : isRejected
                              ? 'مرفوض — غير متوفر'
                              : 'بانتظار التحقق'}
                        </span>
                      </span>
                    </header>

                    {/* Checklist of Items to Verify on Shelf */}
                    <div className="flex flex-col gap-gutter-sm">
                      <p className="font-body text-label-sm text-light-on-surface-variant text-balance">
                        تأكد من توفر المنتجات في المعرض قبل الحجز المؤقت:
                      </p>

                      {order.items.map((item) => (
                        <label
                          key={item.productId}
                          className="flex items-center justify-between gap-gutter-sm p-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant/30 cursor-pointer"
                        >
                          <div className="flex items-center gap-gutter-sm min-w-0">
                            <input
                              type="checkbox"
                              checked={item.verified !== false}
                              onChange={() => onToggleItemVerify(order.id, item.productId)}
                              className="w-5 h-5 rounded-sm text-light-primary border-light-outline focus:ring-light-primary shrink-0"
                            />
                            <ResilientImage
                              src={item.image}
                              alt={item.name}
                              className="w-11 h-11 rounded object-cover shrink-0"
                            />
                            <div className="min-w-0">
                              <p className="font-body text-body-md text-light-on-surface truncate">
                                {item.name}
                              </p>
                              <p className="font-body text-label-sm text-light-on-surface-variant">
                                بالمخزن: {item.stockAtOrder} {item.unitLabel}
                              </p>
                            </div>
                          </div>
                          <span className="font-mono text-mono-md text-light-primary tabular-nums shrink-0">
                            ×{item.quantity}
                          </span>
                        </label>
                      ))}
                    </div>

                    {isApproved && (
                      <div className="p-gutter-md rounded bg-success-container text-on-success-container flex items-center gap-gutter-sm">
                        <span
                          className="material-symbols-outlined text-[20px]"
                          style={{ fontVariationSettings: "'FILL' 1" }}
                        >
                          verified
                        </span>
                        <p className="font-body text-body-md text-pretty">
                          تمت الموافقة وحجز الكمية مؤقتاً لمدة 15 دقيقة. أُرسل إشعار نموذج التوصيل للزبون.
                        </p>
                      </div>
                    )}

                    {!isApproved && !isRejected && (
                      <footer className="flex items-center gap-gutter-sm pt-gutter-xs">
                        <button
                          type="button"
                          onClick={() => onApproveHold(order.id)}
                          className="flex-1 inline-flex items-center justify-center gap-gutter-xs min-h-[48px] px-gutter-md rounded-full bg-light-primary text-light-on-primary shadow-sm hover:bg-light-primary-container active:scale-[0.98] transition-colors duration-state-change ease-state-change"
                        >
                          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                            lock_clock
                          </span>
                          <span className="font-label text-label-lg whitespace-nowrap">
                            موافقة وحجز مؤقت
                          </span>
                        </button>

                        <button
                          type="button"
                          onClick={() => onRejectOutOfStock(order.id)}
                          className="inline-flex items-center justify-center min-h-[48px] px-gutter-lg rounded-full bg-light-surface-container-lowest text-light-error border border-light-outline-variant hover:bg-light-error-container/30 transition-colors duration-state-change ease-state-change whitespace-nowrap"
                        >
                          <span className="font-label text-label-lg">غير متوفر</span>
                        </button>
                      </footer>
                    )}
                  </article>
                );
              })
            )}
          </section>
        )}

        {/* TAB 2: Approved Customer Data -> Prepare & Set Invoice Status */}
        {activeTab === 'prepare' && (
          <section aria-label="الطلبات المعتمدة للتجهيز" className="flex flex-col gap-gutter-md">
            {prepareOrders.length === 0 ? (
              <div className="bg-light-surface-container-lowest rounded-lg p-gutter-xl border border-light-outline-variant/40 text-center flex flex-col items-center gap-gutter-sm">
                <span className="material-symbols-outlined text-[28px] text-light-on-surface-variant">
                  local_shipping
                </span>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  لا توجد طلبات مكتملة البيانات بانتظار التجهيز.
                </p>
              </div>
            ) : (
              prepareOrders.map((order) => {
                const isDispatched =
                  order.status === 'ready_for_pickup' ||
                  order.status === 'out_for_delivery' ||
                  order.status === 'delivered';

                return (
                  <article
                    key={order.id}
                    className="bg-light-surface-container-lowest text-light-on-surface rounded-lg p-gutter-lg shadow-sm border border-light-outline-variant/50 flex flex-col gap-gutter-md"
                  >
                    <header className="flex items-start justify-between gap-gutter-sm border-b border-light-outline-variant/40 pb-gutter-sm">
                      <div>
                        <div className="flex items-center gap-gutter-sm">
                          <h2 className="font-title text-title-md text-light-on-surface">
                            طلب #{order.id}
                          </h2>
                          <span className="font-body text-label-sm text-light-on-surface-variant">
                            بيانات الزبون مكتملة
                          </span>
                        </div>
                        <p className="font-body text-label-sm text-light-on-surface-variant">
                          الإجمالي النهائي: {order.total.toFixed(2)} د.ل
                        </p>
                      </div>

                      <span
                        role="status"
                        className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-success-container text-on-success-container shrink-0"
                      >
                        <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                          check_circle
                        </span>
                        <span className="font-body text-label-sm">
                          {order.status === 'delivered'
                            ? 'تم التسليم'
                            : order.status === 'out_for_delivery'
                              ? 'مع المندوب'
                              : order.status === 'ready_for_pickup'
                                ? 'بانتظار المندوب'
                                : 'جاهز للاعتماد'}
                        </span>
                      </span>
                    </header>

                    {/* Customer Delivery Details */}
                    <div className="bg-light-surface-container-low rounded p-gutter-md flex flex-col gap-gutter-sm">
                      <div className="flex items-start gap-gutter-sm">
                        <span className="material-symbols-outlined text-[18px] text-light-primary shrink-0">
                          location_on
                        </span>
                        <p className="font-body text-body-md text-light-on-surface">
                          {order.deliveryAddress}
                        </p>
                      </div>
                      <div className="flex items-center gap-gutter-sm">
                        <span className="material-symbols-outlined text-[18px] text-light-primary shrink-0">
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

                    {/* Invoice Status Clarity (بالقيمة vs خالص) */}
                    <div className="flex flex-col gap-gutter-xs">
                      <span className="font-body text-label-sm text-light-on-surface-variant">
                        حالة الفاتورة الموضحة للمندوب:
                      </span>
                      <div className="grid grid-cols-2 gap-gutter-sm">
                        <label
                          className={`flex items-center gap-gutter-xs p-gutter-sm rounded cursor-pointer border ${
                            order.paymentMethod === 'cod'
                              ? 'bg-warning-container/60 border-warning/30'
                              : 'bg-light-surface-container-low border-light-outline-variant/40'
                          }`}
                        >
                          <input
                            type="radio"
                            name={`invoice-${order.id}`}
                            checked={order.paymentMethod === 'cod'}
                            onChange={() => onUpdateInvoiceMethod(order.id, 'cod')}
                            className="text-light-primary focus:ring-light-primary"
                          />
                          <span
                            className={`font-body text-label-sm ${
                              order.paymentMethod === 'cod'
                                ? 'text-on-warning-container'
                                : 'text-light-on-surface'
                            }`}
                          >
                            تحصيل بالقيمة ({Math.round(order.total)} د.ل)
                          </span>
                        </label>
                        <label
                          className={`flex items-center gap-gutter-xs p-gutter-sm rounded cursor-pointer border ${
                            order.paymentMethod === 'prepaid'
                              ? 'bg-success-container/60 border-success/30'
                              : 'bg-light-surface-container-low border-light-outline-variant/40'
                          }`}
                        >
                          <input
                            type="radio"
                            name={`invoice-${order.id}`}
                            checked={order.paymentMethod === 'prepaid'}
                            onChange={() => onUpdateInvoiceMethod(order.id, 'prepaid')}
                            className="text-light-primary focus:ring-light-primary"
                          />
                          <span className="font-body text-label-sm text-light-on-surface">
                            خالص / مدفوع مسبقاً
                          </span>
                        </label>
                      </div>
                    </div>

                    {isDispatched ? (
                      <div className="p-gutter-md rounded bg-success-container text-on-success-container flex items-center gap-gutter-sm">
                        <span
                          className="material-symbols-outlined text-[20px]"
                          style={{ fontVariationSettings: "'FILL' 1" }}
                        >
                          local_shipping
                        </span>
                        <p className="font-body text-body-md text-pretty">
                          تم اعتماد وتجهيز الطلب وإرسال إشعار الاستلام الفوري لمندوب التوصيل.
                        </p>
                      </div>
                    ) : (
                      <footer className="pt-gutter-xs">
                        <button
                          type="button"
                          onClick={() => onDispatchDriver(order.id)}
                          className="w-full inline-flex items-center justify-center gap-gutter-sm min-h-[48px] px-gutter-xl rounded-full bg-light-primary text-light-on-primary shadow-sm hover:bg-light-primary-container active:scale-[0.98] transition-colors duration-state-change ease-state-change"
                        >
                          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                            send
                          </span>
                          <span className="font-label text-label-lg">
                            اعتماد وتجهيز وإشعار المندوب
                          </span>
                        </button>
                      </footer>
                    )}
                  </article>
                );
              })
            )}
          </section>
        )}
      </main>
    </div>
  );
};
