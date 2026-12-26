"use client";

import Image from "next/image";
import {
  ArrowUpLeft,
  Circle,
  CircleCheck,
  Clock3,
  MapPin,
  MessageCircle,
  Package,
  ShieldCheck,
  Truck,
} from "lucide-react";
import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";
import { StorefrontApiError } from "@/config/storefrontApiClient";
import type {
  TrackingProduct,
  TrackingResponseData,
} from "@/interfaces/services/tracking";
import { trackOrder } from "@/services/tracking";
import { covertToArabicNumber, formatArabicTime } from "@/utils/formatters";

type Tracking = TrackingResponseData["tracking"];
type TrackField = "number" | "phone_last4";
type TrackingState = "idle" | "loading" | "success" | "error";

function money(value: number) {
  return `${covertToArabicNumber(value)} ج.م`;
}

function getWhatsAppHref(phone: string | null) {
  if (!phone) return null;
  const digits = phone.replace(/\D/g, "").replace(/^00/, "");
  return digits ? `https://wa.me/${digits}` : null;
}

function safeTrackingUrl(value: string | null) {
  if (!value) return null;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:"
      ? url.toString()
      : null;
  } catch {
    return null;
  }
}

function errorMessage(error: unknown) {
  if (error instanceof StorefrontApiError) {
    if (error.code === "order_not_found") {
      return "لم نعثر على طلب بهذه البيانات. راجع رقم الطلب وآخر أربعة أرقام من رقم الموبايل.";
    }
    if (error.code === "rate_limited" || error.status === 429) {
      return "تم إجراء محاولات كثيرة. انتظر قليلاً ثم حاول مرة أخرى.";
    }
    if (error.status === null) {
      return "تعذر الاتصال بالخادم. تحقق من اتصال الإنترنت وحاول مرة أخرى.";
    }
    return error.message;
  }

  return error instanceof Error
    ? "تعذر الاتصال بالخادم. تحقق من اتصال الإنترنت وحاول مرة أخرى."
    : "حدث خطأ غير متوقع. حاول مرة أخرى.";
}

