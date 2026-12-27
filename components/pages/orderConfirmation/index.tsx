"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import qrcode from "qrcode-generator";
import {
  Ban,
  CircleCheck,
  CircleAlert,
  Clock,
  ExternalLink,
  Loader2,
  MessageCircle,
  RefreshCw,
  SearchX,
} from "lucide-react";
import { StorefrontApiError } from "@/config/storefrontApiClient";
import type { PaymentMethod } from "@/interfaces/services/checkout";
import type { OrderDetail, ReturnReasonCode } from "@/interfaces/services/orders";
import type { StoreReturns } from "@/interfaces/services/webApi";
import { getPaymentMethods } from "@/services/checkout";
import {
  createPaymentMethodChangeAttempt,
  createPayAttempt,
  createReturnRequestAttempt,
  FLASH_PAYMENT_ENABLED,
  getOrder,
  isAwaitingFlashPayment,
  submitPayAttempt,
  submitPaymentMethodChange,
  submitReturnRequest,
  type PayAttempt,
  type PaymentMethodChangeAttempt,
  type PaymentMethodChangeRequest,
  type ReturnRequestAttempt,
} from "@/services/orders";
import { covertToArabicNumber } from "@/utils/formatters";
import WriteReview, { ReviewSentNote } from "./WriteReview";

type LoadState =
  | { kind: "loading" }
  | { kind: "ready"; order: OrderDetail }
  | { kind: "not_found" }
  | { kind: "error"; message: string; network: boolean };

type Tone = "success" | "pending" | "danger" | "muted";

const ar = covertToArabicNumber;

export default function OrderConfirmation({
  orderNumber,
  returnsPolicy = null,
  reviewsEnabled = false,
}: {
  orderNumber: string;
  /** `store.returns` from GET /store; null when the store config could not load. */
  returnsPolicy?: StoreReturns | null;
  /** `store.features.reviews`: «اكتب تقييم» on lines with `can_review`. */
  reviewsEnabled?: boolean;
}) {
  const [state, setState] = useState<LoadState>({ kind: "loading" });
  const [reload, setReload] = useState(0);
  const [deadlineHit, setDeadlineHit] = useState(false);
  const loadRef = useRef<(() => void) | null>(null);
  const pollRef = useRef(false);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    let inFlight = false;

    const load = async () => {
      if (inFlight) return;
      inFlight = true;
      try {
        const order = await getOrder(orderNumber, { signal: controller.signal });
        if (active) setState({ kind: "ready", order });
      } catch (raw) {
        if (!active || controller.signal.aborted) return;
        const error = raw instanceof StorefrontApiError ? raw : null;
        const next: LoadState =
          error?.status === 404
            ? { kind: "not_found" }
            : {
                kind: "error",
                network: !error || error.status === null,
                message:
                  !error || error.status === null
                    ? "تعذر الاتصال بالخادم. اتأكد من الإنترنت وجرّب تاني."
                    : error.message,
              };
        // A failed background refresh keeps the order on screen.
        setState((current) => (current.kind === "ready" ? current : next));
      } finally {
        inFlight = false;
      }
    };

    void load();
    loadRef.current = () => void load();

    // Back from the Flash tab: re-read at once (also gives a fresh receipt_url).
    const onVisible = () => {
      if (document.visibilityState === "visible") void load();
    };
    document.addEventListener("visibilitychange", onVisible);
    // Every 4 s while the tab is visible and a Flash payment is open.
    const timer = window.setInterval(() => {
      if (pollRef.current && document.visibilityState === "visible") void load();
    }, 4000);

    return () => {
      active = false;
      controller.abort();
      loadRef.current = null;
      document.removeEventListener("visibilitychange", onVisible);
      window.clearInterval(timer);
    };
  }, [orderNumber, reload]);

  // Stops on paid / failed / expired / cancelled, and once the deadline passed.
  useEffect(() => {
    pollRef.current =
      FLASH_PAYMENT_ENABLED &&
      state.kind === "ready" &&
      isAwaitingFlashPayment(state.order) &&
      state.order.payment_status === "unpaid" &&
      state.order.payment.action !== null &&
      !deadlineHit;
  }, [state, deadlineHit]);

  const refresh = useCallback(() => loadRef.current?.(), []);
  const onDeadlinePassed = useCallback(() => {
    setDeadlineHit(true);
    loadRef.current?.(); // one last read, then show expired
  }, []);
  const onOrder = useCallback((order: OrderDetail) => setState({ kind: "ready", order }), []);

  const retry = () => {
    setState({ kind: "loading" });
    setReload((value) => value + 1);
  };

  if (state.kind === "loading") return <LoadingView />;
  if (state.kind === "not_found") return <NotFoundView />;
  if (state.kind === "error") return <ErrorView message={state.message} onRetry={retry} />;

  return (
    <OrderView
      order={state.order}
      flash={{ deadlineHit, onDeadlinePassed, onOrder, refresh }}
      returnsPolicy={returnsPolicy}
      reviewsEnabled={reviewsEnabled}
    />
  );
}

interface FlashControls {
  deadlineHit: boolean;
  onDeadlinePassed: () => void;
  onOrder: (order: OrderDetail) => void;
  refresh: () => void;
}

