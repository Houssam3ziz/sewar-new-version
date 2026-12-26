"use client";

import { useEffect, useState, type FormEvent } from "react";
import { CircleAlert, CircleCheck, Loader2, MapPin, Pencil, Plus, RefreshCw, Trash2 } from "lucide-react";
import { toArabicDigits } from "@/components/account/AccountLayout";
import { FieldShell, FormError, TextField, inputClass, normalizePhone, phoneMessage, phonePattern } from "@/components/pages/auth";
import { StorefrontApiError } from "@/config/storefrontApiClient";
import { useAuthStore } from "@/config/zustand/authStore";
import type { Address, AddressInput } from "@/interfaces/services/addresses";
import type { Governorate } from "@/interfaces/services/checkout";
import { MAX_ADDRESSES, createAddress, deleteAddress, getAddresses, setDefaultAddress, updateAddress } from "@/services/addresses";
import { getShippingLocations } from "@/services/checkout";
import { covertToArabicNumber } from "@/utils/formatters";

type Errors = Partial<Record<keyof AddressInput | "form", string>>;
type Editing = null | "new" | number;
type ListState = { kind: "loading" } | { kind: "error"; message: string } | { kind: "ready"; addresses: Address[] };

const card = "rounded-[20px] border bg-white p-5 sm:p-6";
const pill = "flex h-9 items-center gap-1.5 rounded-full px-4 text-xs font-bold transition disabled:cursor-not-allowed disabled:opacity-60";

function message(raw: unknown, fallback = "حصلت مشكلة. جرّب تاني."): string {
  if (!(raw instanceof StorefrontApiError)) return fallback;
  if (raw.status === null) return "تعذر الاتصال بالخادم. اتأكد من الإنترنت وجرّب تاني.";
  return raw.status === 429 && raw.retryAfterSeconds
    ? `${raw.message} (جرّب بعد ${covertToArabicNumber(raw.retryAfterSeconds)} ثانية)`
    : raw.message;
}

