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
  ChevronDown,
  CircleAlert,
  CircleCheck,
  Loader2,
  LockKeyhole,
  Truck,
  UserRound,
} from "lucide-react";
import { useCartStore } from "@/config/zustand/store";
import { useAuthStore } from "@/config/zustand/authStore";
import { refreshCartState } from "@/hooks/cartState";
import type {
  CheckoutQuote,
  Governorate,
  PaymentMethod,
  ShippingMethod,
  ShippingPackaging,
} from "@/interfaces/services/checkout";
import type { PickupNotice, StoreConfig } from "@/interfaces/services/webApi";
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
import CouponBox from "./CouponBox";

type CheckoutForm = {
  email: string;
  firstName: string;
  lastName: string;
  /** Mobile digits after the fixed «+٢٠» (a leading 0 / +20 is tolerated). */
  phone: string;
  governorateCode: string;
  cityCode: string;
  /** Street + building («العنوان»). */
  address: string;
  /** «شقة / دور / مبنى (اختياري)» — appended to `details`. */
  unit: string;
};

type FormField = keyof CheckoutForm;
type Step = 1 | 2 | 3;

const initialForm: CheckoutForm = {
  email: "",
  firstName: "",
  lastName: "",
  phone: "",
  governorateCode: "",
  cityCode: "",
  address: "",
  unit: "",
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

/** The 10 national digits after +20 ("1XXXXXXXXX"), whatever prefix was typed. */
function nationalMobile(value: string): string {
  const digits = value
    .replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 0x0660))
    .replace(/[\s\-()]/g, "");
  return digits.replace(/^(?:\+20|0020|20(?=1\d{9}$))/, "").replace(/^0(?=1)/, "");
}

function isValidEgyptianMobile(value: string) {
  return /^1[0125]\d{8}$/.test(nationalMobile(value));
}

/** «١٠٩ ٢٧٢ ٧٧١٩» grouping of the national digits. */
function formatMobile(value: string) {
  const digits = nationalMobile(value);
  return /^\d{10}$/.test(digits)
    ? `${digits.slice(0, 3)} ${digits.slice(3, 6)} ${digits.slice(6)}`
    : value.trim();
}

function addressDetails(form: CheckoutForm) {
  const street = form.address.trim();
  const unit = form.unit.trim();
  return unit ? `${street} — ${unit}` : street;
}

function fieldError(
  field: FormField,
  form: CheckoutForm,
  cityRequired = false,
): string | null {
  const value = form[field].trim();
  if (
    field === "email" &&
    value.length > 0 &&
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
  ) {
    return "اكتب بريد إلكتروني صحيح — زي name@example.com";
  }
  if (field === "firstName" && !value) return "اكتب الاسم الأول";
  if (field === "lastName" && !value) return "اكتب الاسم الأخير";
  if (field === "phone") {
    if (!value) return "اكتب رقم الموبايل";
    if (!isValidEgyptianMobile(value)) {
      return "اكتب رقم موبايل مصري صحيح — زي ١٠٩ ٢٧٢ ٧٧١٩";
    }
  }
  if (field === "governorateCode" && !value) return "اختار المدينة";
  if (field === "cityCode" && cityRequired && !value) return "اختار المنطقة";
  if (field === "address") {
    if (!value) return "اكتب العنوان";
    if (addressDetails(form).length < 10) {
      return "اكتب العنوان بالتفصيل — ١٠ حروف على الأقل";
    }
  }
  return null;
}

function responseMessage(error: unknown) {
  if (error instanceof StorefrontApiError) {
    if (error.code === "cart_empty") return "الحقيبة فاضية.";
    if (error.code === "cart_not_found") return "مش لاقيين الحقيبة بتاعتك.";
    if (error.code === "shipping_not_available") {
      return "طريقة الشحن دي مش متاحة للمدينة اللي اخترتها.";
    }
    if (error.code === "price_lock_expired") {
      return "مهلة تثبيت السعر خلصت. بنحدّث الحقيبة والأسعار.";
    }
    if (error.code === "credit_unavailable") {
      return "الرصيد مش متاح دلوقتي.";
    }
    return error.message;
  }
  return error instanceof Error
    ? error.message
    : "تعذر الاتصال بالخادم. اتأكد من الإنترنت وجرّب تاني.";
}

/** Why a payment method can't be chosen right now, or null when it can. */
function paymentBlockReason(
  method: PaymentMethod,
  shipping: ShippingMethod | undefined,
  quote: CheckoutQuote | null,
): string | null {
  if (!method.available) return method.unavailable_reason || "مش متاح دلوقتي";
  if (shipping && !method.allowed_shipping_types.includes(shipping.type)) {
    return "مش متاح مع طريقة الشحن اللي اخترتها";
  }
  if (method.code === "gateway") {
    if (!quote) return null;
    if (quote.amount_due <= 0) return "مفيش مبلغ مطلوب تدفعه أونلاين";
    if (quote.amount_due < (method.min_amount ?? 0)) {
      return `أقل مبلغ للدفع بفلاش ${covertToArabicNumber(method.min_amount ?? 0)} جنيه`;
    }
  }
  return null;
}

/** A store policy page whose slug mentions `word`, when the store has one. */
function policyHref(policies: StoreConfig["policies"], word: string) {
  const policy = policies.find((item) => item.slug.includes(word));
  return policy ? `/pages/${policy.slug}` : null;
}

