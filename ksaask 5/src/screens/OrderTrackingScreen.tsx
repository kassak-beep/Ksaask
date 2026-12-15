import React from 'react';
import { ResilientImage } from '../components/ResilientImage';
import { STORE_LOGO_URL } from '../data/initialData';
import { Order } from '../types';

interface OrderTrackingScreenProps {
  order: Order;
  onBack: () => void;
}

export const OrderTrackingScreen: React.FC<OrderTrackingScreenProps> = ({
  order,
  onBack,
}) => {
  const step1Done =
    order.status === 'approved_hold' ||
    order.status === 'ready_to_prepare' ||
    order.status === 'ready_for_pickup' ||
    order.status === 'out_for_delivery' ||
    order.status === 'delivered';

  const step2Done =
    order.status === 'ready_for_pickup' ||
    order.status === 'out_for_delivery' ||
    order.status === 'delivered';

  const step3Active = order.status === 'out_for_delivery';
  const step3Done = order.status === 'delivered';
  const step4Done = order.status === 'delivered';

  const badgeText =
    order.status === 'delivered'
      ? 'تم التسليم'
      : order.status === 'out_for_delivery'
        ? 'مع المندوب'
        : order.status === 'ready_for_pickup'
          ? 'بانتظار المندوب'
          : order.status === 'ready_to_prepare'
            ? 'قيد التجهيز'
            : order.status === 'approved_hold'
              ? 'محجوز مؤقتاً'
              : 'قيد التحقق';

  const etaLabel =
    order.status === 'delivered'
      ? 'تم الاستلام بنجاح'
      : order.status === 'out_for_delivery'
        ? `الوصول خلال ${order.etaMinutes} دقيقة`
        : 'جاري المتابعة المباشرة';

  return (
    <div className="min-h-full w-full bg-light-surface flex flex-col relative pb-8">
      {/* Sticky Header */}
      <header className="sticky top-0 z-20 bg-light-surface-container-lowest border-b border-light-outline-variant/50 px-page-margin py-gutter-md flex items-center justify-between gap-gutter-sm">
        <div className="flex items-center gap-gutter-sm min-w-0">
          <button
            type="button"
            onClick={onBack}
            aria-label="العودة"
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
              تتبع الطلبية
            </h1>
            <p className="font-body text-label-sm text-light-on-surface-variant truncate">
              كصك ستور • طلب #{order.id}
            </p>
          </div>
        </div>

        <span
          role="status"
          className={`inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full shrink-0 ${
            order.status === 'delivered'
              ? 'bg-success-container text-on-success-container'
              : 'bg-light-primary/10 text-light-primary'
          }`}
        >
          <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
            {order.status === 'delivered' ? 'check_circle' : 'local_shipping'}
          </span>
          <span className="font-body text-label-sm">{badgeText}</span>
        </span>
      </header>

      {/* Main Content */}
      <main className="flex-1 px-page-margin pt-gutter-lg flex flex-col gap-gutter-lg">
        {/* 4-Stage Order Timeline */}
        <section aria-label="مراحل الطلبية">
          <article className="bg-light-surface-container-lowest rounded-lg p-gutter-lg shadow-sm border border-light-outline-variant/50 flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between border-b border-light-outline-variant/40 pb-gutter-sm">
              <h2 className="font-title text-title-md text-light-on-surface">
                حالة الطلب المباشرة
              </h2>
              <span className="font-body text-label-sm text-light-on-surface-variant">
                {etaLabel}
              </span>
            </div>

            <ol className="flex flex-col gap-gutter-md">
              {/* Step 1 */}
              <li className="flex items-start gap-gutter-md">
                <span
                  className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                    step1Done
                      ? 'bg-success-container text-on-success-container'
                      : 'bg-light-primary text-light-on-primary'
                  }`}
                >
                  <span className="material-symbols-outlined text-[18px]">
                    {step1Done ? 'check' : 'hourglass_top'}
                  </span>
                </span>
                <div className="flex-1">
                  <p
                    className={`font-label text-label-lg ${
                      step1Done ? 'text-light-on-surface' : 'text-light-primary'
                    }`}
                  >
                    تم التحقق وحجز الكمية مؤقتاً
                  </p>
                  <p className="font-body text-label-sm text-light-on-surface-variant">
                    أكد موظف المعرض توفر جميع القطع
                  </p>
                </div>
              </li>

              {/* Step 2 */}
              <li className="flex items-start gap-gutter-md">
                <span
                  className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                    step2Done
                      ? 'bg-success-container text-on-success-container'
                      : order.status === 'ready_to_prepare'
                        ? 'bg-light-primary text-light-on-primary'
                        : 'bg-light-surface-container-high text-light-on-surface-variant'
                  }`}
                >
                  <span className="material-symbols-outlined text-[18px]">
                    {step2Done ? 'check' : 'inventory_2'}
                  </span>
                </span>
                <div className="flex-1">
                  <p
                    className={`font-label text-label-lg ${
                      order.status === 'ready_to_prepare'
                        ? 'text-light-primary'
                        : 'text-light-on-surface'
                    }`}
                  >
                    تم اعتماد الطلب وتجهيزه
                  </p>
                  <p className="font-body text-label-sm text-light-on-surface-variant">
                    تم تغليف الطلبية وتحديد الفاتورة
                  </p>
                </div>
              </li>

              {/* Step 3 */}
              <li className="flex items-start gap-gutter-md">
                <span
                  className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                    step3Done
                      ? 'bg-success-container text-on-success-container'
                      : step3Active || order.status === 'ready_for_pickup'
                        ? 'bg-light-primary text-light-on-primary'
                        : 'bg-light-surface-container-high text-light-on-surface-variant'
                  }`}
                >
                  <span className="material-symbols-outlined text-[18px]">
                    {step3Done ? 'check' : 'local_shipping'}
                  </span>
                </span>
                <div className="flex-1">
                  <p
                    className={`font-label text-label-lg ${
                      step3Active || order.status === 'ready_for_pickup'
                        ? 'text-light-primary'
                        : 'text-light-on-surface'
                    }`}
                  >
                    المندوب استلم الطلبية وفي الطريق إليك
                  </p>
                  <p className="font-body text-label-sm text-light-on-surface-variant">
                    متجه إلى {order.deliveryAddress}
                  </p>
                </div>
              </li>

              {/* Step 4 */}
              <li className="flex items-start gap-gutter-md">
                <span
                  className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                    step4Done
                      ? 'bg-success-container text-on-success-container'
                      : 'bg-light-surface-container-high text-light-on-surface-variant'
                  }`}
                >
                  <span className="material-symbols-outlined text-[18px]">
                    {step4Done ? 'check' : 'home'}
                  </span>
                </span>
                <div className="flex-1">
                  <p
                    className={`font-label text-label-lg ${
                      step4Done ? 'text-success' : 'text-light-on-surface'
                    }`}
                  >
                    تأكيد التسليم للزبون
                  </p>
                  <p className="font-body text-label-sm text-light-on-surface-variant">
                    عند استلام الطلبية من المندوب
                  </p>
                </div>
              </li>
            </ol>
          </article>
        </section>

        {/* Driver Info Card */}
        <section aria-label="بيانات مندوب التوصيل">
          <article className="bg-light-surface-container-lowest rounded-lg p-gutter-lg shadow-sm border border-light-outline-variant/50 flex items-center justify-between gap-gutter-md">
            <div className="flex items-center gap-gutter-md min-w-0">
              <div className="w-12 h-12 rounded-full bg-light-primary/10 text-light-primary flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[24px]">two_wheeler</span>
              </div>
              <div className="min-w-0">
                <p className="font-body text-label-sm text-light-on-surface-variant">
                  مندوب التوصيل
                </p>
                <h2 className="font-title text-title-md text-light-on-surface">
                  {order.driverName}
                </h2>
                <span
                  className="font-mono text-mono-md text-light-on-surface-variant tabular-nums"
                  dir="ltr"
                >
                  {order.driverPhone}
                </span>
              </div>
            </div>

            <a
              href={`tel:${order.driverPhone.replace(/\s+/g, '')}`}
              className="inline-flex items-center gap-gutter-xs min-h-11 px-gutter-md rounded-full bg-light-primary text-light-on-primary shrink-0"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                call
              </span>
              <span className="font-label text-label-lg">اتصال</span>
            </a>
          </article>
        </section>

        {/* Invoice & Order Summary */}
        <section aria-label="ملخص الفاتورة">
          <article className="bg-light-surface-container-lowest rounded-lg p-gutter-lg shadow-sm border border-light-outline-variant/50 flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between">
              <span className="font-title text-title-md text-light-on-surface">حالة الفاتورة</span>
              <span
                className={`px-gutter-md py-gutter-xs rounded-full font-body text-label-sm ${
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
                  ? 'المبلغ المطلوب عند الاستلام'
                  : 'الفاتورة خالصة مسبقاً'}
              </span>
              <span className="font-mono text-mono-md text-light-primary tabular-nums">
                {order.paymentMethod === 'cod' ? `${order.total.toFixed(2)} د.ل` : '0.00 د.ل'}
              </span>
            </div>
          </article>
        </section>
      </main>
    </div>
  );
};