/** /account/addresses («عناويني»): GET/POST/PATCH/DELETE /me/addresses (+ /default). */
export default function AccountAddresses() {
  const [state, setState] = useState<ListState>({ kind: "loading" });
  const [reload, setReload] = useState(0);
  const [editing, setEditing] = useState<Editing>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    getAddresses()
      .then((addresses) => active && setState({ kind: "ready", addresses }))
      // A 401 drops the token in the API client → the layout returns to /account.
      .catch((raw: unknown) => active && setState({ kind: "error", message: message(raw, "تعذر تحميل عناوينك.") }));
    return () => {
      active = false;
    };
  }, [reload]);

  /** Server is the source of truth: re-read after every change. */
  const refresh = async (note: string | null) => {
    try {
      setState({ kind: "ready", addresses: await getAddresses() });
      setNotice(note);
    } catch (raw) {
      setState({ kind: "error", message: message(raw, "تعذر تحميل عناوينك.") });
    }
  };

  const addresses = state.kind === "ready" ? state.addresses : [];
  const full = addresses.length >= MAX_ADDRESSES;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-[26px] font-bold text-textprimary">عناويني</h2>
        {state.kind === "ready" && editing !== "new" && (
          <button
            type="button"
            disabled={full}
            title={full ? `الحد الأقصى ${covertToArabicNumber(MAX_ADDRESSES)} عناوين` : undefined}
            onClick={() => {
              setNotice(null);
              setEditing("new");
            }}
            className="flex h-10 items-center gap-2 rounded-full bg-primary px-5 text-xs font-bold text-white transition hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Plus className="size-4" aria-hidden="true" />
            إضافة عنوان
          </button>
        )}
      </div>

      {full && <p className="text-xs text-secondary">وصلت للحد الأقصى ({covertToArabicNumber(MAX_ADDRESSES)} عناوين). احذف عنوان عشان تضيف واحد جديد.</p>}
      {notice && (
        <p role="status" className="flex items-center gap-2 rounded-xl bg-success/10 px-4 py-3 text-xs font-bold text-success">
          <CircleCheck className="size-4 shrink-0" aria-hidden="true" />
          {notice}
        </p>
      )}

      {state.kind === "loading" && (
        <div aria-busy="true" aria-label="جاري تحميل العناوين" className="space-y-3">
          {[0, 1].map((key) => (
            <div key={key} className="h-[150px] animate-pulse rounded-[20px] border border-border bg-bg/60" />
          ))}
        </div>
      )}

      {state.kind === "error" && (
        <div role="alert" className="flex flex-wrap items-center gap-3 rounded-2xl bg-red-500/10 px-5 py-4 text-sm text-red-700">
          <CircleAlert className="size-4 shrink-0" aria-hidden="true" />
          <span className="flex-1">{state.message}</span>
          <button
            type="button"
            onClick={() => {
              setState({ kind: "loading" });
              setReload((value) => value + 1);
            }}
            className="flex items-center gap-1.5 font-bold underline-offset-2 hover:underline"
          >
            <RefreshCw className="size-3.5" aria-hidden="true" />
            جرّب تاني
          </button>
        </div>
      )}

      {editing === "new" && (
        <AddressForm
          isFirst={addresses.length === 0}
          onCancel={() => setEditing(null)}
          onSaved={async () => {
            setEditing(null);
            await refresh("اتضاف العنوان.");
          }}
        />
      )}

      {state.kind === "ready" && addresses.length === 0 && editing !== "new" && (
        <div className="flex flex-col items-center rounded-[20px] border border-border bg-white px-6 py-14 text-center">
          <span className="flex size-14 items-center justify-center rounded-full bg-bg text-[#8a6a1c]">
            <MapPin className="size-6" aria-hidden="true" />
          </span>
          <p className="mt-4 text-base font-bold text-textprimary">لسه مضفتش أي عنوان.</p>
          <p className="mt-1.5 text-xs text-secondary">احفظ عنوانك عشان تطلب أسرع المرة الجاية.</p>
        </div>
      )}

      {state.kind === "ready" && addresses.length > 0 && (
        <ul className="space-y-3">
          {addresses.map((address) => (
            <li key={address.id}>
              {editing === address.id ? (
                <AddressForm
                  address={address}
                  isFirst={false}
                  onCancel={() => setEditing(null)}
                  onSaved={async () => {
                    setEditing(null);
                    await refresh("اتحفظ العنوان.");
                  }}
                />
              ) : (
                <AddressCard
                  address={address}
                  busy={editing !== null}
                  onEdit={() => {
                    setNotice(null);
                    setEditing(address.id);
                  }}
                  onChanged={refresh}
                  onDefault={(next) => {
                    setState({ kind: "ready", addresses: next });
                    setNotice("اتغيّر العنوان الافتراضي.");
                  }}
                />
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function AddressCard({
  address,
  busy,
  onEdit,
  onChanged,
  onDefault,
}: {
  address: Address;
  busy: boolean;
  onEdit: () => void;
  onChanged: (note: string | null) => Promise<void>;
  onDefault: (addresses: Address[]) => void;
}) {
  const [confirming, setConfirming] = useState(false);
  const [pending, setPending] = useState<null | "delete" | "default">(null);
  const [error, setError] = useState<string | null>(null);

  const run = async (kind: "delete" | "default") => {
    if (pending) return;
    setPending(kind);
    setError(null);
    try {
      if (kind === "delete") {
        await deleteAddress(address.id); // removed only after the server confirms
        await onChanged("اتحذف العنوان.");
      } else {
        onDefault(await setDefaultAddress(address.id));
      }
    } catch (raw) {
      setError(message(raw));
      // Gone on the server (404 address_not_found): re-read the list.
      if (raw instanceof StorefrontApiError && raw.code === "address_not_found") await onChanged(null);
    } finally {
      setPending(null);
      setConfirming(false);
    }
  };

  const area = [address.governorate, address.city, address.details].filter(Boolean).join(" — ");
  return (
    <article className={`${card} ${address.is_default ? "border-primary" : "border-border"}`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2">
          <MapPin className="size-[18px] shrink-0 text-[#8a6a1c]" aria-hidden="true" />
          <h3 className="truncate text-lg font-bold text-textprimary">{address.label}</h3>
          {address.is_default && (
            <span className="shrink-0 rounded-full bg-primary px-3 py-1 text-[11px] font-bold text-white">العنوان الافتراضي</span>
          )}
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={onEdit} disabled={busy || pending !== null} className={`${pill} bg-bg text-textprimary hover:bg-border/60`}>
            <Pencil className="size-3.5" aria-hidden="true" />
            تعديل
          </button>
          <button type="button" onClick={() => setConfirming(true)} disabled={busy || pending !== null || confirming} className={`${pill} bg-red-500/10 text-red-600 hover:bg-red-500/15`}>
            <Trash2 className="size-3.5" aria-hidden="true" />
            حذف
          </button>
        </div>
      </div>

      <p className="mt-4 text-sm font-bold text-textprimary">
        {address.recipient_name} · <span dir="ltr">{toArabicDigits(address.recipient_phone)}</span>
      </p>
      <p className="mt-1.5 text-xs leading-6 text-secondary">{area}</p>
      {address.landmark && <p className="mt-1 text-[11px] text-secondary/70">علامة مميزة: {address.landmark}</p>}

      {confirming && (
        <div role="alertdialog" aria-label="تأكيد الحذف" className="mt-4 flex flex-wrap items-center gap-3 rounded-xl bg-red-500/5 px-4 py-3">
          <p className="flex-1 text-xs font-bold text-red-700">
            متأكد إنك عايز تحذف «{address.label}»؟{address.is_default ? " هنخلّي أحدث عنوان تاني هو الافتراضي." : ""}
          </p>
          <button type="button" onClick={() => void run("delete")} disabled={pending !== null} className={`${pill} bg-red-600 text-white hover:bg-red-700`}>
            {pending === "delete" && <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />}
            أيوه، احذف
          </button>
          <button type="button" onClick={() => setConfirming(false)} disabled={pending !== null} className={`${pill} bg-white text-textprimary`}>
            إلغاء
          </button>
        </div>
      )}
      {error && (
        <p role="alert" className="mt-3 text-xs text-red-600">
          {error}
        </p>
      )}

      {!address.is_default && (
        <div className="mt-4 border-t border-border pt-4">
          <button
            type="button"
            onClick={() => void run("default")}
            disabled={busy || pending !== null}
            className="flex items-center gap-2 text-xs font-bold text-[#8a6a1c] transition hover:text-textprimary disabled:opacity-60"
          >
            {pending === "default" ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <CircleCheck className="size-4" aria-hidden="true" />}
            اجعله العنوان الافتراضي
          </button>
        </div>
      )}
    </article>
  );
}

// ── Add / edit form ──────────────────────────────────────────────────
function AddressForm({ address, isFirst, onCancel, onSaved }: { address?: Address; isFirst: boolean; onCancel: () => void; onSaved: () => Promise<void> }) {
  const customer = useAuthStore((state) => state.customer);
  const [governorates, setGovernorates] = useState<Governorate[] | null>(null);
  const [locationsError, setLocationsError] = useState<string | null>(null);
  const [locationsReload, setLocationsReload] = useState(0);
  const [values, setValues] = useState({
    label: address?.label ?? "",
    recipient_name: address?.recipient_name ?? customer?.name ?? "",
    recipient_phone: address?.recipient_phone ?? customer?.phone ?? "",
    governorate_code: address?.governorate_code ?? "",
    city_code: address?.city_code ?? "",
    details: address?.details ?? "",
    landmark: address?.landmark ?? "",
    is_default: false,
  });
  const [errors, setErrors] = useState<Errors>({});
  const [pending, setPending] = useState(false);

  useEffect(() => {
    let active = true;
    getShippingLocations()
      .then((data) => active && setGovernorates(data.governorates))
      .catch((raw: unknown) => active && setLocationsError(message(raw, "تعذر تحميل المحافظات.")));
    return () => {
      active = false;
    };
  }, [locationsReload]);

  const set = <K extends keyof typeof values>(key: K, value: (typeof values)[K]) => setValues((current) => ({ ...current, [key]: value }));
  const governorate = governorates?.find((item) => item.code.toUpperCase() === values.governorate_code.toUpperCase());
  const cities = governorate?.cities ?? [];

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (pending) return;
    const label = values.label.trim();
    const name = values.recipient_name.trim();
    const phone = normalizePhone(values.recipient_phone);
    const details = values.details.trim();
    const landmark = values.landmark.trim();
    // Rules from WEB-API §10.8 (POST /me/addresses).
    const found: Errors = {};
    if (!label) found.label = "اكتب اسم للعنوان (مثلاً: البيت).";
    else if (label.length > 40) found.label = "اسم العنوان لازم يكون ٤٠ حرف أو أقل.";
    if (name.length < 2 || name.length > 150) found.recipient_name = "اسم المستلم لازم يكون من ٢ لـ ١٥٠ حرف.";
    if (!phonePattern.test(phone)) found.recipient_phone = phoneMessage;
    if (!values.governorate_code) found.governorate_code = "اختار المحافظة.";
    if (details.length < 10 || details.length > 500) found.details = "اكتب العنوان بالتفصيل (من ١٠ لـ ٥٠٠ حرف).";
    if (landmark.length > 190) found.landmark = "العلامة المميزة لازم تكون ١٩٠ حرف أو أقل.";
    setErrors(found);
    if (Object.keys(found).length) return;

    const input: AddressInput = {
      label,
      recipient_name: name,
      recipient_phone: phone,
      governorate_code: values.governorate_code,
      details,
      ...(values.city_code ? { city_code: values.city_code } : {}),
      ...(landmark ? { landmark } : {}),
      ...(values.is_default ? { is_default: true } : {}),
    };

    let request: Promise<unknown>;
    if (address) {
      // PATCH: only what changed; a cleared optional field is sent as null.
      const changes: Partial<AddressInput> = {};
      const original = { ...address, city_code: address.city_code ?? "", landmark: address.landmark ?? "" };
      for (const key of ["label", "recipient_name", "recipient_phone", "governorate_code", "details"] as const) {
        if (input[key] !== original[key]) changes[key] = input[key];
      }
      if (values.city_code !== original.city_code) changes.city_code = values.city_code || null;
      if (landmark !== original.landmark) changes.landmark = landmark || null;
      if (values.is_default) changes.is_default = true;
      if (!Object.keys(changes).length) {
        onCancel();
        return;
      }
      request = updateAddress(address.id, changes);
    } else {
      request = createAddress(input);
    }

    setPending(true);
    try {
      await request;
      await onSaved();
    } catch (raw) {
      const next: Errors = {};
      if (raw instanceof StorefrontApiError) {
        for (const key of ["label", "recipient_name", "recipient_phone", "governorate_code", "city_code", "details", "landmark", "is_default"] as const) {
          const text = raw.fieldErrors[key]?.[0];
          if (text) next[key] = text;
        }
      }
      if (!Object.keys(next).length) next.form = message(raw);
      setErrors(next);
      setPending(false);
    }
  };

  const select = `${inputClass} appearance-none`;
  return (
    <section className={`${card} border-primary`} aria-label={address ? "تعديل العنوان" : "إضافة عنوان"}>
      <h3 className="mb-5 text-base font-bold text-textprimary">{address ? `تعديل «${address.label}»` : "عنوان جديد"}</h3>
      <form onSubmit={submit} noValidate className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField id="address-label" label="اسم العنوان" value={values.label} onChange={(v) => set("label", v)} error={errors.label} maxLength={40} placeholder="البيت، الشغل..." />
          <TextField id="address-recipient-name" label="اسم المستلم" value={values.recipient_name} onChange={(v) => set("recipient_name", v)} error={errors.recipient_name} maxLength={150} autoComplete="name" />
          <TextField id="address-recipient-phone" label="موبايل المستلم" type="tel" inputMode="tel" dir="ltr" value={values.recipient_phone} onChange={(v) => set("recipient_phone", v)} error={errors.recipient_phone} autoComplete="tel" className="text-end" />
          <FieldShell id="address-governorate" label="المحافظة" error={errors.governorate_code ?? locationsError ?? undefined}>
            <select
              id="address-governorate"
              value={values.governorate_code}
              onChange={(event) => setValues((current) => ({ ...current, governorate_code: event.target.value, city_code: "" }))}
              disabled={!governorates}
              aria-invalid={Boolean(errors.governorate_code)}
              className={select}
            >
              <option value="">{governorates ? "اختار المحافظة" : locationsError ? "—" : "جاري التحميل..."}</option>
              {governorates?.map((item) => (
                <option key={item.code} value={item.code}>
                  {item.name}
                  {item.served ? "" : " (مفيش توصيل للبيت حالياً)"}
                </option>
              ))}
            </select>
          </FieldShell>
          {cities.length > 0 && (
            <FieldShell id="address-city" label="المدينة / المنطقة (اختياري)" error={errors.city_code}>
              <select id="address-city" value={values.city_code} onChange={(event) => set("city_code", event.target.value)} aria-invalid={Boolean(errors.city_code)} className={select}>
                <option value="">اختار المنطقة</option>
                {cities.map((city) => (
                  <option key={city.code} value={city.code}>
                    {city.name}
                  </option>
                ))}
              </select>
            </FieldShell>
          )}
          <TextField id="address-landmark" label="علامة مميزة (اختياري)" value={values.landmark} onChange={(v) => set("landmark", v)} error={errors.landmark} maxLength={190} />
        </div>
        <FieldShell id="address-details" label="العنوان بالتفصيل" error={errors.details}>
          <textarea
            id="address-details"
            value={values.details}
            onChange={(event) => set("details", event.target.value)}
            maxLength={500}
            rows={3}
            placeholder="الشارع، رقم العمارة، الدور، الشقة"
            aria-invalid={Boolean(errors.details)}
            aria-describedby={errors.details ? "address-details-error" : undefined}
            className={`${inputClass} h-auto py-3 leading-6`}
          />
        </FieldShell>
        {locationsError && (
          <button type="button" onClick={() => { setLocationsError(null); setLocationsReload((v) => v + 1); }} className="text-xs font-bold text-[#8a6a1c] underline-offset-2 hover:underline">
            إعادة تحميل المحافظات
          </button>
        )}
        {!isFirst && !address?.is_default && (
          <label className="flex items-center gap-2 text-xs font-bold text-textprimary">
            <input type="checkbox" checked={values.is_default} onChange={(event) => set("is_default", event.target.checked)} className="size-4 accent-[#dca60d]" />
            اجعله العنوان الافتراضي
          </label>
        )}
        <FormError message={errors.form} />
        <div className="flex flex-wrap gap-2">
          <button type="submit" disabled={pending || !governorates} className="flex h-11 items-center gap-2 rounded-xl bg-primary px-6 text-sm font-bold text-white transition hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-60">
            {pending && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
            {pending ? "جاري الحفظ..." : address ? "حفظ التعديلات" : "حفظ العنوان"}
          </button>
          <button type="button" onClick={onCancel} disabled={pending} className="h-11 rounded-xl bg-bg px-6 text-sm font-bold text-textprimary transition hover:bg-border/60 disabled:opacity-60">
            إلغاء
          </button>
        </div>
      </form>
    </section>
  );
}