const inputBox =
  "flex h-12 w-full items-center gap-2.5 rounded-[14px] border-[1.5px] px-4 transition";

const primaryButton =
  "inline-flex h-[52px] items-center justify-center gap-2 rounded-2xl bg-primary px-7 text-[15.5px] font-bold text-white transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-60";

const outlineButton =
  "inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl border-[1.5px] border-border bg-white px-4 text-[13px] font-bold text-textprimary transition hover:border-primary";

export default function Checkout({
  guestCheckoutEnabled,
  couponsEnabled = false,
  policies = [],
  pickupNotices = [],
}: {
  guestCheckoutEnabled: boolean;
  /** GET /store `features.coupons`: shows the coupon box. */
  couponsEnabled?: boolean;
  /** GET /store `policies`, for the terms / privacy links. */
  policies?: StoreConfig["policies"];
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
  const authStatus = useAuthStore((state) => state.status);
  const customer = useAuthStore((state) => state.customer);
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
  // Door methods are priced per address: until a city is chosen only pickup is offered.
  const listedShippingMethods = form.governorateCode
    ? visibleShippingMethods
    : visibleShippingMethods.filter((method) => method.type === "pickup");
  const selectedShipping = visibleShippingMethods.find(
    (item) => item.code === selectedShippingCode,
  );
  const needsAddress = selectedShipping?.type !== "pickup";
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
  const cartContentsKey = cart
    ? [
        cart.lines.map((line) => `${line.id}:${line.qty}:${line.line_total}`).join(","),
        cart.coupon?.code ?? "",
        cart.totals.total,
      ].join("/")
    : "";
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
  // Consent is implied by pressing «إنشاء الطلب» (the line under the button).
  const orderRequest = buildPlaceOrderRequest({
    form: {
      name: `${form.firstName.trim()} ${form.lastName.trim()}`.trim(),
      phone: isValidEgyptianMobile(form.phone) ? `0${nationalMobile(form.phone)}` : "",
      email: form.email,
      governorateCode: form.governorateCode,
      cityCode: form.cityCode,
      address: addressDetails(form),
      landmark: "",
    },
    shipping: selectedShipping,
    payment: selectedPayment,
    transferChannel: selectedChannel?.code,
    quote,
    termsAccepted: true,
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
          // Without an address nothing is preselected, so the address stays
          // required until the shopper picks pickup themselves.
          if (!form.governorateCode) return "";
          const preferred = methods.find(
            (method) => method.available && method.type === "door",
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

  const pageShell = "mx-auto w-full max-w-[1440px] px-4 sm:px-8 lg:px-20";

  if (!isMounted || cartStatus === "loading" || !cart && cartStatus !== "error") {
    return (
      <main className="w-full flex-1 bg-bg">
        <div className={`${pageShell} py-10`}>
          <div className="h-8 w-40 animate-pulse rounded bg-border" />
          <div className="mt-8 grid gap-7 lg:grid-cols-[minmax(0,1fr)_376px]">
            <div className="h-[520px] animate-pulse rounded-[22px] bg-white" />
            <div className="h-[390px] animate-pulse rounded-[22px] bg-white" />
          </div>
        </div>
      </main>
    );
  }

  if (cartStatus === "error" && !cart) {
    return (
      <main className="mx-auto flex min-h-[440px] w-full max-w-[1280px] flex-col items-center justify-center gap-4 px-4 text-center">
        <p role="alert" className="text-sm text-danger">
          {cartError || "تعذر تحميل الحقيبة."}
        </p>
        <button
          type="button"
          onClick={() => void refreshCartState()}
          className="rounded-xl bg-primary px-5 py-3 text-sm font-bold text-white">
          جرّب تاني
        </button>
      </main>
    );
  }

  if (!cart || cart.lines.length === 0) {
    return (
      <main className="mx-auto flex min-h-[440px] w-full max-w-[1280px] flex-col items-center justify-center gap-4 px-4 text-center">
        <h1 className="text-2xl font-black text-textprimary">الحقيبة فاضية</h1>
        <p className="text-sm text-secondary">
          ضيف القطع اللي عاجباك للحقيبة الأول عشان تكمل الدفع.
        </p>
        <Link
          href="/products"
          className="rounded-xl bg-primary px-6 py-3 text-sm font-bold text-white">
          تسوّق دلوقتي
        </Link>
      </main>
    );
  }

  if (!guestCheckoutEnabled && authStatus !== "authenticated") {
    return (
      <main className="mx-auto flex min-h-[440px] w-full max-w-[1280px] flex-col items-center justify-center gap-4 px-4 text-center">
        <h1 className="text-2xl font-black text-textprimary">
          سجّل دخولك عشان تكمل الطلب
        </h1>
        <p className="max-w-lg text-sm text-secondary">
          المتجر مش بيسمح بإتمام الطلب من غير حساب. سجّل دخولك برقم الموبايل
          وكلمة المرور وهترجع هنا على طول.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link
            href="/login?next=%2Fcheckout"
            className="rounded-xl bg-primary px-6 py-3 text-sm font-bold text-white">
            تسجيل الدخول
          </Link>
          <Link
            href="/cart"
            className="rounded-xl border border-border bg-white px-6 py-3 text-sm font-bold text-textprimary">
            العودة إلى الحقيبة
          </Link>
        </div>
      </main>
    );
  }

  const goTo = (next: Step) => {
    setStepError(null);
    setStep(next);
  };

  const submitCustomer = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    markTouched("email");
    if (fieldError("email", form)) return;
    goTo(2);
  };

  const submitShipping = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const fields: FormField[] = [
      "firstName",
      "lastName",
      "phone",
      ...(needsAddress
        ? ([
            "address",
            "governorateCode",
            ...(cityRequired ? (["cityCode"] as FormField[]) : []),
          ] as FormField[])
        : []),
    ];
    setTouched((current) => ({
      ...current,
      ...Object.fromEntries(fields.map((field) => [field, true])),
    }));
    if (fields.some((field) => fieldError(field, form, cityRequired))) {
      setStepError("كمّل البيانات اللي باللون الأحمر عشان تكمل.");
      return;
    }
    if (!selectedShipping?.available) {
      setStepError("اختار طريقة شحن متاحة عشان تكمل.");
      return;
    }
    goTo(3);
  };

  const totals = quote ?? cart.totals;
  const hasDiscountSplit =
    totals.offer_discount !== undefined || totals.coupon_discount !== undefined;
  const offerDiscount = hasDiscountSplit
    ? (totals.offer_discount ?? 0)
    : totals.discount_total;
  const couponDiscount = hasDiscountSplit ? (totals.coupon_discount ?? 0) : 0;
  // «الإجمالي الفرعي»: the goods after their own offers, before coupon /
  // shipping / payment adjustments (display only — never sent back).
  const subtotal =
    totals.gold_subtotal +
    totals.making_subtotal +
    totals.stones_subtotal -
    offerDiscount;
  const total = quote?.total ?? cart.totals.total;
  const storeHasPaymentFee = paymentMethods.some((method) => (method.fee ?? 0) > 0);
  const termsHref = policyHref(policies, "terms");
  const privacyHref = policyHref(policies, "privacy");
  const lockText = lockExpired
    ? "مهلة تثبيت السعر خلصت، بنحدّث الأسعار"
    : lockSecondsRemaining === null
      ? "تعذر قراءة مهلة تثبيت السعر"
      : `سعر الذهب مثبت لمدة ${formatLockCountdown(lockSecondsRemaining)}`;

  const customerSummary = (
    <p
      dir={form.email.trim() ? "ltr" : undefined}
      className="truncate text-right text-base font-bold text-textprimary">
      {form.email.trim() || (
        <span className="font-medium text-textprimary/70">من غير بريد إلكتروني</span>
      )}
    </p>
  );

  const shippingSummary = (
    <div className="flex flex-col gap-1.5 text-[14.5px] font-medium text-textprimary/70">
      <p className="text-base font-bold text-textprimary">
        {form.firstName.trim()} {form.lastName.trim()}
      </p>
      <p dir="ltr" className="text-end">
        +20 {formatMobile(form.phone)}
      </p>
      {selectedShipping?.type === "pickup" && selectedShipping.pickup_location ? (
        <p className="leading-6">
          {selectedShipping.pickup_location.name} —{" "}
          {selectedShipping.pickup_location.address}
        </p>
      ) : (
        <p className="leading-6">
          {addressDetails(form)}
          {selectedCity ? ` — ${selectedCity.name}` : ""}
          {selectedGovernorate ? `، ${selectedGovernorate.name}` : ""}
        </p>
      )}
      {selectedShipping && (
        <p>
          {selectedShipping.name}
          {selectedShipping.eta_text ? ` · ${selectedShipping.eta_text}` : ""}
        </p>
      )}
    </div>
  );

  return (
    <main className="w-full flex-1 bg-bg">
      <div className={`${pageShell} pb-28 pt-6 lg:pb-20 lg:pt-7`}>
        <Link
          href="/cart"
          className="inline-flex h-10 items-center gap-2 rounded-xl border-[1.5px] border-border bg-white px-4 text-[13px] font-bold text-textprimary">
          <Image alt="" aria-hidden="true" src="/icons/bag.svg" width={17} height={17} />
          العودة إلى الحقيبة
        </Link>
        <h1 className="mt-3.5 text-[28px] font-black leading-[56px] text-textprimary sm:text-[36px]">
          الدفع
        </h1>

        {cart.lock && (
          <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl border border-primary/35 bg-primary/10 px-4 py-3 lg:hidden">
            <div className="flex min-w-0 items-center gap-2">
              <Image alt="" aria-hidden="true" src="/icons/timer.svg" width={19} height={19} />
              <p className="text-xs font-bold text-textprimary">
                {lockExpired ? "مهلة تثبيت السعر خلصت" : "سعر الذهب متثبّت لطلبك"}
              </p>
            </div>
            <p className="shrink-0 text-sm font-bold text-theme" aria-live="polite">
              {lockSecondsRemaining === null
                ? "—"
                : formatLockCountdown(lockSecondsRemaining)}
            </p>
          </div>
        )}

        <div className="mt-4 grid items-start gap-4 lg:mt-6 lg:grid-cols-[minmax(0,1fr)_376px] lg:gap-7">
          <div className="flex min-w-0 flex-col gap-4">
            {(referenceError || cartError) && (
              <StepAlert
                message={referenceError || cartError || ""}
                action={
                  referenceError ? (
                    <button
                      type="button"
                      onClick={() => {
                        setLoadingReferences(true);
                        setReferenceError(null);
                        setReferenceRetry((retry) => retry + 1);
                      }}
                      className="font-bold underline">
                      إعادة تحميل بيانات الشحن والدفع
                    </button>
                  ) : undefined
                }
              />
            )}

            {/* Step 1 — customer (email) */}
            <StepCard
              number={1}
              title="العميل"
              current={step}
              summary={customerSummary}
              onEdit={() => goTo(1)}>
              <form noValidate onSubmit={submitCustomer} className="flex flex-col gap-6">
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
                  hint="اختياري، بيتحفظ مع بيانات طلبك"
                />
                <div className="flex flex-wrap items-center justify-between gap-4">
                  {authStatus === "authenticated" && customer ? (
                    <p className="text-[12.5px] text-secondary">
                      مسجّل دخول باسم{" "}
                      <span className="font-bold text-textprimary">{customer.name}</span>
                    </p>
                  ) : (
                    <div className="flex items-center gap-3">
                      <span className="text-[12.5px] text-secondary">عندك حساب قبل كده؟</span>
                      <Link href="/login?next=%2Fcheckout" className={outlineButton}>
                        <UserRound aria-hidden="true" size={17} strokeWidth={1.6} />
                        تسجيل الدخول
                      </Link>
                    </div>
                  )}
                  <button type="submit" className={primaryButton}>
                    المتابعة للشحن
                  </button>
                </div>
              </form>
            </StepCard>

            {/* Step 2 — shipping address + method */}
            <StepCard
              number={2}
              title="الشحن"
              current={step}
              summary={shippingSummary}
              onEdit={() => goTo(2)}>
              <form noValidate onSubmit={submitShipping} className="flex flex-col gap-5">
                {step === 2 && stepError && <StepAlert message={stepError} />}
                <h3 className="text-[15px] font-bold text-textprimary">عنوان الشحن</h3>
                <div className="grid gap-5 sm:grid-cols-2 sm:gap-3.5">
                  <Field
                    id="checkout-first-name"
                    label="الاسم الأول"
                    value={form.firstName}
                    error={shownFieldError("firstName")}
                    valid={isFieldValid("firstName")}
                    onChange={(value) => setField("firstName", value)}
                    onBlur={() => markTouched("firstName")}
                    autoComplete="given-name"
                    placeholder="مثال: أحمد"
                  />
                  <Field
                    id="checkout-last-name"
                    label="الاسم الأخير"
                    value={form.lastName}
                    error={shownFieldError("lastName")}
                    valid={isFieldValid("lastName")}
                    onChange={(value) => setField("lastName", value)}
                    onBlur={() => markTouched("lastName")}
                    autoComplete="family-name"
                    placeholder="مثال: حامد السيد"
                  />
                </div>
                <Field
                  id="checkout-phone"
                  label="رقم الموبايل"
                  value={form.phone}
                  error={shownFieldError("phone")}
                  valid={isFieldValid("phone")}
                  onChange={(value) => setField("phone", value)}
                  onBlur={() => markTouched("phone")}
                  autoComplete="tel-national"
                  inputMode="tel"
                  dir="ltr"
                  prefix="+20"
                  placeholder="10 1234 5678"
                  hint={needsAddress ? "المندوب هيكلمك عليه قبل التوصيل" : undefined}
                />
                {loadingReferences ? (
                  <LoadingBox text="بنحمّل المدن والمناطق..." />
                ) : (
                  <>
                    <Field
                      id="checkout-address"
                      label="العنوان"
                      value={form.address}
                      error={needsAddress ? shownFieldError("address") : null}
                      valid={isFieldValid("address")}
                      onChange={(value) => setField("address", value)}
                      onBlur={() => markTouched("address")}
                      autoComplete="street-address"
                      placeholder="اسم الشارع ورقم العمارة"
                    />
                    <Field
                      id="checkout-unit"
                      label="شقة / دور / مبنى (اختياري)"
                      value={form.unit}
                      onChange={(value) => setField("unit", value)}
                      autoComplete="address-line2"
                      placeholder="مثال: الدور ٣ — شقة ٧"
                    />
                    <div className="grid gap-5 sm:grid-cols-3 sm:gap-3.5">
                      <SelectField
                        id="checkout-country"
                        label="البلد"
                        value="EG"
                        onChange={() => undefined}
                        disabled
                        options={[{ value: "EG", label: "مصر" }]}
                      />
                      <SelectField
                        id="checkout-governorate"
                        label="المدينة"
                        value={form.governorateCode}
                        error={needsAddress ? shownFieldError("governorateCode") : null}
                        valid={isFieldValid("governorateCode")}
                        onChange={(value) => setField("governorateCode", value)}
                        onBlur={() => markTouched("governorateCode")}
                        options={governorates.map((item) => ({
                          value: item.code,
                          label: `${item.name}${item.served ? "" : " — استلام من المعرض بس"}`,
                        }))}
                      />
                      <SelectField
                        id="checkout-city"
                        label="المنطقة"
                        value={form.cityCode}
                        error={
                          cityRequired && needsAddress ? shownFieldError("cityCode") : null
                        }
                        valid={cityRequired && isFieldValid("cityCode")}
                        onChange={(value) => setField("cityCode", value)}
                        onBlur={() => markTouched("cityCode")}
                        disabled={!cityRequired}
                        placeholder={
                          form.governorateCode && !cityRequired ? "مش مطلوبة" : "اختار"
                        }
                        options={(selectedGovernorate?.cities ?? []).map((city) => ({
                          value: city.code,
                          label: city.name,
                        }))}
                      />
                    </div>
                  </>
                )}

                <div className="h-px bg-border" />
                <h3 className="text-[15px] font-bold text-textprimary">طريقة الشحن</h3>
                {!shippingMethodsReady ? (
                  <LoadingBox text="بنحمّل طرق الشحن المتاحة..." />
                ) : shippingMethodsError ? (
                  <EmptyBox
                    text={shippingMethodsError}
                    action={
                      <button
                        type="button"
                        onClick={() => {
                          setShippingMethodsError(null);
                          setShippingMethodsRetry((retry) => retry + 1);
                        }}
                        className="text-xs font-bold text-theme underline">
                        جرّب تاني
                      </button>
                    }
                  />
                ) : (
                  <>
                    {!form.governorateCode && (
                      <EmptyBox text="اكتب عنوان الشحن الأول عشان نعرضلك تكلفة الشحن" />
                    )}
                    {form.governorateCode && listedShippingMethods.length === 0 && (
                      <EmptyBox text="مفيش طرق شحن متاحة للعنوان ده دلوقتي." />
                    )}
                    {listedShippingMethods.length > 0 && (
                      <div role="radiogroup" aria-label="طريقة الشحن" className="flex flex-col gap-2.5">
                        {listedShippingMethods.map((method) => {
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
                                  : method.unavailable_reason || "مش متاحة دلوقتي"
                              }
                              note={notice ? pickupNoticeText(notice) : undefined}
                              side={
                                !method.available ? (
                                  <span className="text-xs font-bold text-secondary">مش متاح</span>
                                ) : selected && quote ? (
                                  <span
                                    className={`text-[13.5px] font-bold ${
                                      quote.shipping_fee === 0 ? "text-success" : "text-textprimary"
                                    }`}>
                                    {quote.shipping_fee === 0 ? "مجاناً" : money(quote.shipping_fee)}
                                  </span>
                                ) : selected && quoteLoading ? (
                                  <Loader2 aria-label="بنحسب التكلفة" size={16} className="animate-spin text-secondary" />
                                ) : (
                                  <span className="text-[11px] text-secondary">بتتحدد بعد الاختيار</span>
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
                  </>
                )}
                {selectedShipping?.type === "pickup" &&
                  selectedShipping.pickup_location && (
                    <p className="rounded-[14px] bg-bg px-4 py-3 text-xs leading-6 text-secondary">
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
                      className="flex items-start gap-2 rounded-[14px] bg-primary/10 px-4 py-3 text-xs leading-6 text-theme"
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
                    التوصيل مش متاح لـ{selectedGovernorate.name} دلوقتي، وتقدر
                    تستلم من المعرض.
                  </p>
                )}
                <div>
                  <button
                    type="submit"
                    disabled={!shippingMethodsReady}
                    className={primaryButton}>
                    المتابعة للدفع
                  </button>
                </div>
              </form>
            </StepCard>

            {/* Step 3 — payment */}
            <StepCard number={3} title="الدفع" current={step}>
              <div className="flex flex-col gap-5">
                {placement.failure && (
                  <StepAlert message={placement.failure.message} />
                )}
                {loadingReferences ? (
                  <LoadingBox text="بنحمّل طرق الدفع..." />
                ) : displayedPayments.length === 0 ? (
                  <EmptyBox text="مفيش طرق دفع متاحة دلوقتي." />
                ) : (
                  <div role="radiogroup" aria-label="طريقة الدفع" className="flex flex-col gap-2.5">
                    {displayedPayments.map((method) => {
                      const blockReason = paymentBlockReason(
                        method,
                        selectedShipping,
                        quote,
                      );
                      const fee = method.fee ?? 0;
                      const discount =
                        method.discount && method.discount.amount > 0
                          ? method.discount
                          : null;
                      return (
                        <OptionCard
                          key={method.code}
                          selected={selectedPayment?.code === method.code}
                          disabled={blockReason !== null}
                          title={method.name}
                          description={
                            blockReason ??
                            (discount
                              ? `${discount.label || "خصم"} ${money(discount.amount)}`
                              : method.description ||
                                (method.payment_window_hours
                                  ? `مهلة الدفع ${covertToArabicNumber(method.payment_window_hours)} ساعة من تأكيد الطلب`
                                  : ""))
                          }
                          descriptionTone={!blockReason && discount ? "success" : undefined}
                          side={
                            fee > 0 ? (
                              <span className="text-[13.5px] font-bold text-textprimary">
                                +{money(fee)}
                              </span>
                            ) : method.brands?.length ? (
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
                          ? `${selectedPaymentBlock}. اختار طريقة دفع تانية عشان تكمل.`
                          : "مفيش طريقة دفع تنفع مع طريقة الشحن اللي اخترتها. عدّل طريقة الشحن عشان تكمل."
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
                  <p className="flex items-start gap-2.5 rounded-[14px] bg-bg px-4 py-3 text-[11.5px] font-medium leading-5 text-secondary">
                    <LockKeyhole aria-hidden="true" size={16} className="mt-0.5 shrink-0" />
                    بعد «إنشاء الطلب» هتتفتح صفحة الدفع الآمنة بتاعة فلاش تكتب فيها
                    بيانات البطاقة، وهنأكدلك الدفع هنا أول ما يتم.
                    {selectedPayment.payment_window_minutes
                      ? ` عندك ${covertToArabicNumber(selectedPayment.payment_window_minutes)} دقيقة تدفع.`
                      : ""}
                  </p>
                )}

                <p className="flex items-center gap-2 text-xs font-medium text-secondary">
                  <Image alt="" aria-hidden="true" src="/icons/shield-tick.svg" width={17} height={17} />
                  كل المعاملات آمنة ومشفّرة
                </p>

                {quoteError && (
                  <StepAlert
                    message={quoteError}
                    action={
                      <button
                        type="button"
                        onClick={() => setQuoteRetry((retry) => retry + 1)}
                        className="font-bold underline">
                        جرّب تاني
                      </button>
                    }
                  />
                )}

                {/* Disabled while ORDER_PLACEMENT_ENABLED is false (services/orders.ts). */}
                <button
                  type="button"
                  disabled={!placement.enabled || !orderRequest || placement.pending}
                  aria-disabled={!placement.enabled || !orderRequest || placement.pending}
                  onClick={() => {
                    if (orderRequest) void placement.confirm(orderRequest);
                  }}
                  className={`${primaryButton} h-14 w-full`}>
                  {placement.pending ? (
                    <>
                      <Loader2 aria-hidden="true" size={18} className="animate-spin" />
                      جاري إنشاء الطلب…
                    </>
                  ) : quoteLoading ? (
                    <>
                      <Loader2 aria-hidden="true" size={18} className="animate-spin" />
                      بنحسب الإجمالي…
                    </>
                  ) : (
                    <>
                      إنشاء الطلب
                      <LockKeyhole aria-hidden="true" size={18} />
                    </>
                  )}
                </button>
                <p className="text-[11.5px] text-secondary">
                  بالضغط على «إنشاء الطلب» انت موافق على{" "}
                  <PolicyLink href={termsHref}>الشروط والأحكام</PolicyLink> و
                  <PolicyLink href={privacyHref}>سياسة الخصوصية</PolicyLink>
                </p>
                {!placement.enabled && (
                  <p className="text-[11px] text-secondary">
                    إنشاء الطلب مش متاح دلوقتي. مفيش طلب اتعمل ولا فلوس اتدفعت.
                  </p>
                )}
              </div>
            </StepCard>
          </div>

          <aside
            id="order-summary"
            aria-label="ملخص الطلب"
            className="flex h-fit scroll-mt-28 flex-col gap-4 rounded-[22px] border border-border bg-white p-5 sm:p-6 lg:sticky lg:top-28">
            <h2 className="text-[17px] font-bold text-textprimary">ملخص الطلب</h2>

            {cart.lock && (
              <div className="hidden items-center gap-2 rounded-xl bg-primary/10 px-3 py-2.5 lg:flex">
                <Image alt="" aria-hidden="true" src="/icons/timer.svg" width={17} height={17} />
                <div>
                  <p className="text-xs font-bold text-textprimary" aria-live="polite">
                    {lockText}
                  </p>
                  <p className="mt-0.5 text-[10px] text-secondary">
                    تثبيت السعر مش معناه حجز القطعة
                  </p>
                </div>
              </div>
            )}

            {cart.issues.length > 0 && (
              <ul
                className="space-y-2 rounded-xl bg-primary/10 px-3 py-2 text-xs text-theme"
                aria-label="تنبيهات الحقيبة">
                {cart.issues.map((issue, index) => (
                  <li key={`${issue.line_id ?? "cart"}-${issue.code}-${index}`}>
                    {issue.message_ar}
                  </li>
                ))}
              </ul>
            )}

            <ul className="flex max-h-[320px] flex-col gap-4 overflow-y-auto">
              {cart.lines.map((line) => (
                <li key={line.id} className="flex items-center gap-3.5">
                  <div className="relative size-[72px] shrink-0 overflow-hidden rounded-xl bg-bg">
                    {line.product.image ? (
                      <Image
                        src={line.product.image}
                        alt=""
                        fill
                        unoptimized
                        className="object-cover"
                      />
                    ) : (
                      <span className="flex h-full items-center justify-center text-[10px] text-secondary">
                        صورة
                      </span>
                    )}
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col gap-[3px]">
                    <p className="truncate text-[13px] font-bold text-textprimary">
                      {line.product.name} — عيار {covertToArabicNumber(line.karat)}
                    </p>
                    <p className="text-[12.5px] font-medium text-textprimary">
                      {money(line.line_total)}
                    </p>
                    <p className="text-[11.5px] text-secondary">
                      الكمية: {covertToArabicNumber(line.qty)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>

            <div className="h-px bg-border" />
            <dl className="flex flex-col gap-3">
              <SummaryRow label="الإجمالي الفرعي" value={money(subtotal)} />
              {offerDiscount > 0 && (
                <SummaryRow
                  label="لقد وفرت"
                  sub="خصم على المصنعية"
                  value={`−${money(offerDiscount)}`}
                  tone="success"
                />
              )}
              {couponDiscount > 0 && (
                <SummaryRow
                  label={cart.coupon ? `كود ${cart.coupon.code}` : "كود الخصم"}
                  sub="على المصنعية"
                  value={`−${money(couponDiscount)}`}
                  tone="success"
                />
              )}
              {quote && (quote.payment_discount ?? 0) > 0 && (
                <SummaryRow
                  label={selectedPayment?.discount?.label || "خصم الدفع بالبطاقة"}
                  sub="على المصنعية"
                  value={`−${money(quote.payment_discount ?? 0)}`}
                  tone="success"
                />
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
              {storeHasPaymentFee && (
                <SummaryRow
                  label="مصاريف التحصيل"
                  value={quote ? money(quote.payment_fee ?? 0) : "—"}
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

            {couponsEnabled && <CouponBox coupon={cart.coupon} />}

            <div className="h-px bg-border" />
            <div className="flex items-center justify-between gap-3">
              <p className="text-[15px] font-bold text-textprimary">إجمالي قيمة الطلب</p>
              <p className="flex items-center gap-1.5">
                <span className="text-[26px] font-black text-textprimary">
                  {covertToArabicNumber(total)}
                </span>
                <span className="text-xs font-medium text-secondary">ج.م</span>
              </p>
            </div>
            {quote && quote.amount_due !== quote.total && (
              <div className="flex items-center justify-between gap-3 text-[13.5px]">
                <p className="font-medium text-textprimary">المطلوب دفعه</p>
                <p className="font-bold text-textprimary">{money(quote.amount_due)}</p>
              </div>
            )}
            {quoteLoading && (
              <p className="flex items-center gap-2 text-xs text-secondary" role="status">
                <Loader2 aria-hidden="true" size={14} className="animate-spin" />
                بنحسب الشحن والإجمالي...
              </p>
            )}
            {lockExpired && (
              <p className="text-xs text-theme" role="status">
                بنحدّث الحقيبة بعد ما مهلة تثبيت السعر خلصت. راجع الإجمالي الجديد
                قبل ما تكمل.
              </p>
            )}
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
              {quote ? "شامل الشحن" : "الشحن بيتحدد بعد العنوان"}
            </p>
          </div>
          <a
            href="#order-summary"
            className="flex h-11 shrink-0 items-center justify-center rounded-xl border-[1.5px] border-border px-4 text-xs font-bold text-textprimary">
            عرض ملخص الطلب
          </a>
        </div>
      </div>
    </main>
  );
}

function PolicyLink({ href, children }: { href: string | null; children: ReactNode }) {
  return href ? (
    <Link href={href} className="font-medium text-theme underline">
      {children}
    </Link>
  ) : (
    <>{children}</>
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
      className="rounded-[22px] border border-border bg-white px-5 py-6 sm:px-7">
      <div className="flex items-center justify-between gap-4">
        <div className="flex min-w-0 flex-1 items-start gap-3 sm:items-center sm:gap-4">
          <div className="flex shrink-0 items-center gap-3">
            <span
              aria-hidden="true"
              className={`flex size-8 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                state === "active"
                  ? "bg-primary text-white"
                  : state === "done"
                    ? "bg-success text-white"
                    : "bg-border text-secondary"
              }`}>
              {state === "done" ? (
                <CircleCheck size={18} strokeWidth={1.8} />
              ) : (
                covertToArabicNumber(number)
              )}
            </span>
            <h2
              id={`checkout-step-${number}`}
              className={`text-lg font-bold ${
                state === "inactive" ? "text-secondary" : "text-textprimary"
              }`}>
              {title}
              <span className="sr-only">
                {state === "done" ? " (مكتملة)" : state === "active" ? " (الخطوة الحالية)" : ""}
              </span>
            </h2>
          </div>
          {state === "done" && summary && (
            <div className="hidden min-w-0 flex-1 sm:block">{summary}</div>
          )}
        </div>
        {state === "done" && onEdit && (
          <button
            type="button"
            onClick={onEdit}
            className="inline-flex h-10 shrink-0 items-center gap-2 rounded-xl border-[1.5px] border-border bg-white px-4 text-[13px] font-bold text-textprimary transition hover:border-primary">
            تعديل
            <Image alt="" aria-hidden="true" src="/icons/edit.svg" width={17} height={17} />
          </button>
        )}
      </div>
      {state === "done" && summary && <div className="mt-3 min-w-0 sm:hidden">{summary}</div>}
      {state === "active" && <div className="mt-5">{children}</div>}
    </section>
  );
}

function StepAlert({ message, action }: { message: string; action?: ReactNode }) {
  return (
    <div
      role="alert"
      className="flex items-start gap-2.5 rounded-2xl bg-danger/10 px-5 py-4 text-[13.5px] font-bold text-danger">
      <CircleAlert aria-hidden="true" size={18} className="mt-0.5 shrink-0" />
      <div className="flex flex-col gap-1">
        <p>{message}</p>
        {action && <div className="text-xs">{action}</div>}
      </div>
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
        size={18}
        strokeWidth={1.6}
        className="shrink-0 text-danger"
      />
    );
  }
  if (valid) {
    return (
      <CircleCheck
        aria-hidden="true"
        size={18}
        strokeWidth={1.6}
        className="shrink-0 text-success"
      />
    );
  }
  return null;
}

function fieldBoxClass(error?: string | null, disabled = false) {
  return `${inputBox} ${
    error
      ? "border-danger bg-white"
      : "border-transparent bg-bg focus-within:border-primary focus-within:bg-white"
  } ${disabled ? "opacity-70" : ""}`;
}

function FieldMessage({
  id,
  error,
  hint,
}: {
  id: string;
  error?: string | null;
  hint?: string;
}) {
  if (error) {
    return (
      <p id={`${id}-error`} className="text-[11.5px] font-medium text-danger">
        {error}
      </p>
    );
  }
  return hint ? (
    <p id={`${id}-hint`} className="text-[11.5px] text-secondary">
      {hint}
    </p>
  ) : null;
}

function Field({
  id,
  label,
  required = false,
  value,
  error,
  valid,
  hint,
  prefix,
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
  /** Fixed text shown before the value, e.g. the «+20» country code. */
  prefix?: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
} & Omit<InputHTMLAttributes<HTMLInputElement>, "value" | "onChange" | "id" | "prefix">) {
  return (
    <div className="flex min-w-0 flex-col gap-[7px]">
      <label htmlFor={id} className="text-[11.5px] font-medium text-secondary">
        {label}
      </label>
      <div className={fieldBoxClass(error)}>
        <FieldStatusIcon error={error} valid={valid} />
        {prefix && (
          <span dir="ltr" className="shrink-0 text-sm font-medium text-secondary">
            {prefix}
          </span>
        )}
        <input
          {...inputProps}
          id={id}
          dir={dir}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onBlur={onBlur}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
          required={required}
          className={`h-full min-w-0 flex-1 bg-transparent text-sm font-bold text-textprimary outline-none placeholder:font-normal placeholder:text-secondary ${
            dir === "ltr" ? "text-right" : ""
          }`}
        />
      </div>
      <FieldMessage id={id} error={error} hint={hint} />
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
  placeholder = "اختار",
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
  placeholder?: string;
  disabled?: boolean;
}) {
  return (
    <div className="flex min-w-0 flex-col gap-[7px]">
      <label htmlFor={id} className="text-[11.5px] font-medium text-secondary">
        {label}
      </label>
      <div className={`relative ${fieldBoxClass(error, disabled && !value)}`}>
        <FieldStatusIcon error={error} valid={valid} />
        <select
          id={id}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onBlur={onBlur}
          disabled={disabled}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          required={required}
          className={`h-full min-w-0 flex-1 appearance-none truncate bg-transparent pe-6 text-sm outline-none disabled:cursor-not-allowed ${
            value ? "font-bold text-textprimary" : "font-normal text-secondary"
          }`}>
          <option value="">{placeholder}</option>
          {options.map((option) => (
            <option value={option.value} key={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <ChevronDown
          aria-hidden="true"
          size={18}
          strokeWidth={1.6}
          className="pointer-events-none absolute end-4 top-1/2 -translate-y-1/2 text-secondary"
        />
      </div>
      <FieldMessage id={id} error={error} />
    </div>
  );
}

function OptionCard({
  selected,
  disabled,
  title,
  description,
  descriptionTone,
  note,
  side,
  onSelect,
}: {
  selected: boolean;
  disabled: boolean;
  title: string;
  description: string;
  descriptionTone?: "success";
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
      className={`flex min-h-[82px] w-full flex-wrap items-center justify-between gap-3 rounded-2xl border-[1.5px] px-4 py-4 text-start transition sm:px-[18px] ${
        selected
          ? "border-primary bg-white"
          : "border-transparent bg-bg hover:border-border"
      } disabled:cursor-not-allowed disabled:opacity-55`}>
      <span className="flex min-w-[min(100%,200px)] flex-1 items-center gap-3">
        <span
          aria-hidden="true"
          className={`size-[22px] shrink-0 rounded-full ${
            selected
              ? "border-[1.5px] border-primary bg-primary shadow-[inset_0_0_0_5px_white]"
              : "border-[1.5px] border-secondary/50 bg-white"
          }`}
        />
        <span className="flex min-w-0 flex-col gap-0.5">
          <span className="text-sm font-bold text-textprimary">{title}</span>
          {description && (
            <span
              className={`text-[11.5px] font-medium leading-5 ${
                descriptionTone === "success" ? "text-success" : "text-secondary"
              }`}>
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
      {side && <span className="ms-auto shrink-0">{side}</span>}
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
  sub,
  value,
  tone,
}: {
  label: string;
  /** Small grey line under the label («خصم على المصنعية»). */
  sub?: string;
  value: string;
  tone?: "success";
}) {
  return (
    <div className="flex items-start justify-between gap-3 text-[13.5px]">
      <dt className="flex flex-col gap-px">
        <span className="font-medium text-textprimary">{label}</span>
        {sub && <span className="text-[10.5px] text-secondary">{sub}</span>}
      </dt>
      <dd className={`font-bold ${tone === "success" ? "text-success" : "text-textprimary"}`}>
        {value}
      </dd>
    </div>
  );
}
