"use client";

import Image from "next/image";
import Link from "next/link";
import {
  useEffect,
  useMemo,
  useState,
  type FormEvent,
  type InputHTMLAttributes,
  type ReactNode,
} from "react";
import {
  Check,
  ChevronDown,
  CircleAlert,
  CircleCheck,
  Loader2,
  LockKeyhole,
  Pencil,
  ShieldCheck,
  Truck,
} from "lucide-react";
import { useCartStore } from "@/config/zustand/store";
import { refreshCartState } from "@/hooks/cartState";
import type {
  CheckoutQuote,
  Governorate,
  PaymentMethod,
  ShippingMethod,
  ShippingPackaging,
} from "@/interfaces/services/checkout";
import type { PickupNotice } from "@/interfaces/services/webApi";
import {
  createCheckoutQuote,
  getPaymentMethods,
  getShippingLocations,
  getShippingMethods,
} from "@/services/checkout";
import { covertToArabicNumber } from "@/utils/formatters";
import { formatLockCountdown } from "@/utils/cartPriceLock";
import useHydrated from "@/hooks/useHydrated";
import { StorefrontApiError } from "@/config/storefrontApiClient";
import { buildPlaceOrderRequest } from "@/services/orders";
import { useOrderPlacement } from "@/hooks/useOrderPlacement";

type CheckoutForm = {
  name: string;
  phone: string;
  email: string;
  governorateCode: string;
  cityCode: string;
  address: string;
  landmark: string;
};

type FormField = keyof CheckoutForm;
type Step = 1 | 2 | 3;

const initialForm: CheckoutForm = {
  name: "",
  phone: "",
  email: "",
  governorateCode: "",
  cityCode: "",
  address: "",
  landmark: "",
};

function money(value: number) {
  return `${covertToArabicNumber(value)} ج.م`;
}

const noticeDateFormat = new Intl.DateTimeFormat("ar-EG", {
  day: "numeric",
  month: "long",
  timeZone: "UTC",
});

/** `from` / `until` are YYYY-MM-DD (GET /store pickup_notices). */
function noticeDate(value: string | null): string | null {
  if (!value) return null;
  const date = new Date(`${value}T00:00:00Z`);
  return Number.isNaN(date.getTime()) ? null : noticeDateFormat.format(date);
}

/** Pickup codes are unique per store only, so match the store too when the method names it. */
function noticeMatches(
  notice: PickupNotice & { store_id: number },
  method: ShippingMethod,
): boolean {
  if (notice.code !== method.code) return false;
  return !method.store || method.store.id === notice.store_id;
}

function pickupNoticeText(notice: PickupNotice): string {
  const from = noticeDate(notice.from);
  const until = noticeDate(notice.until);
  const period =
    from && until
      ? `من ${from} لحد ${until}`
      : from
        ? `من ${from}`
        : until
          ? `لحد ${until}`
          : "";
  return [notice.message, period].filter(Boolean).join(" · ");
}

function isValidEgyptianMobile(value: string) {
  return /^(?:01[0125]\d{8}|\+201[0125]\d{8}|201[0125]\d{8}|00201[0125]\d{8})$/.test(
    value.replace(/[\s-]/g, ""),
  );
}

function fieldError(
  field: FormField,
  form: CheckoutForm,
  cityRequired = false,
): string | null {
  const value = form[field].trim();
  if (field === "name" && value.length < 3) {
    return "يرجى إدخال الاسم بالكامل (٣ أحرف على الأقل).";
  }
  if (field === "phone" && !isValidEgyptianMobile(value)) {
    return "أدخلي رقم موبايل مصري صحيحاً من ١١ رقماً.";
  }
  if (
    field === "email" &&
    value.length > 0 &&
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
  ) {
    return "يرجى إدخال بريد إلكتروني صحيح.";
  }
  if (field === "governorateCode" && !value) {
    return "اختاري المحافظة.";
  }
  if (field === "cityCode" && cityRequired && !value) {
    return "اختاري المدينة / الحي.";
  }
  if (field === "address" && value.length < 10) {
    return "اكتبي عنواناً تفصيلياً (١٠ أحرف على الأقل).";
  }
  return null;
}

function responseMessage(error: unknown) {
  if (error instanceof StorefrontApiError) {
    if (error.code === "cart_empty") return "سلة التسوق فارغة.";
    if (error.code === "cart_not_found") return "تعذر العثور على سلة التسوق.";
    if (error.code === "shipping_not_available") {
      return "طريقة الشحن غير متاحة للمحافظة المختارة.";
    }
    if (error.code === "price_lock_expired") {
      return "انتهت مهلة تثبيت السعر. جاري تحديث السلة والأسعار.";
    }
    if (error.code === "credit_unavailable") {
      return "الرصيد غير متاح حالياً.";
    }
    return error.message;
  }
  return error instanceof Error
    ? error.message
    : "تعذر الاتصال بالخادم. تحققي من اتصال الإنترنت وحاولي مرة أخرى.";
}

/** The method's own fee / discount as the server lists it; the quote applies them. */
function paymentAdjustmentText(method: PaymentMethod): string {
  const parts: string[] = [];
  if ((method.fee ?? 0) > 0) parts.push(`مصاريف +${money(method.fee ?? 0)}`);
  if (method.discount && method.discount.amount > 0) {
    parts.push(`${method.discount.label || "خصم"} −${money(method.discount.amount)}`);
  }
  return parts.join(" · ");
}

/** Why a payment method can't be chosen right now, or null when it can. */
function paymentBlockReason(
  method: PaymentMethod,
  shipping: ShippingMethod | undefined,
  quote: CheckoutQuote | null,
): string | null {
  if (!method.available) return method.unavailable_reason || "غير متاح حالياً";
  if (shipping && !method.allowed_shipping_types.includes(shipping.type)) {
    return "غير متوافق مع طريقة الشحن المختارة";
  }
  if (method.code === "gateway") {
    if (!quote) return null;
    if (quote.amount_due <= 0) return "لا يوجد مبلغ مستحق للدفع أونلاين";
    if (quote.amount_due < (method.min_amount ?? 0)) {
      return `أقل مبلغ للدفع بفلاش ${covertToArabicNumber(method.min_amount ?? 0)} جنيه`;
    }
  }
  return null;
}

const fieldClass =
  "h-12 w-full rounded-xl border border-transparent bg-bg px-4 text-sm font-bold text-textprimary outline-none transition placeholder:font-normal placeholder:text-secondary focus:border-primary focus:bg-white disabled:cursor-not-allowed disabled:opacity-60";

const primaryButton =
  "inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-primary px-7 text-sm font-bold text-white transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-60";

