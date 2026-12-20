"use client";

import Image from "next/image";
import Link from "next/link";
import {
  useEffect,
  useMemo,
  useState,
  type FormEvent,
  type InputHTMLAttributes,
} from "react";
import { LockKeyhole } from "lucide-react";
import { useCartStore } from "@/config/zustand/store";
import { refreshCartState } from "@/hooks/cartState";
import type {
  CheckoutQuote,
  Governorate,
  PaymentMethod,
  ShippingMethod,
} from "@/interfaces/services/checkout";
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

export default function Checkout({
  guestCheckoutEnabled,
}: {
  guestCheckoutEnabled: boolean;
}) {
  const isMounted = useHydrated();
  const cart = useCartStore((state) => state.cart);
  const cartStatus = useCartStore((state) => state.cartStatus);
  const cartError = useCartStore((state) => state.cartError);
  const lockSecondsRemaining = useCartStore(
    (state) => state.lockSecondsRemaining,
  );
  const [form, setForm] = useState(initialForm);
  const [touched, setTouched] = useState<Partial<Record<FormField, boolean>>>(
    {},
  );
  const [governorates, setGovernorates] = useState<Governorate[]>([]);
  const [shippingMethods, setShippingMethods] = useState<ShippingMethod[]>([]);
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
  const [pageError, setPageError] = useState<string | null>(null);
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
  const shippingMethodsReady =
    methodsForGovernorate === form.governorateCode;
  const visibleShippingMethods = shippingMethodsReady ? shippingMethods : [];
  const selectedShipping = visibleShippingMethods.find(
    (item) => item.code === selectedShippingCode,
  );
  const isPaymentCompatible = (method: PaymentMethod) =>
    method.available &&
    (!selectedShipping ||
      method.allowed_shipping_types.includes(selectedShipping.type));
  const selectedPayment =
    paymentMethods.find(
      (item) => item.code === selectedPaymentCode && isPaymentCompatible(item),
    ) ?? paymentMethods.find(isPaymentCompatible);
  const displayedMethods = paymentMethods.filter(
    (method) =>
      method.code === "gateway" ||
      !selectedShipping ||
      method.allowed_shipping_types.includes(selectedShipping.type),
  );
  const selectedChannel =
    selectedPayment?.channels?.find(
      (channel) => channel.code === selectedChannelCode,
    ) ?? selectedPayment?.channels?.[0];
  const cityRequired =
    selectedShipping?.type === "door" &&
    Boolean(selectedGovernorate?.cities.length);
  const lockExpired = Boolean(cart?.lock) && lockSecondsRemaining === 0;
  const cartContentsKey =
    cart?.lines.map((line) => `${line.id}:${line.qty}:${line.line_total}`).join(",") ??
    "";
  const quoteKey =
    selectedShipping?.available &&
    !lockExpired &&
    (selectedShipping.type !== "door" || form.governorateCode)
      ? [
          selectedShipping.code,
          form.governorateCode,
          cartContentsKey,
          quoteRetry,
        ].join("|")
      : null;
  const currentQuoteResult =
    quoteKey && quoteResult?.key === quoteKey ? quoteResult : null;
  const quote = currentQuoteResult?.quote ?? null;
  const quoteError = currentQuoteResult?.error ?? null;
  const quoteLoading = Boolean(quoteKey) && currentQuoteResult === null;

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
        setMethodsForGovernorate(form.governorateCode);
        setShippingMethodsError(null);
        const preferred = methods.find(
          (method) =>
            method.available &&
            (form.governorateCode ? method.type === "door" : method.type === "pickup"),
        );
        setSelectedShippingCode(preferred?.code ?? "");
      })
      .catch((error: unknown) => {
        if (!active) return;
        setShippingMethods([]);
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
  }, [form.governorateCode, quoteKey, selectedShipping]);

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
    touched[field] &&
    (field !== "cityCode" || Boolean(selectedGovernorate?.cities.length))
      ? fieldError(field, form, cityRequired)
      : null;

  const markTouched = (field: FormField) =>
    setTouched((current) => ({ ...current, [field]: true }));

  const productCount = cart?.lines.reduce((sum, line) => sum + line.qty, 0) ?? 0;
  const canShowCheckout = isMounted && cartStatus === "ready" && cart;

  if (!isMounted || cartStatus === "loading" || !cart && cartStatus !== "error") {
    return (
      <main className="mx-auto w-full max-w-[1280px] px-4 py-10 sm:px-8 lg:px-10">
        <div className="h-8 w-40 animate-pulse rounded bg-bg" />
        <div className="mt-8 grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div className="h-[620px] animate-pulse rounded-2xl bg-bg" />
          <div className="h-[390px] animate-pulse rounded-2xl bg-bg" />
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

  const handleSubmitReview = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextTouched = Object.fromEntries(
      (
        [
          "name",
          "phone",
          "email",
          ...(selectedShipping?.type === "door"
            ? [
                "governorateCode",
                ...(selectedGovernorate?.cities.length ? ["cityCode"] : []),
                "address",
              ]
            : []),
        ] as FormField[]
      ).map((field) => [field, true]),
    ) as Partial<Record<FormField, boolean>>;
    setTouched(nextTouched);
    const hasErrors = (Object.keys(nextTouched) as FormField[]).some((field) =>
      fieldError(field, form, cityRequired),
    );
    if (!hasErrors) {
      setPageError(
        termsAccepted
          ? "تم التحقق من البيانات. تأكيد الطلب غير متاح حالياً، ولم يتم إنشاء أي طلب."
          : "يرجى الموافقة على الشروط والأحكام للمتابعة.",
      );
    }
  };

  const fieldClass =
    "w-full rounded-xl border border-transparent bg-bg px-4 py-3 text-sm text-textprimary outline-none transition placeholder:text-secondary focus:border-primary";

  return (
    <main className="w-full flex-1 bg-white">
      <div className="bg-bg">
        <div className="mx-auto flex w-full max-w-[1280px] items-center justify-between px-4 py-5 sm:px-8 lg:px-10">
          <Link href="/cart" className="hidden text-xs font-bold text-theme sm:block">
            رجوع للسلة
          </Link>
          <div className="text-end">
            <h1 className="text-2xl font-black text-textprimary">
              إتمام الطلب
            </h1>
            <ol
              aria-label="خطوات إتمام الطلب"
              className="mt-3 flex items-center justify-end gap-2 text-[10px] sm:gap-3 sm:text-xs">
              <li className="font-bold text-theme" aria-current="step">
                ١&nbsp; البيانات
              </li>
              <li className="text-secondary">—</li>
              <li className="text-secondary">٢&nbsp; الشحن</li>
              <li className="text-secondary">—</li>
              <li className="text-secondary">٣&nbsp; الدفع</li>
            </ol>
          </div>
        </div>
      </div>

      {cart.lock && (
        <div className="mx-auto mt-4 flex w-full max-w-[1280px] items-center justify-between gap-3 rounded-2xl border border-[#DCA60D59] bg-[#DCA60D1A] px-4 py-3 lg:hidden">
          <div className="flex min-w-0 items-center gap-2">
            <Image
              alt=""
              aria-hidden="true"
              src="/icons/timer.svg"
              width={19}
              height={19}
            />
            <p className="text-xs font-bold text-textprimary">
              {lockExpired
                ? "انتهت مهلة تثبيت السعر"
                : "سعر الذهب مثبت لطلبك"}
            </p>
          </div>
          <p className="shrink-0 text-sm font-bold text-theme" aria-live="polite">
            {lockSecondsRemaining === null
              ? "—"
              : formatLockCountdown(lockSecondsRemaining)}
          </p>
        </div>
      )}

      <div className="mx-auto grid w-full max-w-[1280px] gap-5 px-4 pb-24 pt-6 sm:px-8 sm:pb-6 lg:grid-cols-[minmax(0,1fr)_320px] lg:px-10 lg:py-8">
        <form
          id="checkout-details"
          noValidate
          onSubmit={handleSubmitReview}
          className="order-1 flex min-w-0 flex-col gap-3">
          {(referenceError || pageError || cartError) && (
            <div className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
              <p>{referenceError || pageError || cartError}</p>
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

          <section className="rounded-2xl border border-border p-4 sm:p-5">
            <h2 className="mb-4 text-base font-black text-textprimary">
              بيانات التواصل
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field
                label="الاسم بالكامل"
                required
                value={form.name}
                error={shownFieldError("name")}
                onChange={(value) => setField("name", value)}
                onBlur={() => markTouched("name")}
                className={fieldClass}
                autoComplete="name"
              />
              <Field
                label="رقم الموبايل"
                required
                value={form.phone}
                error={shownFieldError("phone")}
                onChange={(value) => setField("phone", value)}
                onBlur={() => markTouched("phone")}
                className={fieldClass}
                autoComplete="tel"
                inputMode="tel"
                dir="ltr"
              />
              <div className="sm:col-span-2">
                <Field
                  label="البريد الإلكتروني (اختياري)"
                  value={form.email}
                  error={shownFieldError("email")}
                  onChange={(value) => setField("email", value)}
                  onBlur={() => markTouched("email")}
                  className={fieldClass}
                  autoComplete="email"
                  inputMode="email"
                  dir="ltr"
                />
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-border p-4 sm:p-5">
            <h2 className="mb-4 text-base font-black text-textprimary">
              عنوان الشحن
            </h2>
            {loadingReferences ? (
              <p className="text-sm text-secondary" role="status">
                جاري تحميل المحافظات والمدن...
              </p>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <SelectField
                  label="المحافظة"
                  required
                  value={form.governorateCode}
                  error={shownFieldError("governorateCode")}
                  onChange={(value) => setField("governorateCode", value)}
                  onBlur={() => markTouched("governorateCode")}
                  className={fieldClass}
                  options={governorates.map((item) => ({
                    value: item.code,
                    label: `${item.name}${item.served ? "" : " — الاستلام من المعرض فقط"}`,
                  }))}
                />
                <SelectField
                  label="المدينة / الحي"
                  required={
                    selectedShipping?.type === "door" &&
                    Boolean(selectedGovernorate?.cities.length)
                  }
                  value={form.cityCode}
                  error={
                    shownFieldError("cityCode")
                  }
                  onChange={(value) => setField("cityCode", value)}
                  onBlur={() => markTouched("cityCode")}
                  className={fieldClass}
                  disabled={!selectedGovernorate?.cities.length}
                  options={(selectedGovernorate?.cities ?? []).map((city) => ({
                    value: city.code,
                    label: city.name,
                  }))}
                />
                <div className="col-span-2">
                  <Field
                    label="عنوان بالتفصيل"
                    required={selectedShipping?.type === "door"}
                    value={form.address}
                    error={shownFieldError("address")}
                    onChange={(value) => setField("address", value)}
                    onBlur={() => markTouched("address")}
                    className={fieldClass}
                    autoComplete="street-address"
                    placeholder="الشارع، رقم العقار، الدور..."
                    disabled={selectedShipping?.type === "pickup"}
                  />
                </div>
                <div className="col-span-2">
                  <Field
                    label="علامة مميزة (اختياري)"
                    value={form.landmark}
                    onChange={(value) => setField("landmark", value)}
                    className={fieldClass}
                    placeholder="بجوار..."
                    disabled={selectedShipping?.type === "pickup"}
                  />
                </div>
              </div>
            )}
          </section>

          <section className="rounded-2xl border border-border p-4 sm:p-5">
            <h2 className="mb-4 text-base font-black text-textprimary">
              طريقة الشحن
            </h2>
            {loadingReferences || !shippingMethodsReady ? (
              <p className="text-sm text-secondary" role="status">
                جاري تحميل طرق الشحن...
              </p>
            ) : visibleShippingMethods.length === 0 ? (
              <div className="text-sm text-secondary" role="status">
                <p>
                  {shippingMethodsError ||
                    "لا توجد طرق شحن متاحة حالياً."}
                </p>
                {shippingMethodsError && (
                  <button
                    type="button"
                    onClick={() => {
                      setShippingMethodsError(null);
                      setShippingMethodsRetry((retry) => retry + 1);
                    }}
                    className="mt-2 font-bold text-theme underline">
                    إعادة المحاولة
                  </button>
                )}
              </div>
            ) : (
              <div className="space-y-2">
                {visibleShippingMethods.map((method) => (
                  <ChoiceRow
                    key={method.code}
                    selected={selectedShippingCode === method.code}
                    disabled={!method.available}
                    title={method.name}
                    description={
                      method.available
                        ? `${method.eta_text}${method.insurance_text ? ` · ${method.insurance_text}` : ""}`
                        : method.unavailable_reason || "غير متاحة حالياً"
                    }
                    side={
                      !method.available
                        ? "غير متاح"
                        : selectedShippingCode === method.code && quote
                          ? money(quote.shipping_fee)
                          : "يُحدّد بعد التسعير"
                    }
                    onClick={() => {
                      if (method.available) {
                        setSelectedShippingCode(method.code);
                      }
                    }}
                  />
                ))}
              </div>
            )}
            {selectedShipping?.type === "pickup" &&
              selectedShipping.pickup_location && (
                <p className="mt-3 rounded-xl bg-bg px-4 py-3 text-xs leading-6 text-secondary">
                  {selectedShipping.pickup_location.name} —{" "}
                  {selectedShipping.pickup_location.address}
                  {selectedShipping.pickup_location.hours
                    ? ` · ${selectedShipping.pickup_location.hours}`
                    : ""}
                </p>
              )}
          </section>

          <section className="rounded-2xl border border-border p-4 sm:p-5">
            <h2 className="mb-4 text-base font-black text-textprimary">
              طريقة الدفع
            </h2>
            {loadingReferences ? (
              <p className="text-sm text-secondary" role="status">
                جاري تحميل طرق الدفع...
              </p>
            ) : (
              <>
                <div className="grid grid-cols-3 gap-2">
                  {displayedMethods.map((method) => {
                    const compatible =
                      method.available &&
                      (!selectedShipping ||
                        method.allowed_shipping_types.includes(
                          selectedShipping.type,
                        ));
                    return (
                      <button
                        key={method.code}
                        type="button"
                        disabled={!compatible}
                        aria-pressed={selectedPayment?.code === method.code}
                        onClick={() => {
                          setSelectedPaymentCode(method.code);
                          setSelectedChannelCode(
                            method.channels?.[0]?.code ?? "",
                          );
                        }}
                        className={`min-h-[72px] rounded-xl border px-3 py-3 text-sm font-bold transition ${
                          selectedPayment?.code === method.code
                            ? "border-primary bg-white text-textprimary"
                            : "border-transparent bg-bg text-secondary"
                        } disabled:cursor-not-allowed disabled:opacity-50`}>
                        <span className="block">{method.name}</span>
                        {!method.available && (
                          <span className="mt-1 block text-[10px] font-normal">
                            {method.unavailable_reason ||
                              "غير متاح حالياً"}
                          </span>
                        )}
                        {method.available && !compatible && (
                          <span className="mt-1 block text-[10px] font-normal">
                            غير متوافق مع طريقة الشحن
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
                {selectedPayment?.code === "transfer" &&
                  (selectedPayment.channels?.length ?? 0) > 0 && (
                    <div className="mt-4">
                      <label className="mb-2 block text-xs text-secondary">
                        قناة التحويل
                      </label>
                      <div className="flex flex-wrap gap-2">
                        {selectedPayment.channels?.map((channel) => (
                          <button
                            type="button"
                            key={channel.code}
                            aria-pressed={selectedChannelCode === channel.code}
                            onClick={() =>
                              setSelectedChannelCode(channel.code)
                            }
                            className={`rounded-full border px-4 py-2 text-xs font-bold ${
                              selectedChannelCode === channel.code
                                ? "border-primary bg-white text-textprimary"
                                : "border-transparent bg-bg text-secondary"
                            }`}>
                            {channel.name}
                          </button>
                        ))}
                      </div>
                      {selectedChannel && (
                        <TransferDetails channel={selectedChannel} />
                      )}
                    </div>
                  )}
              </>
            )}
          </section>

          <section className="rounded-2xl border border-border p-4 sm:p-5">
            <label className="flex cursor-pointer items-start gap-3 text-sm text-textprimary">
              <input
                type="checkbox"
                checked={termsAccepted}
                onChange={(event) => setTermsAccepted(event.target.checked)}
                className="mt-1 size-4 accent-primary"
              />
              <span>
                أوافق على{" "}
                <Link
                  href="/pages/terms"
                  className="font-bold text-theme underline">
                  الشروط والأحكام
                </Link>{" "}
                وسياسة الاستبدال والاسترجاع.
              </span>
            </label>
            <button
              type="submit"
              className="mt-4 rounded-xl bg-bg px-4 py-2 text-xs font-bold text-textprimary">
              مراجعة البيانات
            </button>
          </section>
        </form>

        <aside className="order-2 h-fit rounded-2xl border border-border p-4 sm:p-5 lg:sticky lg:top-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-black text-textprimary">
              ملخص الطلب
            </h2>
            <span className="text-xs text-secondary">
              {covertToArabicNumber(productCount)} قطع
            </span>
          </div>

          {cart.lock && (
            <div className="mb-4 hidden rounded-xl bg-[#DCA60D1A] px-3 py-2 text-xs lg:block">
              <p className="font-bold text-textprimary" aria-live="polite">
                {lockExpired
                  ? "انتهت مهلة تثبيت السعر، بنحدّث الأسعار"
                  : lockSecondsRemaining === null
                    ? "تعذر قراءة مهلة تثبيت السعر"
                    : `السعر مثبت لمدة ${formatLockCountdown(lockSecondsRemaining)}`}
              </p>
              <p className="mt-1 text-[10px] text-secondary">
                تثبيت السعر لا يعني حجز القطعة
              </p>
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

          <ul className="max-h-[320px] space-y-3 overflow-y-auto">
            {cart.lines.map((line) => (
              <li
                key={line.id}
                className="flex items-center gap-3 border-b border-border pb-3 last:border-0">
                <div className="relative size-12 shrink-0 overflow-hidden rounded-lg bg-bg">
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
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-bold text-textprimary">
                    {line.product.name}
                  </p>
                  <p className="mt-1 text-[10px] text-secondary">
                    عيار {covertToArabicNumber(line.karat)} ·{" "}
                    {covertToArabicNumber(line.gross_grams)} جم · الكمية{" "}
                    {covertToArabicNumber(line.qty)}
                  </p>
                </div>
                <p className="shrink-0 text-xs font-bold text-textprimary">
                  {money(line.line_total)}
                </p>
              </li>
            ))}
          </ul>

          <dl className="mt-3 space-y-2 border-t border-border pt-3 text-xs">
            <MoneyRow label="قيمة الذهب" value={quote?.gold_subtotal ?? cart.totals.gold_subtotal} />
            <MoneyRow label="المصنعية" value={quote?.making_subtotal ?? cart.totals.making_subtotal} />
            {cart.totals.stones_subtotal > 0 && (
              <MoneyRow
                label="قيمة الأحجار"
                value={quote?.stones_subtotal ?? cart.totals.stones_subtotal}
              />
            )}
            {cart.totals.discount_total > 0 && (
              <MoneyRow
                label="الخصم"
                value={quote?.discount_total ?? cart.totals.discount_total}
                isDiscount
              />
            )}
            <MoneyRow
              label="الشحن"
              value={quote?.shipping_fee ?? null}
            />
            <div className="flex items-center justify-between border-t border-border pt-3 text-base">
              <dt className="font-black text-textprimary">الإجمالي</dt>
              <dd className="font-black text-textprimary">
                {money(quote?.total ?? cart.totals.total)}
              </dd>
            </div>
            {quote && (
              <div className="flex items-center justify-between text-sm font-bold text-success">
                <dt>المبلغ المستحق</dt>
                <dd>{money(quote.amount_due)}</dd>
              </div>
            )}
          </dl>

          {quoteLoading && (
            <p className="mt-3 text-xs text-secondary" role="status">
              جاري احتساب الشحن والإجمالي من الخادم...
            </p>
          )}
          {quoteError && (
            <div className="mt-3 rounded-lg bg-red-50 p-3 text-xs text-red-700" role="alert">
              <p>{quoteError}</p>
              <button
                type="button"
                onClick={() => setQuoteRetry((retry) => retry + 1)}
                className="mt-2 font-bold underline">
                إعادة المحاولة
              </button>
            </div>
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
          <button
            type="button"
            disabled
            aria-disabled="true"
            className="mt-3 hidden w-full cursor-not-allowed rounded-xl bg-primary py-3 text-sm font-bold text-white opacity-60 lg:block">
            تأكيد الطلب (غير متاح حالياً)
          </button>
          <p className="mt-2 hidden text-center text-[10px] text-secondary lg:block">
            إتمام الطلب غير مفعّل حالياً. لم يتم إنشاء طلب أو تنفيذ دفع.
          </p>
        </aside>
      </div>
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-white px-5 py-3 shadow-[0_-8px_24px_rgba(42,33,26,0.08)] lg:hidden">
        <div className="mx-auto flex max-w-[600px] items-center gap-3">
          <div className="shrink-0">
            <p className="text-lg font-black text-textprimary">
              {money(quote?.total ?? cart.totals.total)}
            </p>
            <p className="text-[10px] text-secondary">شامل الشحن</p>
          </div>
          <button
            type="button"
            disabled
            aria-disabled="true"
            className="flex h-12 min-w-0 flex-1 items-center justify-center gap-2 rounded-xl bg-primary px-2 text-center text-xs font-bold text-white opacity-60">
            <LockKeyhole aria-hidden="true" size={16} />
            تأكيد الطلب والدفع
          </button>
        </div>
      </div>
    </main>
  );
}

function Field({
  label,
  required = false,
  value,
  error,
  onChange,
  onBlur,
  className,
  ...inputProps
}: {
  label: string;
  required?: boolean;
  value: string;
  error?: string | null;
  onChange: (value: string) => void;
  onBlur?: () => void;
  className: string;
} & Omit<InputHTMLAttributes<HTMLInputElement>, "value" | "onChange">) {
  const inputId =
    inputProps.id || `checkout-${inputProps.name || label.replace(/\s+/g, "-")}`;
  const errorId = `${inputId}-error`;
  return (
    <div>
      <label htmlFor={inputId} className="mb-1.5 block text-xs text-secondary">
        {label}
        {required && <span className="text-red-600"> *</span>}
      </label>
      <input
        {...inputProps}
        id={inputId}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onBlur={onBlur}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        required={required}
        className={`${className} ${error ? "border-red-500!" : ""}`}
      />
      {error && (
        <p id={errorId} className="mt-1 text-[11px] text-red-600" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

function SelectField({
  label,
  required = false,
  value,
  error,
  onChange,
  onBlur,
  className,
  options,
  disabled = false,
}: {
  label: string;
  required?: boolean;
  value: string;
  error?: string | null;
  onChange: (value: string) => void;
  onBlur?: () => void;
  className: string;
  options: { value: string; label: string }[];
  disabled?: boolean;
}) {
  const selectId = `checkout-${label.replace(/\s+/g, "-")}`;
  return (
    <div>
      <label htmlFor={selectId} className="mb-1.5 block text-xs text-secondary">
        {label}
        {required && <span className="text-red-600"> *</span>}
      </label>
      <select
        id={selectId}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onBlur={onBlur}
        disabled={disabled}
        aria-invalid={Boolean(error)}
        required={required}
        className={`${className} ${error ? "border-red-500!" : ""} disabled:opacity-60`}>
        <option value="">اختاري {label}</option>
        {options.map((option) => (
          <option value={option.value} key={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {error && (
        <p className="mt-1 text-[11px] text-red-600" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

function ChoiceRow({
  selected,
  disabled,
  title,
  description,
  side,
  onClick,
}: {
  selected: boolean;
  disabled: boolean;
  title: string;
  description: string;
  side: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      aria-pressed={selected}
      onClick={onClick}
      className={`flex w-full items-center justify-between gap-3 rounded-xl border px-3 py-3 text-start ${
        selected ? "border-primary bg-white" : "border-transparent bg-bg"
      } disabled:cursor-not-allowed disabled:opacity-50`}>
      <span className="flex min-w-0 items-center gap-3">
        <span
          aria-hidden="true"
          className={`size-4 shrink-0 rounded-full border ${
            selected ? "border-primary bg-primary shadow-[inset_0_0_0_4px_white]" : "border-secondary"
          }`}
        />
        <span className="min-w-0">
          <span className="block text-xs font-bold text-textprimary">
            {title}
          </span>
          <span className="mt-1 block text-[10px] text-secondary">
            {description}
          </span>
        </span>
      </span>
      <span className="shrink-0 text-[11px] font-bold text-success">{side}</span>
    </button>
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
    <ul className="mt-3 space-y-1 rounded-xl bg-bg p-3 text-xs text-secondary">
      {details.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  ) : null;
}

function MoneyRow({
  label,
  value,
  isDiscount = false,
}: {
  label: string;
  value: number | null;
  isDiscount?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <dt className="text-secondary">{label}</dt>
      <dd
        className={`font-bold ${
          isDiscount ? "text-success" : "text-textprimary"
        }`}>
        {value === null ? "يتحدد بعد اختيار الشحن" : money(value)}
      </dd>
    </div>
  );
}
