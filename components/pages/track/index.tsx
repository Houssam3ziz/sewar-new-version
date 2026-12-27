"use client";

import Image from "next/image";
import {
  ArrowUpLeft,
  Circle,
  CircleCheck,
  MapPin,
  MessageSquareText,
  Package,
} from "lucide-react";
import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import { StorefrontApiError } from "@/config/storefrontApiClient";
import type {
  TrackingProduct,
  TrackingResponseData,
} from "@/interfaces/services/tracking";
import { trackOrder, trackPhoneHandoff } from "@/services/tracking";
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
      return "مش لاقيين طلب بالبيانات دي. راجع رقم الطلب وآخر ٤ أرقام من الموبايل.";
    }
    if (error.code === "rate_limited" || error.status === 429) {
      return "جرّبت كتير. استنى شوية وجرّب تاني.";
    }
    if (error.status === null) {
      return "تعذر الاتصال بالخادم. اتأكد من الإنترنت وجرّب تاني.";
    }
    return error.message;
  }

  return error instanceof Error
    ? "تعذر الاتصال بالخادم. اتأكد من الإنترنت وجرّب تاني."
    : "حصلت مشكلة. جرّب تاني.";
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
    await runTrack(number, phoneLast4);
  }

  async function runTrack(rawNumber: string, phoneLast4: string) {
    setPhoneLast4(phoneLast4);
    const orderNumber = rawNumber.trim();
    const nextFieldErrors: Partial<Record<TrackField, string>> = {};
    if (!orderNumber) {
      nextFieldErrors.number = "اكتب رقم الطلب.";
    } else if (orderNumber.length > 32) {
      nextFieldErrors.number = "رقم الطلب طويل أوي (٣٢ حرف بالكتير).";
    }
    if (!/^\d{4}$/.test(phoneLast4)) {
      nextFieldErrors.phone_last4 = "اكتب آخر ٤ أرقام من الموبايل.";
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

  // Opened from an order's «تتبع الطلب»: the number is in the URL and the order page handed
  // over the phone's last 4 digits, so show that order right away.
  const autoRan = useRef(false);
  useEffect(() => {
    if (autoRan.current || !initialNumber.trim()) return;
    autoRan.current = true;
    const last4 = trackPhoneHandoff.take(initialNumber.trim());
    if (!last4) return;
    void runTrack(initialNumber, last4);
  }, [initialNumber]);

  return (
    <main className="w-full flex-1 bg-white">
      <section className="bg-bg">
        <div className="mx-auto flex w-full max-w-[1440px] flex-col px-4 pb-6 pt-6 sm:px-8 sm:pb-[30px] sm:pt-[34px] lg:px-20">
          <h1 className="text-[26px] font-black leading-[1.25] text-textprimary sm:text-[30px]">
            تتبع الطلب
          </h1>
          <p className="mt-1.5 text-[13.5px] leading-[1.45] text-secondary">
            اكتب رقم الطلب وآخر ٤ أرقام من الموبايل اللي طلبت بيه.
          </p>
          <form
            noValidate
            onSubmit={handleSubmit}
            className="mt-[18px] flex flex-col gap-2.5 min-[375px]:flex-row min-[375px]:items-start">
            <div className="flex min-w-0 flex-1 flex-col rounded-2xl border border-border bg-white sm:flex-row">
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
                  className="h-[53px] w-full rounded-2xl bg-transparent px-[18px] text-end text-[14.5px] font-bold text-textprimary outline-none placeholder:font-normal placeholder:text-secondary disabled:opacity-60"
                />
                {fieldErrors.number && (
                  <p
                    id="track-order-number-error"
                    className="px-[18px] pb-2 text-xs text-danger"
                    role="alert">
                    {fieldErrors.number}
                  </p>
                )}
              </div>
              <div className="mx-[18px] border-t border-border sm:mx-0 sm:my-3 sm:border-t-0 sm:border-s" />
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
                  placeholder="آخر ٤ أرقام من الموبايل"
                  disabled={isLoading}
                  className="h-[53px] w-full rounded-2xl bg-transparent px-[18px] text-end text-[14.5px] font-bold text-textprimary outline-none placeholder:font-normal placeholder:text-secondary disabled:opacity-60"
                />
                {fieldErrors.phone_last4 && (
                  <p
                    id="track-order-phone-last4-error"
                    className="px-[18px] pb-2 text-xs text-danger"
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
              className="h-[53px] w-full shrink-0 rounded-2xl bg-primary px-[30px] text-[14.5px] font-bold text-white transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-60 min-[375px]:w-auto">
              {isLoading
                ? "بندوّر..."
                : rateLimitSeconds > 0
                  ? `جرّب بعد ${covertToArabicNumber(rateLimitSeconds)} ث`
                  : "تتبع"}
            </button>
          </form>
        </div>
      </section>

      <div className="mx-auto w-full max-w-[1440px] px-4 pb-16 pt-6 sm:px-8 sm:pt-8 lg:px-20">
        {pageError && (
          <div
            className="mb-4 flex items-start gap-2.5 rounded-2xl bg-danger/10 px-5 py-4 text-[13.5px] font-bold text-danger"
            role="alert"
            aria-live="polite">
            <div>
              <p>{pageError}</p>
              {rateLimitSeconds > 0 && (
                <p className="mt-1 text-xs font-medium">
                  تقدر تجرّب تاني بعد {covertToArabicNumber(rateLimitSeconds)} ثانية.
                </p>
              )}
            </div>
          </div>
        )}

        {tracking ? (
          <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_376px] lg:gap-x-7">
            <div className="order-1 min-w-0 lg:col-start-1 lg:row-start-1">
              <OrderStatusCard tracking={tracking} />
            </div>
            <div className="order-4 min-w-0 lg:col-start-1 lg:row-start-2">
              <ProductsCard tracking={tracking} />
            </div>
            <div className="contents lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:flex lg:flex-col lg:gap-4 lg:self-start">
              <div className="order-2">
                <ShippingCard tracking={tracking} />
              </div>
              <div className="order-3">
                <SupportCard phone={tracking.support_whatsapp} />
              </div>
            </div>
          </div>
        ) : isLoading ? (
          <div
            role="status"
            aria-live="polite"
            className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_376px] lg:gap-7">
            <div className="h-[395px] animate-pulse rounded-[22px] border border-border bg-white" />
            <div className="h-[209px] animate-pulse rounded-[22px] border border-border bg-white" />
          </div>
        ) : (
          <div className="rounded-[22px] border border-border bg-white px-5 py-10 text-center sm:py-14">
            <Package
              className="mx-auto size-9 text-primary"
              strokeWidth={1.5}
              aria-hidden="true"
            />
            <h2 className="mt-3 text-[15px] font-bold text-textprimary">
              تابع حالة طلبك
            </h2>
            <p className="mx-auto mt-1.5 max-w-md text-[13px] leading-[1.65] text-secondary">
              اكتب رقم الطلب وآخر ٤ أرقام من الموبايل اللي على الطلب، وهنوريك
              مرحلته وتفاصيل الشحن.
            </p>
          </div>
        )}
      </div>
    </main>
  );
}

const cardClass = "rounded-[22px] border border-border bg-white";

function OrderStatusCard({ tracking }: { tracking: Tracking }) {
  return (
    <section
      aria-labelledby="tracking-order-heading"
      className={`${cardClass} px-4 py-5 sm:px-[22px]`}>
      <div className="flex items-center justify-between gap-4 border-b border-border pb-5">
        <div className="min-w-0">
          <h2
            id="tracking-order-heading"
            className="text-lg font-black leading-[1.45] text-textprimary sm:text-xl">
            طلب <bdi dir="ltr">{tracking.number}</bdi>
          </h2>
          <p className="mt-[3px] text-[12.5px] leading-[1.45] text-secondary">
            {covertToArabicNumber(tracking.item_count)} قطع ·{" "}
            {money(tracking.totals.total)}
          </p>
        </div>
        <span className="shrink-0 rounded-full bg-primary/15 px-[13px] py-[7px] text-[11.5px] font-bold leading-[1.45] text-theme">
          {tracking.status_label}
        </span>
      </div>

      {tracking.timeline.length > 0 ? (
        <ol aria-label="مراحل الطلب" className="mt-5" dir="rtl">
          {tracking.timeline.map((step, index) => {
            const isDone = step.state === "done";
            const isCurrent = step.state === "current";
            const isLast = index === tracking.timeline.length - 1;
            return (
              <li key={`${step.key}-${index}`} className="relative flex items-start gap-3.5">
                {!isLast && (
                  <span
                    aria-hidden="true"
                    className={`absolute start-[13px] top-8 h-10 w-0.5 ${
                      isDone ? "bg-success" : "bg-border"
                    }`}
                  />
                )}
                <span
                  className={`relative z-10 flex size-7 shrink-0 items-center justify-center rounded-full ${
                    isDone
                      ? "bg-success text-white"
                      : isCurrent
                        ? "bg-primary text-white"
                        : "bg-bg text-border"
                  }`}>
                  {isDone ? (
                    <CircleCheck size={16} strokeWidth={1.8} aria-hidden="true" />
                  ) : isCurrent ? (
                    <Package size={15} strokeWidth={1.8} aria-hidden="true" />
                  ) : (
                    <Circle size={8} fill="currentColor" className="text-secondary/50" aria-hidden="true" />
                  )}
                </span>
                <div className={`flex min-w-0 flex-1 flex-col gap-[3px] leading-[1.45] ${isLast ? "" : "pb-[26px]"}`}>
                  <p
                    className={`text-sm font-bold ${
                      step.state === "upcoming" ? "text-secondary/60" : "text-textprimary"
                    }`}>
                    {step.label}
                  </p>
                  <p className="text-[11.5px] text-secondary">
                    {step.at ? (
                      <time dateTime={step.at}>{formatArabicTime(step.at)}</time>
                    ) : step.state === "upcoming" ? (
                      "لسه"
                    ) : null}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>
      ) : (
        <p className="py-5 text-sm text-secondary" role="status">
          مفيش مراحل متسجلة للطلب ده لسه.
        </p>
      )}
    </section>
  );
}

function ShippingRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-3 border-b border-border py-2 leading-[1.45] last:border-b-0">
      <dt className="shrink-0 text-xs font-medium text-secondary">{label}</dt>
      <dd className="min-w-0 text-end text-[12.5px] font-bold text-textprimary">{children}</dd>
    </div>
  );
}

function ShippingCard({ tracking }: { tracking: Tracking }) {
  const { shipment } = tracking;
  const trackingUrl = safeTrackingUrl(shipment.tracking_url);
  const shippingRows = [
    { label: "شركة الشحن", value: shipment.carrier },
    { label: "رقم البوليصة", value: shipment.waybill, isCode: true },
    { label: shipment.type === "pickup" ? "الاستلام المتوقع" : "التوصيل المتوقع", value: shipment.eta_text },
    { label: "التأمين", value: shipment.insurance_text },
  ].filter((row) => row.value);

  return (
    <section
      aria-labelledby="shipping-details-heading"
      className={`${cardClass} px-5 pb-4 pt-5`}>
      <h2
        id="shipping-details-heading"
        className="mb-3 text-[15px] font-bold leading-[1.45] text-textprimary">
        تفاصيل الشحنة
      </h2>
      <dl>
        {shippingRows.map((row) => (
          <ShippingRow key={row.label} label={row.label}>
            {row.isCode && trackingUrl ? (
              <a
                href={trackingUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 underline decoration-border underline-offset-2 hover:text-theme">
                <bdi dir="ltr">{row.value}</bdi>
                <ArrowUpLeft size={12} aria-hidden="true" />
              </a>
            ) : row.isCode ? (
              <bdi dir="ltr">{row.value}</bdi>
            ) : (
              row.value
            )}
          </ShippingRow>
        ))}
        {shipment.pickup_location && (
          <>
            <ShippingRow label="مكان الاستلام">
              <span className="inline-flex items-center gap-1">
                <MapPin size={12} aria-hidden="true" />
                {shipment.pickup_location.name}
              </span>
            </ShippingRow>
            {shipment.pickup_location.address && (
              <ShippingRow label="العنوان">{shipment.pickup_location.address}</ShippingRow>
            )}
            {shipment.pickup_location.hours && (
              <ShippingRow label="مواعيد العمل">{shipment.pickup_location.hours}</ShippingRow>
            )}
          </>
        )}
        {shippingRows.length === 0 && !shipment.pickup_location && (
          <p className="py-2 text-xs text-secondary" role="status">
            تفاصيل الشحن هتظهر أول ما الطلب يتحدّث.
          </p>
        )}
      </dl>
    </section>
  );
}

function breakdown(totals: Tracking["totals"]) {
  const parts = [
    `ذهب ${covertToArabicNumber(totals.gold_subtotal)}`,
    `مصنعية ${covertToArabicNumber(totals.making_subtotal)}`,
  ];
  if (totals.stones_subtotal > 0) parts.push(`أحجار ${covertToArabicNumber(totals.stones_subtotal)}`);
  if (totals.shipping_fee > 0) parts.push(`شحن ${covertToArabicNumber(totals.shipping_fee)}`);
  let text = parts.join(" + ");
  if (totals.discount_total > 0) text += ` − خصم ${covertToArabicNumber(totals.discount_total)}`;
  return text;
}

function Price({ value, large }: { value: number; large?: boolean }) {
  return (
    <p className="shrink-0 whitespace-nowrap text-textprimary">
      <span className={large ? "text-2xl font-black" : "text-[15px] font-bold"}>
        {covertToArabicNumber(value)}
      </span>
      <span className={`ms-1.5 font-medium text-secondary ${large ? "text-xs" : "text-[10.5px]"}`}>
        ج.م
      </span>
    </p>
  );
}

function ProductsCard({ tracking }: { tracking: Tracking }) {
  return (
    <section
      aria-labelledby="tracking-products-heading"
      className={`${cardClass} px-4 py-5 sm:px-[22px]`}>
      <h2
        id="tracking-products-heading"
        className="mb-4 text-base font-bold text-textprimary">
        قطع الطلب
      </h2>
      {tracking.lines.length > 0 ? (
        <ul>
          {tracking.lines.map((line, index) => (
            <li
              key={`${line.name}-${index}`}
              className="flex items-center gap-3.5 border-b border-border py-3 first:pt-0 last:pb-4">
              <ProductImage product={line} />
              <div className="min-w-0 flex-1 leading-[1.45]">
                <p className="truncate text-sm font-bold text-textprimary">
                  {line.name}
                </p>
                <p className="mt-0.5 text-[11.5px] text-secondary">
                  عيار {covertToArabicNumber(line.karat)} —{" "}
                  {covertToArabicNumber(line.gross_grams)} جم
                </p>
              </div>
              <Price value={line.line_total} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="border-b border-border pb-4 text-xs text-secondary" role="status">
          مفيش قطع ظاهرة للطلب ده.
        </p>
      )}
      <div className="flex items-end justify-between gap-3 pt-3.5">
        <div className="min-w-0 leading-[1.45]">
          <p className="text-[15px] font-bold text-textprimary">إجمالي الطلب</p>
          <p className="text-[10.5px] text-secondary">{breakdown(tracking.totals)}</p>
        </div>
        <Price value={tracking.totals.total} large />
      </div>
    </section>
  );
}

function ProductImage({ product }: { product: TrackingProduct }) {
  return (
    <div className="relative flex size-[62px] shrink-0 items-center justify-center overflow-hidden rounded-[14px] bg-bg text-primary">
      {product.image ? (
        <>
          <Package size={20} aria-hidden="true" />
          <Image
            src={product.image}
            alt=""
            width={62}
            height={62}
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
    <section className="rounded-[22px] bg-bg p-5">
      <h2 className="text-[15px] font-bold leading-[1.45] text-textprimary">محتاج مساعدة؟</h2>
      <p className="mt-1.5 text-xs leading-[1.65] text-secondary">
        لو في أي استفسار عن الطلب، كلّمنا وهنرد عليك.
      </p>
      {href ? (
        <a
          href={href}
          target="_blank"
          rel="noreferrer"
          className="mt-3.5 flex h-[47px] items-center justify-center gap-[9px] rounded-[14px] bg-white px-3 text-[13px] font-bold text-textprimary transition hover:bg-border">
          <MessageSquareText size={17} strokeWidth={1.6} className="text-theme" aria-hidden="true" />
          كلّمنا على واتساب
        </a>
      ) : (
        <p className="mt-3.5 rounded-[14px] bg-white px-3 py-3 text-center text-xs text-secondary">
          بيانات التواصل مش متاحة دلوقتي.
        </p>
      )}
    </section>
  );
}