export default function TrackOrder({ initialNumber = "" }: { initialNumber?: string }) {
  const [number, setNumber] = useState(initialNumber.trim().slice(0, 32));
  const [phoneLast4, setPhoneLast4] = useState("");
  const [tracking, setTracking] = useState<Tracking | null>(null);
  const [trackingState, setTrackingState] = useState<TrackingState>("idle");
  const [pageError, setPageError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<TrackField, string>>
  >({});
  const [rateLimitSeconds, setRateLimitSeconds] = useState(0);
  const requestInFlight = useRef(false);

  useEffect(() => {
    if (rateLimitSeconds <= 0) return;
    const timer = window.setTimeout(
      () => setRateLimitSeconds((seconds) => Math.max(0, seconds - 1)),
      1000,
    );
    return () => window.clearTimeout(timer);
  }, [rateLimitSeconds]);

  const isLoading = trackingState === "loading";

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isLoading || requestInFlight.current || rateLimitSeconds > 0) return;

    const orderNumber = number.trim();
    const nextFieldErrors: Partial<Record<TrackField, string>> = {};
    if (!orderNumber) {
      nextFieldErrors.number = "أدخل رقم الطلب.";
    } else if (orderNumber.length > 32) {
      nextFieldErrors.number = "رقم الطلب يجب ألا يزيد عن ٣٢ حرفاً.";
    }
    if (!/^\d{4}$/.test(phoneLast4)) {
      nextFieldErrors.phone_last4 = "أدخل آخر أربعة أرقام من رقم الموبايل.";
    }

    setFieldErrors(nextFieldErrors);
    setPageError(null);
    setTracking(null);
    if (Object.keys(nextFieldErrors).length > 0) {
      setTrackingState("error");
      return;
    }

    requestInFlight.current = true;
    setTrackingState("loading");
    try {
      const result = await trackOrder({
        number: orderNumber,
        phone_last4: phoneLast4,
      });
      setTracking(result);
      setTrackingState("success");
    } catch (error: unknown) {
      setTrackingState("error");
      setPageError(errorMessage(error));
      if (error instanceof StorefrontApiError) {
        setFieldErrors({
          number: error.fieldErrors.number?.[0],
          phone_last4: error.fieldErrors.phone_last4?.[0],
        });
        if (error.code === "rate_limited" || error.status === 429) {
          setRateLimitSeconds(error.retryAfterSeconds ?? 60);
        }
      }
    } finally {
      requestInFlight.current = false;
    }
  }

  return (
    <main className="w-full flex-1 bg-white">
      <section className="bg-bg">
        <div className="mx-auto flex w-full max-w-[1280px] flex-col gap-3 px-4 py-5 sm:px-8 lg:px-10">
          <div className="text-end">
            <h1 className="text-2xl font-black text-textprimary sm:text-[30px]">
              تتبع الطلب
            </h1>
            <p className="mt-1 text-xs text-secondary">
              أدخل رقم الطلب وآخر أربعة أرقام من رقم الموبايل لمتابعة شحنتك.
            </p>
          </div>
          <form
            noValidate
            onSubmit={handleSubmit}
            className="flex flex-col gap-2 min-[375px]:flex-row min-[375px]:items-start">
            <div className="flex min-w-0 flex-1 flex-col rounded-xl border border-border bg-white min-[375px]:flex-row">
              <div className="min-w-0 flex-[2]">
                <label className="sr-only" htmlFor="track-order-number">
                  رقم الطلب
                </label>
                <input
                  id="track-order-number"
                  name="number"
                  type="text"
                  autoComplete="off"
                  maxLength={32}
                  dir="ltr"
                  value={number}
                  onChange={(event) => setNumber(event.target.value)}
                  aria-invalid={Boolean(fieldErrors.number)}
                  aria-describedby={
                    fieldErrors.number ? "track-order-number-error" : undefined
                  }
                  placeholder="رقم الطلب"
                  disabled={isLoading}
                  className="h-12 w-full rounded-xl bg-transparent px-4 text-end text-sm font-bold text-textprimary outline-none placeholder:font-normal placeholder:text-secondary disabled:opacity-60 sm:h-[46px]"
                />
                {fieldErrors.number && (
                  <p
                    id="track-order-number-error"
                    className="px-4 pb-2 text-xs text-red-600"
                    role="alert">
                    {fieldErrors.number}
                  </p>
                )}
              </div>
              <div className="mx-4 border-t border-border min-[375px]:my-2 min-[375px]:mx-0 min-[375px]:border-t-0 min-[375px]:border-s" />
              <div className="min-w-0 flex-1">
                <label className="sr-only" htmlFor="track-order-phone-last4">
                  آخر أربعة أرقام من رقم الموبايل
                </label>
                <input
                  id="track-order-phone-last4"
                  name="phone_last4"
                  type="text"
                  inputMode="numeric"
                  autoComplete="off"
                  maxLength={4}
                  pattern="[0-9]{4}"
                  dir="ltr"
                  value={phoneLast4}
                  onChange={(event) =>
                    setPhoneLast4(event.target.value.replace(/\D/g, "").slice(0, 4))
                  }
                  aria-invalid={Boolean(fieldErrors.phone_last4)}
                  aria-describedby={
                    fieldErrors.phone_last4
                      ? "track-order-phone-last4-error"
                      : undefined
                  }
                  placeholder="آخر ٤ أرقام للموبايل"
                  disabled={isLoading}
                  className="h-12 w-full rounded-xl bg-transparent px-4 text-end text-sm text-textprimary outline-none placeholder:font-normal placeholder:text-secondary disabled:opacity-60 sm:h-[46px]"
                />
                {fieldErrors.phone_last4 && (
                  <p
                    id="track-order-phone-last4-error"
                    className="px-4 pb-2 text-xs text-red-600"
                    role="alert">
                    {fieldErrors.phone_last4}
                  </p>
                )}
              </div>
            </div>
            <button
              type="submit"
              disabled={isLoading || rateLimitSeconds > 0}
              aria-busy={isLoading}
              className="h-12 w-full shrink-0 rounded-xl bg-primary px-6 text-sm font-bold text-white transition hover:bg-theme disabled:cursor-not-allowed disabled:opacity-60 min-[375px]:w-auto sm:h-[46px]">
              {isLoading
                ? "جاري التتبع..."
                : rateLimitSeconds > 0
                  ? `حاول بعد ${covertToArabicNumber(rateLimitSeconds)} ث`
                  : "تتبع"}
            </button>
          </form>
        </div>
      </section>

      <div className="mx-auto w-full max-w-[1280px] px-4 py-5 sm:px-8 sm:py-6 lg:px-10">
        {pageError && (
          <div
            className="mb-4 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700"
            role="alert"
            aria-live="polite">
            <p>{pageError}</p>
            {rateLimitSeconds > 0 && (
              <p className="mt-1 text-xs">
                يمكنك المحاولة بعد {covertToArabicNumber(rateLimitSeconds)} ثانية.
              </p>
            )}
          </div>
        )}

        {tracking ? (
          <div className="grid gap-3 lg:grid-cols-[minmax(0,2fr)_minmax(260px,1fr)] lg:gap-4">
            <div className="order-1 min-w-0 lg:col-start-1 lg:row-start-1">
              <OrderStatusCard tracking={tracking} />
            </div>
            <div className="order-4 lg:col-start-1 lg:row-start-2">
              <ProductsCard tracking={tracking} />
            </div>
            <div className="order-2 lg:col-start-2 lg:row-start-1">
              <ShippingCard tracking={tracking} />
            </div>
            <div className="order-3 lg:col-start-2 lg:row-start-2">
              <SupportCard phone={tracking.support_whatsapp} />
            </div>
          </div>
        ) : isLoading ? (
          <div
            role="status"
            aria-live="polite"
            className="grid gap-3 lg:grid-cols-[minmax(0,2fr)_minmax(260px,1fr)] lg:gap-4">
            <div className="h-[210px] animate-pulse rounded-2xl border border-border bg-white" />
            <div className="h-[150px] animate-pulse rounded-2xl border border-border bg-white" />
          </div>
        ) : (
          <div className="rounded-2xl border border-border bg-white px-5 py-10 text-center sm:py-14">
            <Package
              className="mx-auto size-9 text-primary"
              aria-hidden="true"
            />
            <h2 className="mt-3 text-base font-black text-textprimary">
              تابع حالة طلبك
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-secondary">
              أدخل رقم الطلب وآخر أربعة أرقام من رقم الموبايل المسجل على الطلب
              لعرض حالة الشحن والتفاصيل.
            </p>
          </div>
        )}
      </div>
    </main>
  );
}

