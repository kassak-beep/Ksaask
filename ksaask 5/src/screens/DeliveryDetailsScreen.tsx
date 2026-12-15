import React, { useState } from 'react';
import { ResilientImage } from '../components/ResilientImage';
import { STORE_LOGO_URL } from '../data/initialData';
import { Order, PaymentMethod } from '../types';

interface DeliveryDetailsScreenProps {
  order: Order;
  onBack: () => void;
  onSubmitDelivery: (address: string, phone: string, paymentMethod: PaymentMethod) => void;
  onOpenTracking: () => void;
}

function formatTimer(seconds: number): string {
  const safe = Math.max(0, seconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export const DeliveryDetailsScreen: React.FC<DeliveryDetailsScreenProps> = ({
  order,
  onBack,
  onSubmitDelivery,
  onOpenTracking,
}) => {
  const [address, setAddress] = useState(
    order.deliveryAddress || 'حي الأندلس، شارع عمر المختار، مبنى 14'
  );
  const [phone, setPhone] = useState(order.recipientPhone || '091 842 9103');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(
    order.paymentMethod || 'cod'
  );
  const [submitted, setSubmitted] = useState(
    order.status === 'ready_to_prepare' ||
      order.status === 'ready_for_pickup' ||
      order.status === 'out_for_delivery' ||
      order.status === 'delivered'
  );

  const handleLocate = () => {
    setAddress('طرابلس — حي الأندلس، شارع عمر المختار، مبنى 14 (GPS مؤكد)');
  };

  const handleSubmit = () => {
    if (!address.trim() || !phone.trim()) return;
    setSubmitted(true);
    onSubmitDelivery(address.trim(), phone.trim(), paymentMethod);
  };

  return (
    <div className="min-h-full w-full bg-light-surface flex flex-col relative pb-32">
      {/* Sticky Header */}
      <header className="sticky top-0 z-20 bg-light-surface-container-lowest border-b border-light-outline-variant/50 px-page-margin py-gutter-md flex items-center justify-between gap-gutter-sm">
        <div className="flex items-center gap-gutter-sm min-w-0">
          <button
            type="button"
            onClick={onBack}
            aria-label="العودة للسلة"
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
              بيانات التوصيل والدفع
            </h1>
            <p className="font-body text-label-sm text-light-on-surface-variant truncate">
              كصك ستور • طلب #{order.id}
            </p>
          </div>
        </div>

        <span
          role="status"
          className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-success-container text-on-success-container shrink-0"
        >
          <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
            timer
          </span>
          <span className="font-mono text-label-sm tabular-nums">
            {formatTimer(order.holdSecondsLeft)}
          </span>
        </span>
      </header>

      {/* Main Form Content */}
      <main className="flex-1 px-page-margin pt-gutter-lg flex flex-col gap-gutter-lg">
        {/* Approval & Temporary Reservation Notification */}
        <section
          aria-label="إشعار الموافقة والحجز"
          className="bg-success-container text-on-success-container rounded-lg p-gutter-lg flex flex-col gap-gutter-xs border border-success/20"
        >
          <div className="flex items-center gap-gutter-sm">
            <span
              className="material-symbols-outlined text-[22px]"
              style={{ fontVariationSettings: "'FILL' 1" }}
            >
              verified
            </span>
            <h2 className="font-title text-title-md">تمت الموافقة وحجز الكمية مؤقتاً</h2>
          </div>
          <p className="font-body text-body-md text-pretty">
            جميع منتجات طلبك #{order.id} متوفرة في المعرض ومحجوزة لك. أرسل موقعك ورقم المستلم وطريقة الدفع لاعتماد التوصيل.
          </p>
        </section>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSubmit();
          }}
          className="flex flex-col gap-gutter-lg"
        >
          {/* Location Section */}
          <article className="bg-light-surface-container-lowest rounded-lg p-gutter-lg shadow-sm border border-light-outline-variant/50 flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between">
              <label
                htmlFor="delivery-address"
                className="font-title text-title-md text-light-on-surface"
              >
                موقع التوصيل
              </label>
              <button
                type="button"
                onClick={handleLocate}
                className="inline-flex items-center gap-gutter-xs text-light-primary font-label text-label-sm hover:underline"
              >
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                  my_location
                </span>
                <span>تحديد موقعي</span>
              </button>
            </div>

            <div className="relative">
              <span className="material-symbols-outlined text-[20px] text-light-on-surface-variant absolute right-3.5 top-3.5 pointer-events-none">
                location_on
              </span>
              <textarea
                id="delivery-address"
                rows={2}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="مثال: حي الأندلس، شارع عمر المختار، قرب مسجد..."
                className="w-full pr-11 pl-4 py-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant/70 font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant/60 focus:border-light-primary focus:outline-none"
              />
            </div>

            {/* Recipient Phone */}
            <div className="flex flex-col gap-gutter-xs">
              <label
                htmlFor="recipient-phone"
                className="font-title text-title-md text-light-on-surface"
              >
                رقم هاتف المستلم
              </label>
              <div className="relative">
                <span className="material-symbols-outlined text-[20px] text-light-on-surface-variant absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none">
                  call
                </span>
                <input
                  id="recipient-phone"
                  type="tel"
                  inputMode="tel"
                  dir="ltr"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="09X XXX XXXX"
                  className="w-full min-h-12 pr-11 pl-4 rounded bg-light-surface-container-low border border-light-outline-variant/70 font-mono text-mono-md text-light-on-surface text-right tabular-nums focus:border-light-primary focus:outline-none"
                />
              </div>
            </div>
          </article>

          {/* Payment Method Section */}
          <article className="bg-light-surface-container-lowest rounded-lg p-gutter-lg shadow-sm border border-light-outline-variant/50 flex flex-col gap-gutter-md">
            <h2 className="font-title text-title-md text-light-on-surface">طريقة الدفع</h2>

            <div className="flex flex-col gap-gutter-sm">
              {/* COD Option */}
              <label
                className={`flex items-center justify-between gap-gutter-sm p-gutter-md rounded-lg cursor-pointer transition-colors ${
                  paymentMethod === 'cod'
                    ? 'bg-light-primary/5 border-2 border-light-primary'
                    : 'bg-light-surface-container-low border border-light-outline-variant/60'
                }`}
              >
                <div className="flex items-center gap-gutter-sm">
                  <input
                    type="radio"
                    name="payment"
                    value="cod"
                    checked={paymentMethod === 'cod'}
                    onChange={() => setPaymentMethod('cod')}
                    className="text-light-primary focus:ring-light-primary"
                  />
                  <div>
                    <p className="font-label text-label-lg text-light-on-surface">
                      الدفع عند الاستلام (بالقيمة)
                    </p>
                    <p className="font-body text-label-sm text-light-on-surface-variant">
                      تسليم المبلغ نقداً لمندوب التوصيل
                    </p>
                  </div>
                </div>
                <span className="font-mono text-mono-md text-light-primary tabular-nums shrink-0">
                  {order.total.toFixed(2)} د.ل
                </span>
              </label>

              {/* Prepaid Option */}
              <label
                className={`flex items-center justify-between gap-gutter-sm p-gutter-md rounded-lg cursor-pointer transition-colors ${
                  paymentMethod === 'prepaid'
                    ? 'bg-light-primary/5 border-2 border-light-primary'
                    : 'bg-light-surface-container-low border border-light-outline-variant/60'
                }`}
              >
                <div className="flex items-center gap-gutter-sm">
                  <input
                    type="radio"
                    name="payment"
                    value="prepaid"
                    checked={paymentMethod === 'prepaid'}
                    onChange={() => setPaymentMethod('prepaid')}
                    className="text-light-primary focus:ring-light-primary"
                  />
                  <div>
                    <p className="font-label text-label-lg text-light-on-surface">
                      دفع مسبق (خالص)
                    </p>
                    <p className="font-body text-label-sm text-light-on-surface-variant">
                      بطاقة محلية أو تحويل مصرفي
                    </p>
                  </div>
                </div>
                <span className="material-symbols-outlined text-[20px] text-light-on-surface-variant shrink-0">
                  credit_card
                </span>
              </label>
            </div>
          </article>

          {/* Submitted Confirmation Banner */}
          {submitted && (
            <div className="bg-light-primary/10 border border-light-primary/30 rounded-lg p-gutter-lg flex flex-col gap-gutter-sm">
              <div className="flex items-start gap-gutter-sm">
                <span
                  className="material-symbols-outlined text-[22px] text-light-primary shrink-0"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                >
                  local_shipping
                </span>
                <div>
                  <h3 className="font-title text-title-md text-light-primary">
                    تم إرسال بياناتك بنجاح
                  </h3>
                  <p className="font-body text-body-md text-light-on-surface text-pretty">
                    يقوم موظف المعرض الآن بمراجعة بياناتك وتجهيز الطلبية لإرسالها مع مندوب التوصيل.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onOpenTracking}
                className="w-full min-h-11 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg flex items-center justify-center gap-gutter-xs"
              >
                <span>فتح شاشة تتبع الطلب</span>
                <span className="material-symbols-outlined text-[18px]">chevron_left</span>
              </button>
            </div>
          )}
        </form>
      </main>

      {/* Sticky Bottom Action Bar */}
      <footer className="fixed bottom-0 inset-x-0 z-30 max-w-[390px] mx-auto bg-light-surface-container-lowest border-t border-light-outline-variant/60 px-page-margin py-gutter-md shadow-lg flex flex-col gap-gutter-sm">
        <div className="flex items-center justify-between text-light-on-surface-variant">
          <span className="font-body text-label-sm">إجمالي الطلبية شاملاً التوصيل</span>
          <span className="font-mono text-mono-md text-light-primary tabular-nums">
            {order.total.toFixed(2)} د.ل
          </span>
        </div>

        <button
          type="button"
          disabled={submitted}
          onClick={handleSubmit}
          className={`w-full inline-flex items-center justify-center gap-gutter-sm min-h-12 px-gutter-xl rounded-full bg-light-primary text-light-on-primary shadow-sm hover:bg-light-primary-container active:scale-[0.98] transition-colors duration-state-change ease-state-change ${
            submitted ? 'opacity-70 cursor-not-allowed' : ''
          }`}
        >
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
            send
          </span>
          <span className="font-label text-label-lg">
            {submitted ? 'تم الإرسال — جاري التجهيز' : 'إرسال بيانات التوصيل والاعتماد'}
          </span>
        </button>
      </footer>
    </div>
  );
};