export default function Checkout({
  guestCheckoutEnabled,
  pickupNotices = [],
}: {
  guestCheckoutEnabled: boolean;
  /** Paused (or soon paused) pickup branches, from GET /store `stores[]`. */
  pickupNotices?: (PickupNotice & { store_id: number })[];
}) {
  const isMounted = useHydrated();
  const cart = useCartStore((state) => state.cart);
  const cartStatus = useCartStore((state) => state.cartStatus);
  const cartError = useCartStore((state) => state.cartError);
  const lockSecondsRemaining = useCartStore(
    (state) => state.lockSecondsRemaining,
  );
  const [step, setStep] = useState<Step>(1);
  const [stepError, setStepError] = useState<string | null>(null);
  const [form, setForm] = useState(initialForm);
  const [touched, setTouched] = useState<Partial<Record<FormField, boolean>>>(
    {},
  );
  const [governorates, setGovernorates] = useState<Governorate[]>([]);
  const [shippingMethods, setShippingMethods] = useState<ShippingMethod[]>([]);
  const [packaging, setPackaging] = useState<ShippingPackaging | null>(null);
  const [shippingStoreIds, setShippingStoreIds] = useState<number[]>([]);
  const [methodsForGovernorate, setMethodsForGovernorate] = useState<
    string | null
  >(null);
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
  const [selectedShippingCode, setSelectedShippingCode] = useState("");
  const [selectedPaymentCode, setSelectedPaymentCode] = useState("");
  const [selectedChannelCode, setSelectedChannelCode] = useState("");
  const [quoteResult, setQuoteResult] = useState<{
    key: string;
    quote?: CheckoutQuote;
    error?: string;
  } | null>(null);
  const [quoteRetry, setQuoteRetry] = useState(0);
  const [loadingReferences, setLoadingReferences] = useState(true);
  const [referenceError, setReferenceError] = useState<string | null>(null);
  const [referenceRetry, setReferenceRetry] = useState(0);
  const [shippingMethodsError, setShippingMethodsError] = useState<
    string | null
  >(null);
  const [shippingMethodsRetry, setShippingMethodsRetry] = useState(0);
  const [termsAccepted, setTermsAccepted] = useState(false);

  const selectedGovernorate = useMemo(
    () => governorates.find((item) => item.code === form.governorateCode),
    [form.governorateCode, governorates],
  );
  const selectedCity = selectedGovernorate?.cities.find(
    (city) => city.code === form.cityCode,
  );
  const cityRequired = Boolean(selectedGovernorate?.cities.length);
  const shippingMethodsReady =
    methodsForGovernorate === form.governorateCode;
  const visibleShippingMethods = shippingMethodsReady ? shippingMethods : [];
  const selectedShipping = visibleShippingMethods.find(
    (item) => item.code === selectedShippingCode,
  );
  // Notices of the cart's stores (all of them when the list names no store).
  const cartPickupNotices = pickupNotices.filter(
    (notice) =>
      shippingStoreIds.length === 0 ||
      shippingStoreIds.includes(notice.store_id),
  );
  // A branch paused now is missing from /shipping/methods: its notice stands alone.
  const unlistedPickupNotices = cartPickupNotices.filter(
    (notice) =>
      !visibleShippingMethods.some(
        (method) => method.type === "pickup" && noticeMatches(notice, method),
      ),
  );
  const lockExpired = Boolean(cart?.lock) && lockSecondsRemaining === 0;
  const cartContentsKey =
    cart?.lines.map((line) => `${line.id}:${line.qty}:${line.line_total}`).join(",") ??
    "";
  // Flash is shown only when the backend reports it as available.
  const displayedPayments = paymentMethods.filter(
    (method) => method.code !== "gateway" || method.available,
  );
  // The method the quote is priced for (its fee / discount are in the total).
  // Checks that don't need a quote come first, so there is no cycle.
  const paymentCandidates = displayedPayments.filter(
    (method) =>
      method.available &&
      (!selectedShipping ||
        method.allowed_shipping_types.includes(selectedShipping.type)),
  );
  const quotePayment =
    paymentCandidates.find((method) => method.code === selectedPaymentCode) ??
    paymentCandidates.find((method) => method.code !== "gateway") ??
    paymentCandidates[0];
  const quotePaymentCode = quotePayment?.code;
  const quoteKey =
    selectedShipping?.available &&
    !lockExpired &&
    !loadingReferences &&
    (selectedShipping.type !== "door" || form.governorateCode)
      ? [
          selectedShipping.code,
          form.governorateCode,
          quotePaymentCode ?? "",
          cartContentsKey,
          quoteRetry,
        ].join("|")
      : null;
  const currentQuoteResult =
    quoteKey && quoteResult?.key === quoteKey ? quoteResult : null;
  const quote = currentQuoteResult?.quote ?? null;
  const quoteError = currentQuoteResult?.error ?? null;
  const quoteLoading = Boolean(quoteKey) && currentQuoteResult === null;

  // Only the quoted method can be ordered, so expected_total = this quote.total.
  const selectedPaymentBlock = quotePayment
    ? paymentBlockReason(quotePayment, selectedShipping, quote)
    : null;
  const selectedPayment = selectedPaymentBlock === null ? quotePayment : undefined;
  const selectedChannel =
    selectedPayment?.channels?.find(
      (channel) => channel.code === selectedChannelCode,
    ) ?? selectedPayment?.channels?.[0];
  // Null until every field POST /orders requires is known (incl. the quote).
  const orderRequest = buildPlaceOrderRequest({
    form,
    shipping: selectedShipping,
    payment: selectedPayment,
    transferChannel: selectedChannel?.code,
    quote,
    termsAccepted,
  });
  const placement = useOrderPlacement({
    onQuoteStale: () => setQuoteRetry((retry) => retry + 1),
    onPaymentMethodsStale: () => {
      setLoadingReferences(true);
      setReferenceRetry((retry) => retry + 1);
    },
  });

  useEffect(() => {
    let active = true;
    Promise.all([getShippingLocations(), getPaymentMethods()])
      .then(([locations, payments]) => {
        if (!active) return;
        setGovernorates(locations.governorates);
        setPaymentMethods(payments.payment_methods);
      })
      .catch((error: unknown) => {
        if (active) setReferenceError(responseMessage(error));
      })
      .finally(() => {
        if (active) setLoadingReferences(false);
      });

    return () => {
      active = false;
    };
  }, [referenceRetry]);

  useEffect(() => {
    if (!isMounted || cartStatus !== "loading" || cart) return;
    void refreshCartState();
  }, [cart, cartStatus, isMounted]);

  useEffect(() => {
    let active = true;
    if (!cart || cart.lines.length === 0 || cartStatus !== "ready") {
      return;
    }

    getShippingMethods(form.governorateCode || undefined)
      .then((response) => {
        if (!active) return;
        const methods = response.shipping_methods;
        setShippingMethods(methods);
        setPackaging(response.packaging);
        setShippingStoreIds(response.store_ids);
        setMethodsForGovernorate(form.governorateCode);
        setShippingMethodsError(null);
        setSelectedShippingCode((current) => {
          if (methods.some((m) => m.code === current && m.available)) {
            return current;
          }
          const preferred = methods.find(
            (method) =>
              method.available &&
              (form.governorateCode
                ? method.type === "door"
                : method.type === "pickup"),
          );
          return (preferred ?? methods.find((m) => m.available))?.code ?? "";
        });
      })
      .catch((error: unknown) => {
        if (!active) return;
        setShippingMethods([]);
        setPackaging(null);
        setMethodsForGovernorate(form.governorateCode);
        setShippingMethodsError(responseMessage(error));
      });

    return () => {
      active = false;
    };
  }, [cart, cartStatus, form.governorateCode, shippingMethodsRetry]);

  useEffect(() => {
    if (!quoteKey || !selectedShipping) return;
    let active = true;
    createCheckoutQuote({
      shipping: {
        method_code: selectedShipping.code,
        ...(selectedShipping.type === "door"
          ? { governorate_code: form.governorateCode }
          : {}),
      },
      ...(quotePaymentCode ? { payment: { method: quotePaymentCode } } : {}),
    })
      .then((response) => {
        if (active) setQuoteResult({ key: quoteKey, quote: response.quote });
      })
      .catch((error: unknown) => {
        if (active) setQuoteResult({ key: quoteKey, error: responseMessage(error) });
      });

    return () => {
      active = false;
    };
  }, [form.governorateCode, quoteKey, quotePaymentCode, selectedShipping]);

  const setField = (field: FormField, value: string) => {
    if (field === "governorateCode") {
      setSelectedShippingCode("");
      setForm((current) => ({
        ...current,
        governorateCode: value,
        cityCode: "",
      }));
      setTouched((current) => ({ ...current, governorateCode: true }));
      return;
    }
    setForm((current) => ({ ...current, [field]: value }));
  };

  const shownFieldError = (field: FormField) =>
    touched[field] ? fieldError(field, form, cityRequired) : null;
  const isFieldValid = (field: FormField) =>
    Boolean(touched[field] && form[field].trim()) &&
    !fieldError(field, form, cityRequired);
  const markTouched = (field: FormField) =>
    setTouched((current) => ({ ...current, [field]: true }));

  const productCount = cart?.lines.reduce((sum, line) => sum + line.qty, 0) ?? 0;
  const canShowCheckout = isMounted && cartStatus === "ready" && cart;

  if (!isMounted || cartStatus === "loading" || !cart && cartStatus !== "error") {
    return (
      <main className="w-full flex-1 bg-bg">
        <div className="mx-auto w-full max-w-[1280px] px-4 py-10 sm:px-8 lg:px-10">
          <div className="h-8 w-40 animate-pulse rounded bg-border" />
          <div className="mt-8 grid gap-5 lg:grid-cols-[minmax(0,1fr)_360px]">
            <div className="h-[520px] animate-pulse rounded-3xl bg-white" />
            <div className="h-[390px] animate-pulse rounded-3xl bg-white" />
          </div>
        </div>
      </main>
    );
  }

  if (cartStatus === "error" && !cart) {
    return (
      <main className="mx-auto flex min-h-[440px] w-full max-w-[1280px] flex-col items-center justify-center gap-4 px-4 text-center">
        <p role="alert" className="text-sm text-red-600">
          {cartError || "تعذر تحميل سلة التسوق."}
        </p>
        <button
          type="button"
          onClick={() => void refreshCartState()}
          className="rounded-xl bg-primary px-5 py-3 text-sm font-bold text-white">
          إعادة المحاولة
        </button>
      </main>
    );
  }

  if (!canShowCheckout || !cart || cart.lines.length === 0) {
    return (
      <main className="mx-auto flex min-h-[440px] w-full max-w-[1280px] flex-col items-center justify-center gap-4 px-4 text-center">
        <h1 className="text-2xl font-black text-textprimary">سلة التسوق فارغة</h1>
        <p className="text-sm text-secondary">
          أضيفي المنتجات إلى سلتك أولاً للمتابعة.
        </p>
        <Link
          href="/products"
          className="rounded-xl bg-primary px-6 py-3 text-sm font-bold text-white">
          تسوق الآن
        </Link>
      </main>
    );
  }

  if (!guestCheckoutEnabled) {
    return (
      <main className="mx-auto flex min-h-[440px] w-full max-w-[1280px] flex-col items-center justify-center gap-4 px-4 text-center">
        <h1 className="text-2xl font-black text-textprimary">
          إتمام الطلب يتطلب تسجيل الدخول
        </h1>
        <p className="max-w-lg text-sm text-secondary">
          المتجر لا يتيح إتمام الطلب كضيف حالياً. تسجيل الدخول غير متاح في هذه
          المرحلة.
        </p>
        <Link
          href="/cart"
          className="rounded-xl bg-bg px-6 py-3 text-sm font-bold text-textprimary">
          العودة إلى السلة
        </Link>
      </main>
    );
  }

  const goTo = (next: Step) => {
    setStepError(null);
    setStep(next);
  };

  const submitCustomer = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const fields: FormField[] = [
      "name",
      "phone",
      "email",
      "governorateCode",
      ...(cityRequired ? (["cityCode"] as FormField[]) : []),
      "address",
    ];
    setTouched((current) => ({
      ...current,
      ...Object.fromEntries(fields.map((field) => [field, true])),
    }));
    if (fields.some((field) => fieldError(field, form, cityRequired))) {
      setStepError("أكملي البيانات المطلوبة المحددة باللون الأحمر للمتابعة.");
      return;
    }
    goTo(2);
  };

  const submitShipping = () => {
    if (!selectedShipping?.available) {
      setStepError("اختاري طريقة شحن متاحة للمتابعة.");
      return;
    }
    goTo(3);
  };

  const subtotal = quote
    ? quote.gold_subtotal + quote.making_subtotal + quote.stones_subtotal
    : cart.totals.gold_subtotal +
      cart.totals.making_subtotal +
      cart.totals.stones_subtotal;
  const discount = quote?.discount_total ?? cart.totals.discount_total;
  const total = quote?.total ?? cart.totals.total;
  const lockText = lockExpired
    ? "انتهت مهلة تثبيت السعر، جاري تحديث الأسعار"
    : lockSecondsRemaining === null
      ? "تعذر قراءة مهلة تثبيت السعر"
      : `سعر الذهب مثبت لمدة ${formatLockCountdown(lockSecondsRemaining)}`;

  const customerSummary = (
    <div className="space-y-1.5 text-sm text-secondary">
      <p className="font-bold text-textprimary">{form.name}</p>
      <p dir="ltr" className="text-end">
        {form.phone}
      </p>
      {form.email && (
        <p dir="ltr" className="text-end">
          {form.email}
        </p>
      )}
      <p className="leading-6">
        {form.address}
        {form.landmark ? ` — ${form.landmark}` : ""}
        {selectedCity ? ` — ${selectedCity.name}` : ""}
        {selectedGovernorate ? `، ${selectedGovernorate.name}` : ""}
      </p>
    </div>
  );

  const shippingSummary = selectedShipping ? (
    <div className="space-y-1.5 text-sm text-secondary">
      <p className="font-bold text-textprimary">{selectedShipping.name}</p>
      <p>
        {selectedShipping.eta_text}
        {quote
          ? ` · ${quote.shipping_fee === 0 ? "مجاناً" : money(quote.shipping_fee)}`
          : ""}
      </p>
      {selectedShipping.type === "pickup" && selectedShipping.pickup_location && (
        <p className="leading-6">{selectedShipping.pickup_location.address}</p>
      )}
    </div>
  ) : null;

  return (
    <main className="w-full flex-1 bg-bg">
      <div className="mx-auto w-full max-w-[1280px] px-4 pb-28 pt-6 sm:px-8 lg:px-10 lg:pb-16 lg:pt-8">
        <Link
          href="/cart"
          className="inline-flex h-10 items-center gap-2 rounded-xl border border-border bg-white px-4 text-xs font-bold text-textprimary">
          <Image alt="" aria-hidden="true" src="/icons/bag.svg" width={16} height={16} />
          العودة إلى الحقيبة
        </Link>
        <h1 className="mt-5 text-[28px] font-black text-textprimary sm:text-[32px]">
          الدفع
        </h1>

        {cart.lock && (
          <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl border border-[#DCA60D59] bg-[#DCA60D1A] px-4 py-3 lg:hidden">
            <div className="flex min-w-0 items-center gap-2">
              <Image alt="" aria-hidden="true" src="/icons/timer.svg" width={19} height={19} />
              <p className="text-xs font-bold text-textprimary">
                {lockExpired ? "انتهت مهلة تثبيت السعر" : "سعر الذهب مثبت لطلبك"}
              </p>
            </div>
            <p className="shrink-0 text-sm font-bold text-theme" aria-live="polite">
              {lockSecondsRemaining === null
                ? "—"
                : formatLockCountdown(lockSecondsRemaining)}
            </p>
          </div>
        )}

        <div className="mt-6 grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div className="flex min-w-0 flex-col gap-4">
            {(referenceError || cartError) && (
              <div className="rounded-2xl bg-[#FBE9E8] px-4 py-3 text-sm text-[#B3261E]" role="alert">
                <p>{referenceError || cartError}</p>
                {referenceError && (
                  <button
                    type="button"
                    onClick={() => {
                      setLoadingReferences(true);
                      setReferenceError(null);
                      setReferenceRetry((retry) => retry + 1);
                    }}
                    className="mt-2 font-bold underline">
                    إعادة تحميل بيانات الشحن والدفع
                  </button>
                )}
              </div>
            )}

            {/* Step 1 — customer and address */}
            <StepCard
              number={1}
              title="العميل"
              current={step}
              summary={customerSummary}
              onEdit={() => goTo(1)}>
              <form noValidate onSubmit={submitCustomer} className="flex flex-col gap-4">
                {step === 1 && stepError && <StepAlert message={stepError} />}
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field
                    id="checkout-name"
                    label="الاسم بالكامل"
                    required
                    value={form.name}
                    error={shownFieldError("name")}
                    valid={isFieldValid("name")}
                    onChange={(value) => setField("name", value)}
                    onBlur={() => markTouched("name")}
                    autoComplete="name"
                    placeholder="مثال: أحمد حامد السيد"
                  />
                  <Field
                    id="checkout-phone"
                    label="رقم الموبايل"
                    required
                    value={form.phone}
                    error={shownFieldError("phone")}
                    valid={isFieldValid("phone")}
                    onChange={(value) => setField("phone", value)}
                    onBlur={() => markTouched("phone")}
                    autoComplete="tel"
                    inputMode="tel"
                    dir="ltr"
                    placeholder="01012345678"
                    hint="المندوب هيكلمك عليه قبل التوصيل"
                  />
                </div>
                <Field
                  id="checkout-email"
                  label="البريد الإلكتروني (اختياري)"
                  value={form.email}
                  error={shownFieldError("email")}
                  valid={isFieldValid("email")}
                  onChange={(value) => setField("email", value)}
                  onBlur={() => markTouched("email")}
                  autoComplete="email"
                  inputMode="email"
                  dir="ltr"
                  placeholder="name@example.com"
                  hint="اختياري، بيتحفظ مع بيانات طلبك بس"
                />

                <div className="border-t border-border pt-4">
                  <h3 className="mb-4 text-sm font-black text-textprimary">
                    عنوان الشحن
                  </h3>
                  {loadingReferences ? (
                    <LoadingBox text="جاري تحميل المحافظات والمدن..." />
                  ) : (
                    <div className="flex flex-col gap-4">
                      <div className="grid gap-4 sm:grid-cols-2">
                        <SelectField
                          id="checkout-governorate"
                          label="المحافظة"
                          required
                          value={form.governorateCode}
                          error={shownFieldError("governorateCode")}
                          valid={isFieldValid("governorateCode")}
                          onChange={(value) => setField("governorateCode", value)}
                          onBlur={() => markTouched("governorateCode")}
                          options={governorates.map((item) => ({
                            value: item.code,
                            label: `${item.name}${item.served ? "" : " — الاستلام من المعرض فقط"}`,
                          }))}
                        />
                        <SelectField
                          id="checkout-city"
                          label="المدينة / الحي"
                          required={cityRequired}
                          value={form.cityCode}
                          error={cityRequired ? shownFieldError("cityCode") : null}
                          valid={cityRequired && isFieldValid("cityCode")}
                          onChange={(value) => setField("cityCode", value)}
                          onBlur={() => markTouched("cityCode")}
                          disabled={!cityRequired}
                          options={(selectedGovernorate?.cities ?? []).map((city) => ({
                            value: city.code,
                            label: city.name,
                          }))}
                        />
                      </div>
                      <Field
                        id="checkout-address"
                        label="العنوان بالتفصيل"
                        required
                        value={form.address}
                        error={shownFieldError("address")}
                        valid={isFieldValid("address")}
                        onChange={(value) => setField("address", value)}
                        onBlur={() => markTouched("address")}
                        autoComplete="street-address"
                        placeholder="اسم الشارع ورقم العمارة"
                      />
                      <Field
                        id="checkout-landmark"
                        label="شقة / دور / علامة مميزة (اختياري)"
                        value={form.landmark}
                        onChange={(value) => setField("landmark", value)}
                        placeholder="مثال: الدور ٣ — شقة ٧"
                      />
                    </div>
                  )}
                </div>
                <div>
                  <button
                    type="submit"
                    disabled={loadingReferences}
                    className={primaryButton}>
                    المتابعة للشحن
                  </button>
                </div>
              </form>
            </StepCard>

            {/* Step 2 — shipping */}
            <StepCard
              number={2}
              title="الشحن"
              current={step}
              summary={shippingSummary}
              onEdit={() => goTo(2)}>
              <div className="flex flex-col gap-4">
                {step === 2 && stepError && <StepAlert message={stepError} />}
                <h3 className="text-sm font-black text-textprimary">
                  طريقة الشحن
                </h3>
                {!shippingMethodsReady ? (
                  <LoadingBox text="جاري تحميل طرق الشحن المتاحة..." />
                ) : visibleShippingMethods.length === 0 ? (
                  <EmptyBox
                    text={
                      shippingMethodsError ||
                      "لا توجد طرق شحن متاحة لهذا العنوان حالياً."
                    }
                    action={
                      shippingMethodsError ? (
                        <button
                          type="button"
                          onClick={() => {
                            setShippingMethodsError(null);
                            setShippingMethodsRetry((retry) => retry + 1);
                          }}
                          className="text-xs font-bold text-theme underline">
                          إعادة المحاولة
                        </button>
                      ) : null
                    }
                  />
                ) : (
                  <div role="radiogroup" aria-label="طريقة الشحن" className="flex flex-col gap-3">
                    {visibleShippingMethods.map((method) => {
                      const selected = selectedShippingCode === method.code;
                      const notice =
                        method.type === "pickup"
                          ? cartPickupNotices.find((item) => noticeMatches(item, method))
                          : undefined;
                      return (
                        <OptionCard
                          key={method.code}
                          selected={selected}
                          disabled={!method.available}
                          title={method.name}
                          description={
                            method.available
                              ? `${method.eta_text}${method.insurance_text ? ` · ${method.insurance_text}` : ""}`
                              : method.unavailable_reason || "غير متاحة حالياً"
                          }
                          note={notice ? pickupNoticeText(notice) : undefined}
                          side={
                            !method.available ? (
                              <span className="text-xs font-bold text-secondary">غير متاح</span>
                            ) : selected && quote ? (
                              <span className="text-sm font-bold text-success">
                                {quote.shipping_fee === 0 ? "مجاناً" : money(quote.shipping_fee)}
                              </span>
                            ) : selected && quoteLoading ? (
                              <Loader2 aria-label="جاري التسعير" size={16} className="animate-spin text-secondary" />
                            ) : (
                              <span className="text-[11px] text-secondary">يُحدّد بعد التسعير</span>
                            )
                          }
                          onSelect={() => {
                            setStepError(null);
                            setSelectedShippingCode(method.code);
                          }}
                        />
                      );
                    })}
                  </div>
                )}
                {selectedShipping?.type === "pickup" &&
                  selectedShipping.pickup_location && (
                    <p className="rounded-xl bg-bg px-4 py-3 text-xs leading-6 text-secondary">
                      <span className="font-bold text-textprimary">
                        {selectedShipping.pickup_location.name}
                      </span>{" "}
                      — {selectedShipping.pickup_location.address}
                      {selectedShipping.pickup_location.hours
                        ? ` · ${selectedShipping.pickup_location.hours}`
                        : ""}
                    </p>
                  )}
                {shippingMethodsReady &&
                  unlistedPickupNotices.map((notice) => (
                    <p
                      key={`${notice.store_id}:${notice.code}`}
                      className="flex items-start gap-2 rounded-xl bg-primary/10 px-4 py-3 text-xs leading-6 text-theme"
                      role="status">
                      <CircleAlert aria-hidden="true" size={15} className="mt-1 shrink-0" />
                      <span>
                        <span className="font-bold">فرع {notice.name}:</span>{" "}
                        {pickupNoticeText(notice)}
                      </span>
                    </p>
                  ))}
                {shippingMethodsReady && packaging && (
                  <PackagingBlock packaging={packaging} />
                )}
                {selectedGovernorate && !selectedGovernorate.served && (
                  <p className="text-xs text-secondary" role="status">
                    التوصيل غير متاح لمحافظة {selectedGovernorate.name} حالياً،
                    ويمكنك الاستلام من المعرض.
                  </p>
                )}
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={submitShipping}
                    disabled={!shippingMethodsReady}
                    className={primaryButton}>
                    المتابعة للدفع
                  </button>
                  <button
                    type="button"
                    onClick={() => goTo(1)}
                    className="h-12 rounded-xl border border-border bg-white px-6 text-sm font-bold text-textprimary">
                    رجوع
                  </button>
                </div>
              </div>
            </StepCard>

            {/* Step 3 — payment */}
            <StepCard number={3} title="الدفع" current={step}>
              <div className="flex flex-col gap-4">
                {loadingReferences ? (
                  <LoadingBox text="جاري تحميل طرق الدفع..." />
                ) : displayedPayments.length === 0 ? (
                  <EmptyBox text="لا توجد طرق دفع متاحة حالياً." />
                ) : (
                  <div role="radiogroup" aria-label="طريقة الدفع" className="flex flex-col gap-3">
                    {displayedPayments.map((method) => {
                      const blockReason = paymentBlockReason(
                        method,
                        selectedShipping,
                        quote,
                      );
                      return (
                        <OptionCard
                          key={method.code}
                          selected={selectedPayment?.code === method.code}
                          disabled={blockReason !== null}
                          title={method.name}
                          description={
                            blockReason ??
                            [
                              method.description ||
                                (method.payment_window_hours
                                  ? `مهلة الدفع ${covertToArabicNumber(method.payment_window_hours)} ساعة من تأكيد الطلب`
                                  : ""),
                              paymentAdjustmentText(method),
                            ]
                              .filter(Boolean)
                              .join(" · ")
                          }
                          side={
                            method.brands?.length ? (
                              <BrandList brands={method.brands} />
                            ) : null
                          }
                          onSelect={() => {
                            setSelectedPaymentCode(method.code);
                            setSelectedChannelCode(method.channels?.[0]?.code ?? "");
                          }}
                        />
                      );
                    })}
                  </div>
                )}

                {!loadingReferences &&
                  displayedPayments.length > 0 &&
                  !selectedPayment && (
                    <StepAlert
                      message={
                        selectedPaymentBlock
                          ? `${selectedPaymentBlock}. اختاري طريقة دفع تانية للمتابعة.`
                          : "لا توجد طريقة دفع متوافقة مع طريقة الشحن المختارة. عدّلي طريقة الشحن للمتابعة."
                      }
                    />
                  )}

                {selectedPayment?.code === "transfer" &&
                  (selectedPayment.channels?.length ?? 0) > 0 && (
                    <div className="rounded-2xl bg-bg p-4">
                      <p className="mb-2 text-xs text-secondary">قناة التحويل</p>
                      <div className="flex flex-wrap gap-2">
                        {selectedPayment.channels?.map((channel) => (
                          <button
                            type="button"
                            key={channel.code}
                            aria-pressed={selectedChannel?.code === channel.code}
                            onClick={() => setSelectedChannelCode(channel.code)}
                            className={`rounded-full border px-4 py-2 text-xs font-bold ${
                              selectedChannel?.code === channel.code
                                ? "border-primary bg-white text-textprimary"
                                : "border-transparent bg-white/60 text-secondary"
                            }`}>
                            {channel.name}
                          </button>
                        ))}
                      </div>
                      {selectedChannel && <TransferDetails channel={selectedChannel} />}
                    </div>
                  )}

                {selectedPayment?.code === "gateway" && (
                  <p className="flex items-start gap-2 rounded-xl bg-bg px-4 py-3 text-xs leading-5 text-secondary">
                    <LockKeyhole aria-hidden="true" size={15} className="mt-0.5 shrink-0" />
                    بعد «إنشاء الطلب» هتتحول لصفحة الدفع الآمنة الخاصة بفلاش،
                    ومش هنطلب منك بيانات البطاقة هنا.
                    {selectedPayment.payment_window_minutes
                      ? ` عندك ${covertToArabicNumber(selectedPayment.payment_window_minutes)} دقيقة تدفع.`
                      : ""}
                  </p>
                )}

                <p className="flex items-center gap-1.5 text-xs text-secondary">
                  <ShieldCheck aria-hidden="true" size={15} />
                  كل المعاملات آمنة ومشفرة
                </p>

                <label className="flex cursor-pointer items-start gap-3 text-sm text-textprimary">
                  <input
                    type="checkbox"
                    checked={termsAccepted}
                    onChange={(event) => setTermsAccepted(event.target.checked)}
                    className="mt-1 size-4 accent-primary"
                  />
                  <span>
                    أوافق على{" "}
                    <Link href="/pages/terms" className="font-bold text-theme underline">
                      الشروط والأحكام
                    </Link>{" "}
                    وسياسة الاستبدال والاسترجاع.
                  </span>
                </label>

                {quoteError && (
                  <div className="rounded-xl bg-[#FBE9E8] p-3 text-xs text-[#B3261E]" role="alert">
                    <p>{quoteError}</p>
                    <button
                      type="button"
                      onClick={() => setQuoteRetry((retry) => retry + 1)}
                      className="mt-2 font-bold underline">
                      إعادة المحاولة
                    </button>
                  </div>
                )}

                {placement.failure && (
                  <StepAlert message={placement.failure.message} />
                )}

                {/* Disabled while ORDER_PLACEMENT_ENABLED is false (services/orders.ts). */}
                <button
                  type="button"
                  disabled={!placement.enabled || !orderRequest || placement.pending}
                  aria-disabled={!placement.enabled || !orderRequest || placement.pending}
                  onClick={() => {
                    if (orderRequest) void placement.confirm(orderRequest);
                  }}
                  className={`${primaryButton} w-full`}>
                  {placement.pending ? (
                    <>
                      <Loader2 aria-hidden="true" size={16} className="animate-spin" />
                      جاري إنشاء الطلب...
                    </>
                  ) : quoteLoading ? (
                    <>
                      <Loader2 aria-hidden="true" size={16} className="animate-spin" />
                      جاري احتساب الإجمالي...
                    </>
                  ) : (
                    <>
                      <LockKeyhole aria-hidden="true" size={16} />
                      إنشاء الطلب
                    </>
                  )}
                </button>
                {!placement.enabled && (
                  <p className="text-[11px] text-secondary">
                    إنشاء الطلب غير مفعّل حالياً. لم يتم إنشاء طلب أو تنفيذ دفع.
                  </p>
                )}
              </div>
            </StepCard>
          </div>

          <aside
            id="order-summary"
            aria-label="ملخص الطلب"
            className="h-fit scroll-mt-28 rounded-3xl border border-border bg-white p-5 sm:p-6 lg:sticky lg:top-28">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-black text-textprimary">ملخص الطلب</h2>
              <span className="text-xs text-secondary">
                {covertToArabicNumber(productCount)} قطع
              </span>
            </div>

            {cart.lock && (
              <div className="mb-4 flex items-center gap-2 rounded-xl bg-[#DCA60D1A] px-3 py-2.5">
                <Image alt="" aria-hidden="true" src="/icons/timer.svg" width={17} height={17} />
                <div>
                  <p className="text-xs font-bold text-textprimary" aria-live="polite">
                    {lockText}
                  </p>
                  <p className="mt-0.5 text-[10px] text-secondary">
                    تثبيت السعر لا يعني حجز القطعة
                  </p>
                </div>
              </div>
            )}

            {cart.issues.length > 0 && (
              <ul
                className="mb-3 space-y-2 rounded-xl bg-amber-50 px-3 py-2 text-xs text-amber-900"
                aria-label="تنبيهات السلة">
                {cart.issues.map((issue, index) => (
                  <li key={`${issue.line_id ?? "cart"}-${issue.code}-${index}`}>
                    {issue.message_ar}
                  </li>
                ))}
              </ul>
            )}

            <ul className="max-h-[300px] space-y-4 overflow-y-auto">
              {cart.lines.map((line) => (
                <li key={line.id} className="flex items-center gap-3">
                  <div className="relative size-16 shrink-0 overflow-hidden rounded-xl bg-bg">
                    {line.product.image ? (
                      <Image
                        src={line.product.image}
                        alt=""
                        fill
                        unoptimized
                        className="object-contain p-1"
                      />
                    ) : (
                      <span className="flex h-full items-center justify-center text-[10px] text-secondary">
                        صورة
                      </span>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-textprimary">
                      {line.product.name} — عيار {covertToArabicNumber(line.karat)}
                    </p>
                    <p className="mt-1 text-xs text-textprimary">{money(line.line_total)}</p>
                    <p className="mt-1 text-[11px] text-secondary">
                      الكمية: {covertToArabicNumber(line.qty)} ·{" "}
                      {covertToArabicNumber(line.gross_grams)} جم
                    </p>
                  </div>
                </li>
              ))}
            </ul>

            <dl className="mt-4 space-y-3 border-t border-border pt-4 text-sm">
              <SummaryRow label="الإجمالي الفرعي" value={money(subtotal)} />
              {quote && (quote.offer_discount !== undefined || quote.coupon_discount !== undefined) ? (
                <>
                  {(quote.offer_discount ?? 0) > 0 && (
                    <SummaryRow label="خصم العروض" value={`−${money(quote.offer_discount ?? 0)}`} tone="success" />
                  )}
                  {(quote.coupon_discount ?? 0) > 0 && (
                    <SummaryRow label="خصم الكوبون" value={`−${money(quote.coupon_discount ?? 0)}`} tone="success" />
                  )}
                </>
              ) : (
                discount > 0 && (
                  <SummaryRow label="لقد وفرت" value={`−${money(discount)}`} tone="success" />
                )
              )}
              <SummaryRow
                label="رسوم التوصيل"
                value={
                  quote
                    ? quote.shipping_fee === 0
                      ? "مجاناً"
                      : money(quote.shipping_fee)
                    : "—"
                }
                tone={quote?.shipping_fee === 0 ? "success" : undefined}
              />
              {quote && (quote.payment_fee ?? 0) > 0 && (
                <SummaryRow label="مصاريف طريقة الدفع" value={money(quote.payment_fee ?? 0)} />
              )}
              {quote && (quote.payment_discount ?? 0) > 0 && (
                <SummaryRow
                  label={selectedPayment?.discount?.label || "خصم طريقة الدفع"}
                  value={`−${money(quote.payment_discount ?? 0)}`}
                  tone="success"
                />
              )}
              {quote && quote.credit_applied > 0 && (
                <SummaryRow
                  label="رصيد مستخدم"
                  value={`−${money(quote.credit_applied)}`}
                  tone="success"
                />
              )}
            </dl>

            <div className="mt-4 flex items-center justify-between gap-3 border-t border-border pt-4">
              <p className="text-[15px] font-bold text-textprimary">إجمالي قيمة الطلب</p>
              <p className="text-2xl font-black text-textprimary">
                {covertToArabicNumber(total)}{" "}
                <span className="text-xs font-medium text-secondary">ج.م</span>
              </p>
            </div>
            {quote && quote.amount_due !== quote.total && (
              <div className="mt-2 flex items-center justify-between gap-3 text-sm">
                <p className="text-textprimary">المطلوب دفعه</p>
                <p className="font-bold text-textprimary">{money(quote.amount_due)}</p>
              </div>
            )}
            {quoteLoading && (
              <p className="mt-3 flex items-center gap-2 text-xs text-secondary" role="status">
                <Loader2 aria-hidden="true" size={14} className="animate-spin" />
                جاري احتساب الشحن والإجمالي من الخادم...
              </p>
            )}
            {lockExpired && (
              <p className="mt-3 text-xs text-amber-800" role="status">
                جاري تحديث السلة بعد انتهاء تثبيت السعر. راجعي الإجمالي الجديد قبل
                المتابعة.
              </p>
            )}
            <p className="mt-3 rounded-lg bg-bg px-3 py-2 text-[10px] leading-5 text-secondary">
              الإجمالي النهائي والشحن يعرضان من الخادم فقط.
            </p>
          </aside>
        </div>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-white px-5 py-3 shadow-[0_-8px_24px_rgba(42,33,26,0.08)] lg:hidden">
        <div className="mx-auto flex max-w-[600px] items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-lg font-black text-textprimary">
              {money(quote?.amount_due ?? total)}
            </p>
            <p className="text-[10px] text-secondary">
              {quote ? "شامل الشحن" : "الشحن يتحدد بعد اختيار العنوان"}
            </p>
          </div>
          <a
            href="#order-summary"
            className="flex h-11 shrink-0 items-center justify-center rounded-xl border border-border px-4 text-xs font-bold text-textprimary">
            عرض ملخص الطلب
          </a>
        </div>
      </div>
    </main>
  );
}

function StepCard({
  number,
  title,
  current,
  summary,
  onEdit,
  children,
}: {
  number: Step;
  title: string;
  current: Step;
  summary?: ReactNode;
  onEdit?: () => void;
  children: ReactNode;
}) {
  const state =
    current === number ? "active" : current > number ? "done" : "inactive";
  return (
    <section
      aria-current={state === "active" ? "step" : undefined}
      aria-labelledby={`checkout-step-${number}`}
      className="rounded-3xl border border-border bg-white p-5 sm:p-6">
      <div className="flex items-center justify-between gap-4">
        <div className="flex min-w-0 flex-1 items-start gap-3 sm:items-center">
          <span
            aria-hidden="true"
            className={`flex size-8 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
              state === "active"
                ? "bg-primary text-white"
                : state === "done"
                  ? "bg-success text-white"
                  : "bg-[#EFEBE5] text-secondary"
            }`}>
            {state === "done" ? <Check size={16} strokeWidth={3} /> : covertToArabicNumber(number)}
          </span>
          <div className="flex min-w-0 flex-1 flex-col gap-3 sm:flex-row sm:items-center sm:gap-6">
            <h2
              id={`checkout-step-${number}`}
              className={`shrink-0 text-lg font-black ${
                state === "inactive" ? "text-secondary" : "text-textprimary"
              }`}>
              {title}
              <span className="sr-only">
                {state === "done" ? " (مكتملة)" : state === "active" ? " (الخطوة الحالية)" : ""}
              </span>
            </h2>
            {state === "done" && summary && <div className="min-w-0">{summary}</div>}
          </div>
        </div>
        {state === "done" && onEdit && (
          <button
            type="button"
            onClick={onEdit}
            className="inline-flex h-10 shrink-0 items-center gap-1.5 self-start rounded-xl border border-border bg-white px-4 text-xs font-bold text-textprimary sm:self-center">
            تعديل
            <Pencil aria-hidden="true" size={14} />
          </button>
        )}
      </div>
      {state === "active" && <div className="mt-6">{children}</div>}
    </section>
  );
}

function StepAlert({ message }: { message: string }) {
  return (
    <div
      role="alert"
      className="flex items-start gap-2 rounded-2xl bg-[#FBE9E8] px-4 py-3 text-sm font-bold text-[#B3261E]">
      <CircleAlert aria-hidden="true" size={17} className="mt-0.5 shrink-0" />
      {message}
    </div>
  );
}

function LoadingBox({ text }: { text: string }) {
  return (
    <div
      role="status"
      className="flex flex-col items-center gap-2 rounded-2xl bg-bg px-4 py-7 text-center text-xs text-secondary">
      <Loader2 aria-hidden="true" size={20} className="animate-spin" />
      {text}
    </div>
  );
}

function EmptyBox({ text, action }: { text: string; action?: ReactNode }) {
  return (
    <div
      role="status"
      className="flex flex-col items-center gap-2 rounded-2xl bg-bg px-4 py-7 text-center text-xs text-secondary">
      <Truck aria-hidden="true" size={22} />
      <p>{text}</p>
      {action}
    </div>
  );
}

function FieldStatusIcon({ error, valid }: { error?: string | null; valid?: boolean }) {
  if (error) {
    return (
      <CircleAlert
        aria-hidden="true"
        size={17}
        className="pointer-events-none absolute start-4 top-1/2 -translate-y-1/2 text-[#C9443B]"
      />
    );
  }
  if (valid) {
    return (
      <CircleCheck
        aria-hidden="true"
        size={17}
        className="pointer-events-none absolute start-4 top-1/2 -translate-y-1/2 text-success"
      />
    );
  }
  return null;
}

function Field({
  id,
  label,
  required = false,
  value,
  error,
  valid,
  hint,
  onChange,
  onBlur,
  dir,
  ...inputProps
}: {
  id: string;
  label: string;
  required?: boolean;
  value: string;
  error?: string | null;
  valid?: boolean;
  hint?: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
} & Omit<InputHTMLAttributes<HTMLInputElement>, "value" | "onChange" | "id">) {
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;
  const hasIcon = Boolean(error || valid);
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="mb-2 block text-xs text-secondary">
        {label}
        {required && <span className="text-[#C9443B]"> *</span>}
      </label>
      <div className="relative">
        <input
          {...inputProps}
          id={id}
          dir={dir}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onBlur={onBlur}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : hint ? hintId : undefined}
          required={required}
          className={`${fieldClass} ${dir === "ltr" ? "text-right" : ""} ${
            // The status icon sits at the page's start (right) edge; an LTR
            // input calls that edge its "end".
            hasIcon ? (dir === "ltr" ? "pe-11" : "ps-11") : ""
          } ${error ? "border-[#C9443B]! bg-white" : ""}`}
        />
        <FieldStatusIcon error={error} valid={valid} />
      </div>
      {error ? (
        <p id={errorId} className="mt-1.5 text-[11px] font-bold text-[#C9443B]">
          {error}
        </p>
      ) : hint ? (
        <p id={hintId} className="mt-1.5 text-[11px] text-secondary">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

function SelectField({
  id,
  label,
  required = false,
  value,
  error,
  valid,
  onChange,
  onBlur,
  options,
  disabled = false,
}: {
  id: string;
  label: string;
  required?: boolean;
  value: string;
  error?: string | null;
  valid?: boolean;
  onChange: (value: string) => void;
  onBlur?: () => void;
  options: { value: string; label: string }[];
  disabled?: boolean;
}) {
  const errorId = `${id}-error`;
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="mb-2 block text-xs text-secondary">
        {label}
        {required && <span className="text-[#C9443B]"> *</span>}
      </label>
      <div className="relative">
        <select
          id={id}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onBlur={onBlur}
          disabled={disabled}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          required={required}
          className={`${fieldClass} appearance-none truncate pe-10 ${
            error || valid ? "ps-11" : ""
          } ${value ? "" : "font-normal text-secondary"} ${
            error ? "border-[#C9443B]! bg-white" : ""
          }`}>
          <option value="">اختاري</option>
          {options.map((option) => (
            <option value={option.value} key={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <FieldStatusIcon error={error} valid={valid} />
        <ChevronDown
          aria-hidden="true"
          size={17}
          className="pointer-events-none absolute end-4 top-1/2 -translate-y-1/2 text-secondary"
        />
      </div>
      {error && (
        <p id={errorId} className="mt-1.5 text-[11px] font-bold text-[#C9443B]">
          {error}
        </p>
      )}
    </div>
  );
}

function OptionCard({
  selected,
  disabled,
  title,
  description,
  note,
  side,
  onSelect,
}: {
  selected: boolean;
  disabled: boolean;
  title: string;
  description: string;
  /** Extra line under the description, e.g. a pickup branch pause notice. */
  note?: string;
  side?: ReactNode;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      disabled={disabled}
      onClick={onSelect}
      className={`flex min-h-[76px] w-full items-center justify-between gap-3 rounded-2xl border px-4 py-4 text-start transition sm:px-5 ${
        selected
          ? "border-primary bg-white"
          : "border-transparent bg-bg hover:border-border"
      } disabled:cursor-not-allowed disabled:opacity-55`}>
      <span className="flex min-w-0 items-center gap-3">
        <span
          aria-hidden="true"
          className={`size-5 shrink-0 rounded-full border-2 ${
            selected
              ? "border-primary bg-primary shadow-[inset_0_0_0_4px_white]"
              : "border-secondary/60 bg-white"
          }`}
        />
        <span className="min-w-0">
          <span className="block text-sm font-bold text-textprimary">{title}</span>
          {description && (
            <span className="mt-1 block text-[11px] leading-5 text-secondary">
              {description}
            </span>
          )}
          {note && (
            <span className="mt-1 flex items-start gap-1 text-[11px] font-bold leading-5 text-theme">
              <CircleAlert aria-hidden="true" size={13} className="mt-1 shrink-0" />
              {note}
            </span>
          )}
        </span>
      </span>
      {side && <span className="shrink-0">{side}</span>}
    </button>
  );
}

/** Shown only: the gift options can't be chosen yet and nothing is sent for them. */
function PackagingBlock({ packaging }: { packaging: ShippingPackaging }) {
  return (
    <div className="border-t border-border pt-4">
      <h3 className="mb-3 text-sm font-black text-textprimary">التغليف</h3>
      <ul className="flex flex-col gap-2">
        <li className="flex items-center justify-between gap-3 rounded-2xl border border-primary bg-white px-4 py-3 sm:px-5">
          <span className="min-w-0">
            <span className="block text-sm font-bold text-textprimary">
              {packaging.default.name}
            </span>
            {packaging.default.note && (
              <span className="mt-1 block text-[11px] leading-5 text-secondary">
                {packaging.default.note}
              </span>
            )}
          </span>
          <span className="shrink-0 text-xs font-bold text-success">مع طلبك</span>
        </li>
        {packaging.gift_box && (
          <li className="flex items-center justify-between gap-3 rounded-2xl bg-bg px-4 py-3 opacity-55 sm:px-5">
            <span className="min-w-0">
              <span className="block text-sm font-bold text-textprimary">
                {packaging.gift_box.name}
              </span>
              {packaging.gift_box.note && (
                <span className="mt-1 block text-[11px] leading-5 text-secondary">
                  {packaging.gift_box.note}
                </span>
              )}
            </span>
            <span className="flex shrink-0 flex-col items-end gap-1">
              <span className="text-xs font-bold text-textprimary">
                {packaging.gift_box.price === 0
                  ? "مجاناً"
                  : money(packaging.gift_box.price)}
              </span>
              <span className="rounded-full border border-border bg-white px-2 py-0.5 text-[10px] font-bold text-secondary">
                قريب
              </span>
            </span>
          </li>
        )}
        {packaging.gift_card && (
          <li className="flex items-center justify-between gap-3 rounded-2xl bg-bg px-4 py-3 opacity-55 sm:px-5">
            <span className="min-w-0">
              <span className="block text-sm font-bold text-textprimary">
                كارت إهداء
              </span>
              <span className="mt-1 block text-[11px] leading-5 text-secondary">
                رسالة لحد {covertToArabicNumber(packaging.gift_card.max_length)} حرف
              </span>
            </span>
            <span className="shrink-0 rounded-full border border-border bg-white px-2 py-0.5 text-[10px] font-bold text-secondary">
              قريب
            </span>
          </li>
        )}
      </ul>
      {(packaging.gift_box || packaging.gift_card) && (
        <p className="mt-2 text-[11px] text-secondary">
          اختيارات الهدايا مش متاحة لسه.
        </p>
      )}
    </div>
  );
}

const brandLabels: Record<string, string> = {
  flash: "Flash",
  meeza: "Meeza",
  visa: "VISA",
  mastercard: "Mastercard",
};

function BrandList({ brands }: { brands: string[] }) {
  return (
    <span className="flex max-w-[150px] flex-wrap items-center justify-end gap-1.5 sm:max-w-none" dir="ltr">
      {brands.map((brand) =>
        brand === "mastercard" ? (
          <span key={brand} className="flex items-center" aria-label="Mastercard" role="img">
            <span className="size-5 rounded-full bg-[#EB001B]" />
            <span className="-ms-2 size-5 rounded-full bg-[#F79E1B] mix-blend-multiply" />
          </span>
        ) : brand === "visa" ? (
          <span key={brand} className="text-sm font-black italic text-[#1A1F71]">
            VISA
          </span>
        ) : (
          <span
            key={brand}
            className="rounded-md border border-border bg-white px-1.5 py-0.5 text-[10px] font-bold text-textprimary">
            {brandLabels[brand] ?? brand}
          </span>
        ),
      )}
    </span>
  );
}

function TransferDetails({
  channel,
}: {
  channel: NonNullable<PaymentMethod["channels"]>[number];
}) {
  const details = [
    channel.account.handle && `معرّف التحويل: ${channel.account.handle}`,
    channel.account.wallet_number &&
      `رقم المحفظة: ${channel.account.wallet_number}`,
    channel.account.bank_name && `البنك: ${channel.account.bank_name}`,
    channel.account.account_name &&
      `اسم الحساب: ${channel.account.account_name}`,
    channel.account.iban && `IBAN: ${channel.account.iban}`,
  ].filter(Boolean);

  return details.length > 0 ? (
    <ul className="mt-3 space-y-1 rounded-xl bg-white p-3 text-xs text-secondary">
      {details.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  ) : null;
}

function SummaryRow({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone?: "success";
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <dt className="text-textprimary">{label}</dt>
      <dd className={`font-bold ${tone === "success" ? "text-success" : "text-textprimary"}`}>
        {value}
      </dd>
    </div>
  );
}