function OrderStatusCard({ tracking }: { tracking: Tracking }) {
  return (
    <section
      aria-labelledby="tracking-order-heading"
      className="rounded-2xl border border-border bg-white p-4 sm:p-5">
      <div className="flex items-start justify-between gap-4 border-b border-border pb-3">
        <div className="min-w-0">
          <h2
            id="tracking-order-heading"
            className="text-sm font-black text-textprimary">
            طلب <bdi dir="ltr">{tracking.number}</bdi>
          </h2>
          <p className="mt-1 text-[11px] text-secondary">
            {covertToArabicNumber(tracking.item_count)} قطع ·{" "}
            {money(tracking.totals.total)}
          </p>
        </div>
        <span className="shrink-0 rounded-full bg-[#fbf2da] px-3 py-1 text-[10px] font-bold text-[#86620b]">
          {tracking.status_label}
        </span>
      </div>

      {tracking.timeline.length > 0 ? (
        <ol
          aria-label="مراحل الطلب"
          className="mt-4 space-y-0"
          dir="rtl">
          {tracking.timeline.map((step, index) => {
            const isDone = step.state === "done";
            const isCurrent = step.state === "current";
            return (
              <li
                key={`${step.key}-${index}`}
                className="relative flex min-h-10 items-start gap-3 pb-4 last:pb-0">
                {index < tracking.timeline.length - 1 && (
                  <span
                    aria-hidden="true"
                    className={`absolute start-[9px] top-5 bottom-0 w-px ${
                      isDone ? "bg-success" : "bg-border"
                    }`}
                  />
                )}
                <span
                  className={`relative z-10 mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full ${
                    isDone
                      ? "bg-success text-white"
                      : isCurrent
                        ? "bg-primary text-white"
                        : "bg-bg text-secondary"
                  }`}>
                  {isDone ? (
                    <CircleCheck size={14} aria-hidden="true" />
                  ) : isCurrent ? (
                    <Clock3 size={12} aria-hidden="true" />
                  ) : (
                    <Circle size={7} fill="currentColor" aria-hidden="true" />
                  )}
                </span>
                <div className="flex min-w-0 flex-1 items-start justify-between gap-3">
                  <p
                    className={`text-xs font-bold ${
                      step.state === "upcoming"
                        ? "text-secondary"
                        : "text-textprimary"
                    }`}>
                    {step.label}
                  </p>
                  {step.at && (
                    <time
                      dateTime={step.at}
                      className="shrink-0 text-[10px] text-secondary">
                      {formatArabicTime(step.at)}
                    </time>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      ) : (
        <p className="py-5 text-sm text-secondary" role="status">
          لا توجد مراحل شحن مسجلة لهذا الطلب حتى الآن.
        </p>
      )}
    </section>
  );
}

function ShippingCard({ tracking }: { tracking: Tracking }) {
  const { shipment } = tracking;
  const trackingUrl = safeTrackingUrl(shipment.tracking_url);
  const shippingRows = [
    { label: "شركة الشحن", value: shipment.carrier },
    { label: "رقم الشحنة", value: shipment.waybill, isCode: true },
    { label: "التوصيل المتوقع", value: shipment.eta_text },
    { label: "التأمين", value: shipment.insurance_text },
  ].filter((row) => row.value);

  return (
    <section
      aria-labelledby="shipping-details-heading"
      className="rounded-2xl border border-border bg-white p-4 sm:p-5">
      <h2
        id="shipping-details-heading"
        className="mb-3 flex items-center gap-2 text-sm font-black text-textprimary">
        <Truck size={15} className="text-primary" aria-hidden="true" />
        تفاصيل الشحنة
      </h2>
      <dl className="divide-y divide-border">
        {shippingRows.map((row) => (
          <div
            key={row.label}
            className="flex items-center justify-between gap-3 py-2 first:pt-0 last:pb-0">
            <dt className="shrink-0 text-[10px] text-secondary">
              {row.label}
            </dt>
            <dd className="text-end text-[11px] font-bold text-textprimary">
              {row.isCode && trackingUrl ? (
                <a
                  href={trackingUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 underline decoration-border underline-offset-2 hover:text-primary">
                  <bdi dir="ltr">{row.value}</bdi>
                  <ArrowUpLeft size={12} aria-hidden="true" />
                </a>
              ) : row.isCode ? (
                <bdi dir="ltr">{row.value}</bdi>
              ) : (
                row.value
              )}
            </dd>
          </div>
        ))}
        {shipment.pickup_location && (
          <>
            <div className="flex items-start justify-between gap-3 py-2">
              <dt className="shrink-0 text-[10px] text-secondary">
                <span className="inline-flex items-center gap-1">
                  <MapPin size={11} aria-hidden="true" />
                  موقع الاستلام
                </span>
              </dt>
              <dd className="text-end text-[11px] font-bold text-textprimary">
                {shipment.pickup_location.name}
              </dd>
            </div>
            {shipment.pickup_location.address && (
              <div className="flex items-start justify-between gap-3 py-2">
                <dt className="shrink-0 text-[10px] text-secondary">
                  العنوان
                </dt>
                <dd className="text-end text-[11px] font-bold text-textprimary">
                  {shipment.pickup_location.address}
                </dd>
              </div>
            )}
            {shipment.pickup_location.hours && (
              <div className="flex items-center justify-between gap-3 py-2 last:pb-0">
                <dt className="shrink-0 text-[10px] text-secondary">
                  مواعيد العمل
                </dt>
                <dd className="text-end text-[11px] font-bold text-textprimary">
                  {shipment.pickup_location.hours}
                </dd>
              </div>
            )}
          </>
        )}
        {shippingRows.length === 0 && !shipment.pickup_location && (
          <p className="py-2 text-xs text-secondary" role="status">
            تفاصيل الشحن ستظهر عند تحديث الطلب.
          </p>
        )}
      </dl>
    </section>
  );
}

function ProductsCard({ tracking }: { tracking: Tracking }) {
  return (
    <section
      aria-labelledby="tracking-products-heading"
      className="rounded-2xl border border-border bg-white p-4 sm:p-5">
      <h2
        id="tracking-products-heading"
        className="mb-3 text-sm font-black text-textprimary">
        قطع الطلب
      </h2>
      {tracking.lines.length > 0 ? (
        <ul className="divide-y divide-border">
          {tracking.lines.map((line, index) => (
            <li
              key={`${line.name}-${index}`}
              className="flex items-center gap-3 py-2.5 first:pt-0 last:pb-0">
              <ProductImage product={line} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-bold text-textprimary">
                  {line.name}
                </p>
                <p className="mt-1 text-[10px] text-secondary">
                  عيار {covertToArabicNumber(line.karat)} ·{" "}
                  {covertToArabicNumber(line.gross_grams)} جم
                </p>
              </div>
              <p className="shrink-0 text-xs font-bold text-textprimary">
                {money(line.line_total)}
              </p>
            </li>
          ))}
        </ul>
      ) : (
        <p className="py-3 text-xs text-secondary" role="status">
          لا توجد قطع معروضة لهذا الطلب.
        </p>
      )}
      <div className="mt-3 flex items-center justify-between border-t border-border pt-3">
        <div>
          <p className="text-xs font-black text-textprimary">إجمالي الطلب</p>
          <p className="mt-1 text-[9px] text-secondary">
            {covertToArabicNumber(tracking.item_count)} قطع
          </p>
        </div>
        <p className="text-base font-black text-textprimary">
          {money(tracking.totals.total)}
        </p>
      </div>
    </section>
  );
}

function ProductImage({ product }: { product: TrackingProduct }) {
  return (
    <div className="relative flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-bg text-primary">
      {product.image ? (
        <>
          <Package size={20} aria-hidden="true" />
          <Image
            src={product.image}
            alt=""
            width={44}
            height={44}
            unoptimized
            className="absolute inset-0 size-full object-cover"
            onError={(event) => {
              event.currentTarget.style.display = "none";
            }}
          />
        </>
      ) : (
        <Package size={20} aria-hidden="true" />
      )}
    </div>
  );
}

function SupportCard({ phone }: { phone: string | null }) {
  const href = getWhatsAppHref(phone);
  return (
    <section className="rounded-2xl bg-bg p-4 sm:p-5">
      <div className="flex items-center gap-2">
        <ShieldCheck size={16} className="text-primary" aria-hidden="true" />
        <h2 className="text-xs font-black text-textprimary">محتاج مساعدة؟</h2>
      </div>
      <p className="mt-2 text-[10px] leading-5 text-secondary">
        فريق خدمة العملاء جاهز لمساعدتك في متابعة طلبك.
      </p>
      {href ? (
        <a
          href={href}
          target="_blank"
          rel="noreferrer"
          className="mt-3 flex min-h-10 items-center justify-center gap-2 rounded-xl bg-white px-3 text-xs font-bold text-textprimary transition hover:bg-border">
          <MessageCircle size={14} aria-hidden="true" />
          تواصل معنا على واتساب
        </a>
      ) : (
        <p className="mt-3 rounded-xl bg-white px-3 py-3 text-center text-xs text-secondary">
          بيانات التواصل غير متاحة حالياً.
        </p>
      )}
    </section>
  );
}