// ── Order ────────────────────────────────────────────────────────────
function OrderView({
  order,
  flash,
  returnsPolicy,
  reviewsEnabled,
}: {
  order: OrderDetail;
  flash: FlashControls;
  returnsPolicy: StoreReturns | null;
  reviewsEnabled: boolean;
}) {
  // Lines reviewed in this visit (slug → already reviewed before), kept after the re-read hides the form.
  const [reviewed, setReviewed] = useState<Record<string, boolean>>({});
  // The due time passed and the server still says pending: show expired.
  const expiredLocally = flash.deadlineHit && isAwaitingFlashPayment(order);
  const hero = heroFor(order, expiredLocally);
  const paid = order.payment_status === "paid";
  const isPickup = order.shipping.type === "pickup";

  return (
    <div dir="rtl">
      <section className="bg-bg px-4 pb-10 pt-12 sm:px-8 sm:pb-[52px] sm:pt-14">
        <div className="mx-auto flex max-w-[760px] flex-col items-center text-center">
          <StatusIcon tone={hero.tone} />
          <h1 className="mt-[22px] text-[28px] font-black leading-[1.3] text-textprimary sm:text-[32px]">
            {hero.title}
          </h1>
          <p className="mt-2.5 max-w-[520px] text-[14.5px] leading-[1.7] text-secondary">{hero.subtitle}</p>

          {hero.tone !== "success" && (
            <p className="mt-3 rounded-full border border-border bg-white px-3 py-1 text-xs text-textprimary">
              {order.status_label} · {order.payment_status_label}
            </p>
          )}

          <dl className="mt-[22px] flex w-full flex-col rounded-[18px] border border-border bg-white px-4 sm:w-auto sm:flex-row sm:px-2 sm:py-3.5">
            <InfoCell label="رقم الطلب">
              <span dir="ltr">{order.number}</span>
            </InfoCell>
            <InfoCell label="طريقة الدفع" divided>
              {order.payment.card_last4
                ? `بطاقة تنتهي بـ ${ar(order.payment.card_last4)}`
                : order.payment.method_label}
            </InfoCell>
            <InfoCell label={isPickup ? "الاستلام المتوقع" : "التوصيل المتوقع"} divided>
              {order.shipping.eta_text ?? "—"}
            </InfoCell>
          </dl>
        </div>
      </section>

      <section className="px-4 pb-16 pt-6 sm:px-8 sm:pt-10">
        <div className="mx-auto max-w-[760px] space-y-4">
          {!expiredLocally && <PaymentPanel order={order} flash={flash} />}

          {order.pickup?.ready && (
            <Card title="كود الاستلام">
              <p dir="ltr" className="text-center text-[34px] font-bold tracking-[0.3em] text-textprimary">
                {order.pickup.code}
              </p>
            </Card>
          )}

          <Card title="ملخص الطلب" id="reviews">
            <ul>
              {order.lines.map((line, index) => (
                <li
                  key={`${line.sku ?? line.name}-${index}`}
                  className="border-b border-border py-3 first:pt-0 last:pb-4"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="relative size-[62px] shrink-0 overflow-hidden rounded-[14px] bg-bg">
                      {line.image ? (
                        <Image src={line.image} alt="" fill unoptimized className="object-cover" />
                      ) : (
                        <span className="flex h-full items-center justify-center text-[10px] text-secondary">
                          صورة
                        </span>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold leading-[1.45] text-textprimary">{line.name}</p>
                      <p className="mt-0.5 text-[11.5px] leading-[1.45] text-secondary">
                        عيار {ar(line.karat)} — {ar(line.gross_grams)} جم
                        {line.qty > 1 && ` · الكمية ${ar(line.qty)}`}
                        {line.options?.size && ` · مقاس ${ar(line.options.size)}`}
                      </p>
                    </div>
                    <Price value={line.line_total} />
                  </div>
                  {/* Full row width below the line, so the form isn't squeezed on mobile. */}
                  <div className="sm:ps-[76px]">
                    {line.product_slug && line.product_slug in reviewed ? (
                      <ReviewSentNote alreadyReviewed={reviewed[line.product_slug]} />
                    ) : (
                      reviewsEnabled &&
                      line.can_review &&
                      line.product_slug && (
                        <WriteReview
                          orderNumber={order.number}
                          productSlug={line.product_slug}
                          productName={line.name}
                          onReviewed={(alreadyReviewed) => {
                            const slug = line.product_slug as string;
                            setReviewed((current) => ({ ...current, [slug]: alreadyReviewed }));
                            flash.refresh();
                          }}
                        />
                      )
                    )}
                  </div>
                </li>
              ))}
            </ul>

            <div className="flex items-end justify-between gap-3 pt-3.5">
              <div className="min-w-0">
                <p className="text-[15px] font-bold leading-[1.45] text-textprimary">
                  {paid ? "الإجمالي المدفوع" : order.payment.method === "cod" ? "المطلوب عند الاستلام" : "الإجمالي المطلوب"}
                </p>
                <p className="text-[10.5px] leading-[1.45] text-secondary">{breakdown(order)}</p>
              </div>
              <Price value={paid ? order.totals.total : order.totals.amount_due} large />
            </div>
          </Card>

          <Card title={isPickup ? "مكان الاستلام" : "عنوان الشحن"}>
            <AddressBlock order={order} />
          </Card>

          <ReturnSection order={order} policy={returnsPolicy} onOrder={flash.onOrder} refresh={flash.refresh} />

          <div className="grid grid-cols-1 gap-3 pt-1 sm:grid-cols-3">
            <Link
              href="/track"
              className="flex h-14 items-center justify-center rounded-2xl bg-primary text-[15px] font-bold text-white transition hover:opacity-90"
            >
              تتبع الطلب
            </Link>
            <a
              href={order.receipt_url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-14 items-center justify-center rounded-2xl bg-bg text-[15px] font-bold text-textprimary transition hover:bg-border"
            >
              تحميل الفاتورة
            </a>
            <Link
              href="/products"
              className="flex h-14 items-center justify-center rounded-2xl bg-bg text-[15px] font-bold text-textprimary transition hover:bg-border"
            >
              تسوّق تاني
            </Link>
          </div>

          {order.support_whatsapp && (
            <a
              href={`https://wa.me/${order.support_whatsapp.replace(/\D/g, "")}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mx-auto flex w-fit items-center gap-2 pt-2 text-sm text-secondary hover:text-textprimary"
            >
              <MessageCircle className="size-4" aria-hidden="true" />
              محتاج مساعدة؟ كلمنا على واتساب
            </a>
          )}
        </div>
      </section>
    </div>
  );
}

function heroFor(
  order: OrderDetail,
  expiredLocally = false,
): { tone: Tone; title: string; subtitle: string } {
  const { status, payment_status: paymentStatus, payment } = order;

  if (expiredLocally) {
    return {
      tone: "danger",
      title: "انتهت مهلة الدفع",
      subtitle: "انتهت مهلة الدفع والطلب اتلغى — مفيش أي مبلغ اتخصم.",
    };
  }

  if (status === "cancelled") {
    if (paymentStatus === "refund_pending")
      return { tone: "muted", title: "اتلغى الطلب", subtitle: "جاري استرداد المبلغ لنفس وسيلة الدفع." };
    if (paymentStatus === "refunded")
      return { tone: "muted", title: "اتلغى الطلب", subtitle: "اترد المبلغ لنفس وسيلة الدفع." };
    return { tone: "muted", title: "اتلغى الطلب", subtitle: order.status_label };
  }
  if (status === "expired") {
    return {
      tone: "danger",
      title: "انتهت مهلة الدفع",
      subtitle: "الطلب اتلغى والقطع رجعت المخزون — مفيش أي مبلغ اتخصم.",
    };
  }
  if (paymentStatus === "failed") {
    return {
      tone: "danger",
      title: "الدفع منجحش",
      subtitle: "الطلب لسه محجوز لحد انتهاء مهلة الدفع. مفيش أي مبلغ اتخصم.",
    };
  }
  if (status === "pending_payment") {
    if (paymentStatus === "pending")
      return { tone: "pending", title: "بنراجع الدفع", subtitle: "استلمنا إثبات الدفع وبنراجعه. تابع حالة الطلب من هنا." };
    return {
      tone: "pending",
      title: "مستني الدفع",
      subtitle:
        payment.method === "gateway"
          ? "الطلب اتسجّل — كمّل الدفع على فلاش قبل انتهاء المهلة."
          : "الطلب اتسجّل — حوّل المبلغ قبل انتهاء المهلة علشان نأكد الطلب.",
    };
  }
  if (paymentStatus === "paid") {
    return {
      tone: "success",
      title: "تم استلام طلبك",
      subtitle: "تم الدفع ✓ — الطلب اتأكد. هنجهّز القطع، وتقدر تتابع حالة الطلب من هنا.",
    };
  }
  if (status === "awaiting_confirmation" && (payment.method === "cod" || payment.method === "pickup")) {
    return {
      tone: "success",
      title: "تم استلام طلبك",
      subtitle: "المتجر هيأكد الطلب قبل التجهيز، وتقدر تتابع حالته من هنا.",
    };
  }
  return {
    tone: "success",
    title: "تم استلام طلبك",
    subtitle: "هنجهّز القطع، وتقدر تتابع حالة الطلب من هنا.",
  };
}

function breakdown(order: OrderDetail): string {
  const t = order.totals;
  const parts = [`ذهب ${ar(t.gold_subtotal)}`, `مصنعية ${ar(t.making_subtotal)}`];
  if (t.stones_subtotal > 0) parts.push(`أحجار ${ar(t.stones_subtotal)}`);
  if (t.shipping_fee > 0) parts.push(`شحن ${ar(t.shipping_fee)}`);
  if ((t.payment_fee ?? 0) > 0) parts.push(`مصاريف التحصيل ${ar(t.payment_fee ?? 0)}`);
  let text = parts.join(" + ");
  if (t.offer_discount !== undefined || t.coupon_discount !== undefined) {
    if ((t.offer_discount ?? 0) > 0) text += ` - خصم العروض ${ar(t.offer_discount ?? 0)}`;
    if ((t.coupon_discount ?? 0) > 0) text += ` - خصم الكوبون ${ar(t.coupon_discount ?? 0)}`;
  } else if (t.discount_total > 0) {
    text += ` - خصم ${ar(t.discount_total)}`;
  }
  if ((t.payment_discount ?? 0) > 0) text += ` - خصم الدفع ${ar(t.payment_discount ?? 0)}`;
  if (t.credit_applied > 0) text += ` - رصيد ${ar(t.credit_applied)}`;
  return text;
}

/**
 * Payment instructions for unpaid orders. Flash states are displayed only:
 * Flash actions only run behind the demo-only guard (FLASH_PAYMENT_ENABLED).
 */
function PaymentPanel({ order, flash }: { order: OrderDetail; flash: FlashControls }) {
  const { payment, status, payment_status: paymentStatus } = order;
  if (status !== "pending_payment" || paymentStatus === "pending") return null;

  const due = payment.due_at ? formatDateTime(payment.due_at) : null;

  return (
    <Card title="الدفع">
      <div className="space-y-3 text-sm">
        <div className="flex items-center justify-between gap-3">
          <span className="text-secondary">المبلغ المطلوب</span>
          <Price value={order.totals.amount_due} />
        </div>
        {due && (
          <p className="flex items-center gap-2 text-textprimary">
            <Clock className="size-4 shrink-0 text-primary" aria-hidden="true" />
            آخر موعد للدفع: {due}
          </p>
        )}

        {payment.method === "transfer" && payment.transfer_account && (
          <dl className="space-y-2 rounded-xl bg-bg p-4">
            {Object.entries(payment.transfer_account).map(([key, value]) => (
              <div key={key} className="flex items-center justify-between gap-3">
                <dt className="text-secondary">{transferLabel(key)}</dt>
                <dd dir="ltr" className="font-bold text-textprimary">{value}</dd>
              </div>
            ))}
          </dl>
        )}

        {payment.method === "gateway" && FLASH_PAYMENT_ENABLED && (
          <FlashPayment order={order} flash={flash} />
        )}

        {payment.method === "gateway" && !FLASH_PAYMENT_ENABLED && (
          <>
            <button
              type="button"
              disabled
              className="flex h-12 w-full cursor-not-allowed items-center justify-center rounded-2xl bg-primary/40 font-bold text-white"
            >
              {paymentStatus === "failed" ? "جرّب تاني" : payment.action ? "ادفع بفلاش" : "ادفع دلوقتي"}
            </button>
            <p className="text-xs leading-5 text-secondary">
              الدفع الإلكتروني بفلاش هيتفعّل قريباً. مفيش أي مبلغ اتخصم.
            </p>
          </>
        )}
      </div>
    </Card>
  );
}

// ── Flash (FLASH-STOREFRONT.md §4–5) ─────────────────────────────────
function FlashPayment({ order, flash }: { order: OrderDetail; flash: FlashControls }) {
  const { payment } = order;
  const action = payment.action;
  const failed = order.payment_status === "failed";
  const [popupBlocked, setPopupBlocked] = useState(false);
  const [paying, setPaying] = useState(false);
  const [payError, setPayError] = useState<string | null>(null);
  const [cooldownUntil, setCooldownUntil] = useState(0);
  // One key per press; kept only when the last failure says "same request".
  const attemptRef = useRef<PayAttempt | null>(null);
  const now = useNow();

  const countdownMs = Date.parse(action?.expires_at ?? payment.due_at ?? "");
  const deadlineMs = Date.parse(payment.due_at ?? action?.expires_at ?? "");
  const { onDeadlinePassed, deadlineHit } = flash;

  useEffect(() => {
    if (Number.isNaN(deadlineMs) || deadlineHit) return;
    const timer = window.setTimeout(onDeadlinePassed, Math.max(0, deadlineMs - Date.now()));
    return () => window.clearTimeout(timer);
  }, [deadlineMs, deadlineHit, onDeadlinePassed]);

  const openFlash = () => {
    if (!action) return;
    // Opened from the click itself. No noopener in the features, so a blocked
    // pop-up can be detected; the opener link is cut right away instead.
    const tab = window.open(action.url, "_blank");
    if (tab) {
      tab.opener = null;
      setPopupBlocked(false);
    } else {
      setPopupBlocked(true);
    }
  };

  const pay = async () => {
    if (paying || Date.now() < cooldownUntil) return;
    const attempt = attemptRef.current ?? createPayAttempt(order.number);
    attemptRef.current = attempt;
    setPaying(true);
    setPayError(null);
    const result = await submitPayAttempt(attempt);
    setPaying(false);
    if (result.ok) {
      attemptRef.current = null;
      setPopupBlocked(false);
      flash.onOrder(result.order);
      return;
    }
    if (!result.reuseAttempt) attemptRef.current = null;
    setPayError(result.message);
    if (result.kind === "rate_limited") {
      setCooldownUntil(Date.now() + Math.max(1, result.retryAfterSeconds ?? 60) * 1000);
    }
    if (result.kind === "order_state_conflict" || result.kind === "order_not_found") {
      flash.refresh();
    }
  };

  const cooldownSeconds = Math.max(0, Math.ceil((cooldownUntil - now) / 1000));
  const remaining = Number.isNaN(countdownMs) ? null : Math.max(0, countdownMs - now);
  const showPayAgain = payment.can_pay === true && (!action || failed);

  return (
    <div className="space-y-3">
      {action && !failed && (
        <>
          <button
            type="button"
            onClick={openFlash}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-primary font-bold text-white transition hover:opacity-90"
          >
            ادفع بفلاش
            <ExternalLink className="size-4" aria-hidden="true" />
          </button>
          {popupBlocked && (
            <p className="rounded-xl bg-bg px-4 py-3 text-xs leading-5 text-textprimary">
              المتصفح منع فتح صفحة الدفع.{" "}
              <a
                href={action.url}
                target="_blank"
                rel="noopener noreferrer"
                className="font-bold text-primary underline"
              >
                اضغط هنا لفتح صفحة فلاش
              </a>
            </p>
          )}

          <div className="flex flex-col items-center gap-4 rounded-2xl bg-bg p-4 md:flex-row md:items-center">
            <div className="hidden shrink-0 rounded-xl bg-white p-2 md:block">
              <PaymentQr value={action.url} />
            </div>
            <div className="space-y-2 text-center md:text-start">
              <p className="hidden text-xs text-secondary md:block">
                امسح الكود بتطبيق فلاش أو كاميرا الموبايل
              </p>
              <p className="flex items-center justify-center gap-2 text-sm font-bold text-textprimary md:justify-start">
                <Loader2 className="size-4 animate-spin text-primary" aria-hidden="true" />
                مستنيين تأكيد الدفع… متقفلش الصفحة
              </p>
              {remaining !== null && (
                <p className="text-xs text-secondary" aria-live="polite">
                  فاضل <span dir="ltr">{formatCountdown(remaining)}</span> على انتهاء مهلة الدفع
                </p>
              )}
              {payment.can_pay && (
                <button
                  type="button"
                  onClick={pay}
                  disabled={paying || cooldownSeconds > 0}
                  className="text-xs text-secondary underline hover:text-textprimary disabled:no-underline disabled:opacity-60"
                >
                  {paying ? "جاري تجهيز لينك جديد..." : "اللينك مش شغال؟ اطلب لينك دفع جديد"}
                </button>
              )}
            </div>
          </div>
        </>
      )}

      {showPayAgain && (
        <button
          type="button"
          onClick={pay}
          disabled={paying || cooldownSeconds > 0}
          className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-primary font-bold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {paying && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
          {paying
            ? "جاري تجهيز الدفع..."
            : cooldownSeconds > 0
              ? `جرّب تاني بعد ${ar(cooldownSeconds)} ث`
              : failed
                ? "جرّب تاني"
                : "ادفع دلوقتي"}
        </button>
      )}

      {payError && (
        <p role="alert" className="flex items-start gap-2 rounded-xl bg-red-500/10 px-4 py-3 text-xs leading-5 text-red-700">
          <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          {payError}
        </p>
      )}

      {isAwaitingFlashPayment(order) && <SwitchPaymentMethod order={order} flash={flash} />}

      <p className="text-xs leading-5 text-secondary">
        الدفع بيتم على صفحة فلاش الآمنة. مش هنطلب منك بيانات البطاقة هنا.
      </p>
    </div>
  );
}

type SwitchableMethod = PaymentMethodChangeRequest["method"];
const switchableMethods: readonly SwitchableMethod[] = ["cod", "transfer", "pickup"];

/** «أو اختار طريقة دفع تانية» on an unpaid / failed Flash order. Never a new order. */
function SwitchPaymentMethod({ order, flash }: { order: OrderDetail; flash: FlashControls }) {
  const [open, setOpen] = useState(false);
  const [methods, setMethods] = useState<PaymentMethod[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [methodsReload, setMethodsReload] = useState(0);
  const [code, setCode] = useState("");
  const [channelCode, setChannelCode] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Set only from a 409 price_changed: the total the server itself quoted.
  const [serverTotal, setServerTotal] = useState<number | null>(null);
  const [cooldownUntil, setCooldownUntil] = useState(0);
  const attemptRef = useRef<{ attempt: PaymentMethodChangeAttempt; reusable: boolean } | null>(null);
  const now = useNow();

  useEffect(() => {
    if (!open) return;
    let active = true;
    getPaymentMethods()
      .then((response) => {
        if (!active) return;
        setMethods(response.payment_methods);
        setLoadError(null);
      })
      .catch((raw: unknown) => {
        if (!active) return;
        setLoadError(
          raw instanceof StorefrontApiError && raw.status !== null
            ? raw.message
            : "تعذر تحميل طرق الدفع. اتأكد من الإنترنت وجرّب تاني.",
        );
      });
    return () => {
      active = false;
    };
  }, [open, methodsReload]);

  // Door: COD / transfer. Pickup: showroom / transfer. Never Flash again here.
  const compatible = (methods ?? []).filter(
    (method) =>
      method.available &&
      switchableMethods.includes(method.code as SwitchableMethod) &&
      method.allowed_shipping_types.includes(order.shipping.type),
  );
  const selected = compatible.find((method) => method.code === code) ?? compatible[0];
  const selectedChannel =
    selected?.code === "transfer"
      ? (selected.channels?.find((channel) => channel.code === channelCode) ?? selected.channels?.[0])
      : undefined;
  const cooldownSeconds = Math.max(0, Math.ceil((cooldownUntil - now) / 1000));

  const choose = (nextCode: string, nextChannel = "") => {
    setCode(nextCode);
    setChannelCode(nextChannel);
    setServerTotal(null); // a quoted total belongs to the old choice
    setError(null);
  };

  const submit = async () => {
    if (pending || !selected || cooldownSeconds > 0) return;
    if (selected.code === "transfer" && !selectedChannel) {
      setError("اختار قناة التحويل.");
      return;
    }
    const body: PaymentMethodChangeRequest = {
      method: selected.code as SwitchableMethod,
      ...(selectedChannel ? { transfer_channel: selectedChannel.code } : {}),
      ...(serverTotal !== null ? { expected_total: serverTotal } : {}),
    };
    const previous = attemptRef.current;
    const attempt =
      previous?.reusable && previous.attempt.bodyJson === JSON.stringify(body)
        ? previous.attempt
        : createPaymentMethodChangeAttempt(order.number, body);
    attemptRef.current = { attempt, reusable: false };
    setPending(true);
    setError(null);
    const result = await submitPaymentMethodChange(attempt);
    setPending(false);

    if (result.ok) {
      attemptRef.current = null;
      flash.onOrder(result.order); // method, status and totals from the server
      flash.refresh(); // then GET /orders/{number}
      return;
    }
    attemptRef.current = { attempt, reusable: result.reuseAttempt };
    if (result.kind === "price_changed" && result.serverTotal !== null) {
      setServerTotal(result.serverTotal);
      setError(`${result.message} الإجمالي الجديد: ${ar(result.serverTotal)} ج.م`);
      return;
    }
    setError(
      result.kind === "validation"
        ? (Object.values(result.fieldErrors).flat()[0] ?? result.message)
        : result.message,
    );
    if (result.kind === "payment_method_unavailable") setMethodsReload((value) => value + 1);
    if (result.kind === "rate_limited") {
      setCooldownUntil(now + Math.max(1, result.retryAfterSeconds ?? 60) * 1000);
    }
    if (result.kind === "order_state_conflict" || result.kind === "order_not_found") flash.refresh();
  };

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="w-full text-center text-sm font-bold text-textprimary underline-offset-4 hover:underline"
      >
        أو اختار طريقة دفع تانية
      </button>
    );
  }

  return (
    <div className="space-y-3 rounded-2xl border border-border p-4">
      <p className="text-sm font-bold text-textprimary">اختار طريقة دفع تانية</p>

      {loadError ? (
        <p role="alert" className="text-xs text-red-700">{loadError}</p>
      ) : methods === null ? (
        <p className="flex items-center gap-2 text-xs text-secondary">
          <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          جاري تحميل طرق الدفع...
        </p>
      ) : compatible.length === 0 ? (
        <p className="text-xs text-secondary">مفيش طريقة دفع تانية متاحة لطريقة الاستلام دي.</p>
      ) : (
        <div role="radiogroup" aria-label="طريقة دفع تانية" className="space-y-2">
          {compatible.map((method) => {
            const active = selected?.code === method.code;
            const hint = [
              (method.fee ?? 0) > 0 ? `مصاريف +${ar(method.fee ?? 0)} ج.م` : "",
              method.discount && method.discount.amount > 0
                ? `${method.discount.label || "خصم"} −${ar(method.discount.amount)} ج.م`
                : "",
            ].filter(Boolean).join(" · ");
            return (
              <button
                key={method.code}
                type="button"
                role="radio"
                aria-checked={active}
                disabled={pending}
                onClick={() => choose(method.code, method.channels?.[0]?.code ?? "")}
                className={`flex w-full flex-col items-start rounded-xl border px-4 py-3 text-start transition ${
                  active ? "border-primary bg-primary/5" : "border-border bg-white hover:border-primary/50"
                }`}
              >
                <span className="text-sm font-bold text-textprimary">{method.name}</span>
                {(method.description || hint) && (
                  <span className="mt-1 text-xs text-secondary">
                    {[method.description, hint].filter(Boolean).join(" · ")}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}

      {selected?.code === "transfer" && (selected.channels?.length ?? 0) > 0 && (
        <div className="flex flex-wrap gap-2">
          {selected.channels?.map((channel) => (
            <button
              key={channel.code}
              type="button"
              aria-pressed={selectedChannel?.code === channel.code}
              disabled={pending}
              onClick={() => choose("transfer", channel.code)}
              className={`rounded-full border px-4 py-2 text-xs font-bold ${
                selectedChannel?.code === channel.code
                  ? "border-primary bg-white text-textprimary"
                  : "border-border bg-bg text-secondary"
              }`}
            >
              {channel.name}
            </button>
          ))}
        </div>
      )}

      {error && (
        <p role="alert" className="flex items-start gap-2 rounded-xl bg-red-500/10 px-4 py-3 text-xs leading-5 text-red-700">
          <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          {error}
        </p>
      )}

      <div className="flex gap-2">
        <button
          type="button"
          onClick={submit}
          disabled={pending || !selected || cooldownSeconds > 0}
          className="flex h-11 flex-1 items-center justify-center gap-2 rounded-2xl bg-textprimary text-sm font-bold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {pending && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
          {pending
            ? "جاري تغيير طريقة الدفع..."
            : cooldownSeconds > 0
              ? `جرّب تاني بعد ${ar(cooldownSeconds)} ث`
              : "تأكيد طريقة الدفع"}
        </button>
        <button
          type="button"
          onClick={() => setOpen(false)}
          disabled={pending}
          className="h-11 rounded-2xl bg-bg px-4 text-sm font-bold text-textprimary disabled:opacity-50"
        >
          إلغاء
        </button>
      </div>
    </div>
  );
}

// ── Returns (WEB-API §10.6, §11.8) ───────────────────────────────────
const returnReasons: readonly { code: ReturnReasonCode; label: string }[] = [
  { code: "wrong_size", label: "المقاس مش مظبوط" },
  { code: "not_as_described", label: "مش زي الصور أو الوصف" },
  { code: "damaged", label: "القطعة فيها عيب" },
  { code: "changed_mind", label: "غيرت رأيي" },
  { code: "other", label: "سبب تاني" },
];
const returnNoteMax = 500;

/** The order's return: its status, the «طلب استرجاع» form, and the store's policy. */
function ReturnSection({
  order,
  policy,
  onOrder,
  refresh,
}: {
  order: OrderDetail;
  policy: StoreReturns | null;
  onOrder: (order: OrderDetail) => void;
  refresh: () => void;
}) {
  const current = order.return ?? null;
  // A multi-store order is returned per part (`part` required), which this page doesn't offer.
  const partCount = order.part_count ?? 1;
  // A rejected return isn't live: the server may allow a new request (`can_request_return`).
  const canRequest =
    order.can_request_return === true && (!current || current.status === "rejected") && partCount <= 1;
  const showPolicy = policy?.enabled === true && policy.window_days > 0;

  if (!current && !canRequest) return null;

  return (
    <Card title="الاسترجاع">
      <div className="space-y-4 text-sm">
        {current && <ReturnStatus value={current} />}
        {canRequest && <ReturnRequestForm orderNumber={order.number} onOrder={onOrder} refresh={refresh} />}
        {showPolicy && <ReturnPolicySummary policy={policy} />}
      </div>
    </Card>
  );
}

function ReturnStatus({ value }: { value: NonNullable<OrderDetail["return"]> }) {
  const requestedAt = formatDateTime(value.requested_at);
  return (
    <div className="space-y-2 rounded-xl bg-bg p-4">
      <div className="flex items-center justify-between gap-3">
        <span className="text-secondary">حالة الاسترجاع</span>
        <span className="font-bold text-textprimary">{value.status_label}</span>
      </div>
      {requestedAt && <p className="text-xs text-secondary">اتطلب: {requestedAt}</p>}
      {value.refund_amount !== null && (
        <div className="flex items-center justify-between gap-3">
          <span className="text-secondary">
            {value.refund_method === "store_credit" ? "المبلغ المسترد كرصيد" : "المبلغ المسترد"}
          </span>
          <Price value={value.refund_amount} />
        </div>
      )}
      {value.rejection_reason && (
        <p className="text-xs leading-5 text-textprimary">سبب الرفض: {value.rejection_reason}</p>
      )}
    </div>
  );
}

function ReturnRequestForm({
  orderNumber,
  onOrder,
  refresh,
}: {
  orderNumber: string;
  onOrder: (order: OrderDetail) => void;
  refresh: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState<ReturnReasonCode | null>(null);
  const [note, setNote] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [cooldownUntil, setCooldownUntil] = useState(0);
  const attemptRef = useRef<{ attempt: ReturnRequestAttempt; reusable: boolean } | null>(null);
  const now = useNow();
  const cooldownSeconds = Math.max(0, Math.ceil((cooldownUntil - now) / 1000));

  const submit = async () => {
    if (pending || cooldownSeconds > 0) return;
    if (!reason) {
      setError("اختار سبب الاسترجاع.");
      return;
    }
    const trimmed = note.trim();
    const body = { reason_code: reason, ...(trimmed ? { note: trimmed } : {}) };
    const previous = attemptRef.current;
    const attempt =
      previous?.reusable && previous.attempt.bodyJson === JSON.stringify(body)
        ? previous.attempt
        : createReturnRequestAttempt(orderNumber, body);
    attemptRef.current = { attempt, reusable: false };
    setPending(true);
    setError(null);
    const result = await submitReturnRequest(attempt);
    setPending(false);

    if (result.ok) {
      attemptRef.current = null;
      onOrder(result.order); // the 201 order (return block, can_request_return) replaces this form
      return;
    }
    attemptRef.current = { attempt, reusable: result.reuseAttempt };
    setError(result.message);
    if (result.kind === "rate_limited") {
      setCooldownUntil(Date.now() + Math.max(1, result.retryAfterSeconds ?? 60) * 1000);
    }
    if (
      result.kind === "return_exists" ||
      result.kind === "return_not_allowed" ||
      result.kind === "return_window_closed" ||
      result.kind === "order_not_found"
    ) {
      refresh();
    }
  };

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex h-12 w-full items-center justify-center rounded-2xl bg-bg font-bold text-textprimary transition hover:bg-border"
      >
        طلب استرجاع
      </button>
    );
  }

  return (
    <div className="space-y-3 rounded-2xl border border-border p-4">
      <p className="font-bold text-textprimary">ليه عايز ترجّع الطلب؟</p>
      <div role="radiogroup" aria-label="سبب الاسترجاع" className="flex flex-wrap gap-2">
        {returnReasons.map((item) => (
          <button
            key={item.code}
            type="button"
            role="radio"
            aria-checked={reason === item.code}
            disabled={pending}
            onClick={() => {
              setReason(item.code);
              setError(null);
            }}
            className={`rounded-full border px-4 py-2 text-xs font-bold ${
              reason === item.code
                ? "border-primary bg-primary/5 text-textprimary"
                : "border-border bg-white text-secondary"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <label className="block">
        <span className="text-xs text-secondary">ملاحظة (اختياري)</span>
        <textarea
          value={note}
          onChange={(event) => setNote(event.target.value.slice(0, returnNoteMax))}
          maxLength={returnNoteMax}
          rows={3}
          disabled={pending}
          className="mt-1 w-full resize-none rounded-xl border border-border bg-white px-3 py-2 text-sm text-textprimary outline-none focus:border-primary"
        />
        <span className="mt-1 block text-end text-[11px] text-secondary">
          {ar(note.length)} / {ar(returnNoteMax)}
        </span>
      </label>

      {error && (
        <p role="alert" className="flex items-start gap-2 rounded-xl bg-red-500/10 px-4 py-3 text-xs leading-5 text-red-700">
          <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          {error}
        </p>
      )}

      <div className="flex gap-2">
        <button
          type="button"
          onClick={submit}
          disabled={pending || cooldownSeconds > 0}
          className="flex h-11 flex-1 items-center justify-center gap-2 rounded-2xl bg-textprimary text-sm font-bold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {pending && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
          {pending
            ? "جاري إرسال الطلب..."
            : cooldownSeconds > 0
              ? `جرّب تاني بعد ${ar(cooldownSeconds)} ث`
              : "إرسال طلب الاسترجاع"}
        </button>
        <button
          type="button"
          onClick={() => setOpen(false)}
          disabled={pending}
          className="h-11 rounded-2xl bg-bg px-4 text-sm font-bold text-textprimary disabled:opacity-50"
        >
          إلغاء
        </button>
      </div>
    </div>
  );
}

function ReturnPolicySummary({ policy }: { policy: StoreReturns }) {
  const exclusions = [
    policy.excludes_engraved ? "القطع المحفور عليها" : "",
    policy.excludes_bullion ? "السبائك والجنيهات" : "",
  ].filter(Boolean);
  const points = [
    `تقدر تطلب الاسترجاع خلال ${ar(policy.window_days)} يوم من الاستلام.`,
    policy.shipping_paid_by === "store"
      ? "مصاريف شحن الاسترجاع على المحل."
      : "مصاريف شحن الاسترجاع عليك.",
    policy.refunds_making ? "المصنعية بترجع مع المبلغ." : "المصنعية مش بترجع.",
    exclusions.length > 0 ? `مينفعش يترجع: ${exclusions.join(" و")}.` : "",
  ].filter(Boolean);

  return (
    <div className="space-y-1.5 border-t border-border pt-4">
      <p className="text-xs font-bold text-textprimary">سياسة الاسترجاع</p>
      <ul className="list-disc space-y-1 ps-5 text-xs leading-5 text-secondary">
        {points.map((point) => (
          <li key={point}>{point}</li>
        ))}
      </ul>
      {policy.note && <p className="text-xs leading-5 text-secondary">{policy.note}</p>}
    </div>
  );
}

/** Ticks every second. */
function useNow(): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);
  return now;
}

function formatCountdown(ms: number): string {
  const total = Math.floor(ms / 1000);
  const minutes = Math.floor(total / 60);
  const seconds = total % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

/** Drawn locally: the payment URL is never sent to a QR service. */
function PaymentQr({ value }: { value: string }) {
  const { size, path } = useMemo(() => {
    const qr = qrcode(0, "M");
    qr.addData(value);
    qr.make();
    const count = qr.getModuleCount();
    let d = "";
    for (let row = 0; row < count; row += 1) {
      for (let col = 0; col < count; col += 1) {
        if (qr.isDark(row, col)) d += `M${col},${row}h1v1h-1z`;
      }
    }
    return { size: count, path: d };
  }, [value]);

  return (
    <svg
      viewBox={`-2 -2 ${size + 4} ${size + 4}`}
      role="img"
      aria-label="كود QR لصفحة الدفع"
      className="size-40"
      shapeRendering="crispEdges"
    >
      <rect x={-2} y={-2} width={size + 4} height={size + 4} fill="#fff" />
      <path d={path} fill="#1f1b16" />
    </svg>
  );
}

function transferLabel(key: string): string {
  const labels: Record<string, string> = {
    handle: "عنوان الدفع",
    wallet_number: "رقم المحفظة",
    bank_name: "البنك",
    account_name: "اسم الحساب",
    account_number: "رقم الحساب",
    iban: "IBAN",
  };
  return labels[key] ?? key;
}

function AddressBlock({ order }: { order: OrderDetail }) {
  const { address, pickup_location: location } = order.shipping;

  if (address) {
    const line = [address.governorate, address.city, address.details, address.landmark]
      .filter(Boolean)
      .join(" — ");
    return (
      <div>
        <p className="text-[13px] font-bold text-textprimary">
          {address.recipient_name} ·{" "}
          <span dir="ltr" className="inline-block">
            {toArabicDigits(address.recipient_phone.replace(/^(\d{3})(\d{4})(\d{4})$/, "$1 $2 $3"))}
          </span>
        </p>
        <p className="mt-1 text-[12.5px] leading-[1.7] text-secondary">{line}</p>
      </div>
    );
  }

  if (location) {
    return (
      <div>
        <p className="text-sm font-bold text-textprimary">{location.name}</p>
        {location.address && <p className="mt-2 text-xs leading-5 text-secondary">{location.address}</p>}
        {location.hours && <p className="mt-1 text-xs text-secondary">{location.hours}</p>}
      </div>
    );
  }

  return <p className="text-sm text-secondary">{order.shipping.method_name}</p>;
}

// ── Building blocks ──────────────────────────────────────────────────
function Card({ title, id, children }: { title: string; id?: string; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-28 rounded-[20px] border border-border bg-white px-4 py-5 sm:px-[22px]">
      <h2 className="mb-4 text-base font-bold text-textprimary">{title}</h2>
      {children}
    </section>
  );
}

function InfoCell({ label, divided, children }: { label: string; divided?: boolean; children: ReactNode }) {
  return (
    <div
      className={`flex items-center justify-between gap-3 py-3 sm:flex-col sm:justify-center sm:gap-[3px] sm:px-[26px] sm:py-0 sm:text-center ${
        divided ? "border-t border-border sm:border-t-0 sm:border-s" : ""
      }`}
    >
      <dt className="text-[13px] leading-[1.45] text-secondary sm:order-last sm:text-[11px]">{label}</dt>
      <dd className="text-[13.5px] font-bold leading-[1.45] text-textprimary sm:text-sm">{children}</dd>
    </div>
  );
}

function Price({ value, large }: { value: number; large?: boolean }) {
  return (
    <p className="shrink-0 whitespace-nowrap text-textprimary">
      <span className={large ? "text-2xl font-black" : "text-[15px] font-bold"}>{ar(value)}</span>
      <span className={`ms-1.5 font-medium text-secondary ${large ? "text-xs" : "text-[10.5px]"}`}>ج.م</span>
    </p>
  );
}

function StatusIcon({ tone }: { tone: Tone }) {
  const palette: Record<Tone, { ring: string; core: string; icon: ReactNode }> = {
    success: {
      ring: "bg-success/10",
      core: "bg-success/15 text-success",
      icon: <CircleCheck className="size-10" strokeWidth={1.5} aria-hidden="true" />,
    },
    pending: {
      ring: "bg-primary/10",
      core: "bg-primary/15 text-primary",
      icon: <Clock className="size-10" strokeWidth={1.5} aria-hidden="true" />,
    },
    danger: {
      ring: "bg-red-500/10",
      core: "bg-red-500/15 text-red-600",
      icon: <CircleAlert className="size-10" strokeWidth={1.5} aria-hidden="true" />,
    },
    muted: {
      ring: "bg-secondary/10",
      core: "bg-secondary/15 text-secondary",
      icon: <Ban className="size-10" strokeWidth={1.5} aria-hidden="true" />,
    },
  };
  const { ring, core, icon } = palette[tone];
  return (
    <div className={`flex size-28 items-center justify-center rounded-full ${ring}`}>
      <div className={`flex size-20 items-center justify-center rounded-full ${core}`}>{icon}</div>
    </div>
  );
}

/** Digit by digit, so phone numbers keep their leading zero. */
function toArabicDigits(value: string): string {
  return value.replace(/\d/g, (digit) => "٠١٢٣٤٥٦٧٨٩"[Number(digit)]);
}

function formatDateTime(iso: string): string | null {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat("ar-EG", {
    day: "numeric",
    month: "long",
    hour: "numeric",
    minute: "2-digit",
    timeZone: "Africa/Cairo",
  }).format(date);
}

// ── Load states ──────────────────────────────────────────────────────
function LoadingView() {
  return (
    <div dir="rtl" aria-busy="true">
      <section className="bg-bg px-4 py-12 sm:py-14">
        <div className="mx-auto flex max-w-[760px] flex-col items-center">
          <div className="size-28 animate-pulse rounded-full bg-border/60" />
          <div className="mt-6 h-9 w-56 animate-pulse rounded-xl bg-border/60" />
          <div className="mt-3 h-4 w-72 max-w-full animate-pulse rounded bg-border/60" />
          <div className="mt-7 h-[66px] w-full max-w-[470px] animate-pulse rounded-2xl bg-white" />
        </div>
      </section>
      <section className="px-4 py-10">
        <div className="mx-auto max-w-[760px] space-y-4">
          <div className="h-72 animate-pulse rounded-[20px] bg-bg" />
          <div className="h-28 animate-pulse rounded-[20px] bg-bg" />
          <p className="flex items-center justify-center gap-2 text-sm text-secondary">
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            جاري تحميل الطلب...
          </p>
        </div>
      </section>
    </div>
  );
}

function StateView({ icon, title, text, children }: { icon: ReactNode; title: string; text: string; children: ReactNode }) {
  return (
    <section dir="rtl" className="bg-bg px-4 py-16 sm:py-20">
      <div className="mx-auto flex max-w-[520px] flex-col items-center text-center">
        <div className="flex size-20 items-center justify-center rounded-full bg-white text-secondary">{icon}</div>
        <h1 className="mt-5 text-2xl font-bold text-textprimary">{title}</h1>
        <p className="mt-3 text-sm leading-6 text-secondary">{text}</p>
        <div className="mt-6 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">{children}</div>
      </div>
    </section>
  );
}

function NotFoundView() {
  return (
    <StateView
      icon={<SearchX className="size-8" aria-hidden="true" />}
      title="مش لاقيين الطلب ده"
      text="اتأكد من رقم الطلب. لو طلبت من جهاز تاني، تقدر تتابعه برقم الطلب وآخر ٤ أرقام من الموبايل."
    >
      <Link
        href="/track"
        className="flex h-12 items-center justify-center rounded-2xl bg-primary px-8 font-bold text-white hover:opacity-90"
      >
        تتبع الطلب
      </Link>
      <Link
        href="/products"
        className="flex h-12 items-center justify-center rounded-2xl bg-white px-8 font-bold text-textprimary hover:bg-border"
      >
        تسوّق تاني
      </Link>
    </StateView>
  );
}

function ErrorView({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <StateView icon={<CircleAlert className="size-8" aria-hidden="true" />} title="تعذر تحميل الطلب" text={message}>
      <button
        type="button"
        onClick={onRetry}
        className="flex h-12 items-center justify-center gap-2 rounded-2xl bg-primary px-8 font-bold text-white hover:opacity-90"
      >
        <RefreshCw className="size-4" aria-hidden="true" />
        جرّب تاني
      </button>
    </StateView>
  );
}
