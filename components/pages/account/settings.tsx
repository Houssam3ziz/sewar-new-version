"use client";

import { useEffect, useState, type FormEvent } from "react";
import { CircleCheck, Loader2 } from "lucide-react";
import { toArabicDigits } from "@/components/account/AccountLayout";
import { FieldShell, FormError, PasswordField, TextField, inputClass, passwordMessage, passwordRule } from "@/components/pages/auth";
import { StorefrontApiError } from "@/config/storefrontApiClient";
import { useAuthStore } from "@/config/zustand/authStore";
import type { Customer } from "@/interfaces/services/auth";
import { changePassword, getMe, updateProfile } from "@/services/auth";
import { covertToArabicNumber } from "@/utils/formatters";

type Errors = Partial<Record<string, string>>;

/** Backend answer → Arabic messages under the matching inputs (validation 422 has `errors{}`). */
function apiErrors(raw: unknown, fields: string[], map: Record<string, string> = {}): Errors {
  if (!(raw instanceof StorefrontApiError)) return { form: "حصلت مشكلة. جرّب تاني." };
  if (raw.status === null) return { form: "تعذر الاتصال بالخادم. اتأكد من الإنترنت وجرّب تاني." };
  const errors: Errors = {};
  for (const field of fields) {
    const message = raw.fieldErrors[field]?.[0];
    if (message) errors[map[field] ?? field] = message;
  }
  if (!Object.keys(errors).length) {
    errors.form =
      raw.status === 429 && raw.retryAfterSeconds
        ? `${raw.message} (جرّب بعد ${covertToArabicNumber(raw.retryAfterSeconds)} ثانية)`
        : raw.message;
  }
  return errors;
}

const card = "rounded-[20px] border border-border bg-white p-5 sm:p-6";

/** /account/settings («بياناتي»): PATCH /me + PUT /me/password. */
export default function AccountSettings() {
  const customer = useAuthStore((state) => state.customer);
  const [saved, setSaved] = useState(false);

  // Fresh profile on open (the header shares the same store).
  useEffect(() => {
    getMe().then((fresh) => useAuthStore.getState().setCustomer(fresh)).catch(() => undefined);
  }, []);

  if (!customer) return null; // AccountLayout renders only for a signed-in customer
  return (
    <div className="space-y-5">
      <ProfileForm key={`${customer.id}:${customer.name}:${customer.email}:${customer.birth_date}`} customer={customer} saved={saved} onSaved={setSaved} />
      <PasswordForm />
    </div>
  );
}

function ProfileForm({ customer, saved, onSaved }: { customer: Customer; saved: boolean; onSaved: (saved: boolean) => void }) {
  const [name, setName] = useState(customer.name);
  const [email, setEmail] = useState(customer.email ?? "");
  const [birthDate, setBirthDate] = useState(customer.birth_date ?? "");
  const [errors, setErrors] = useState<Errors>({});
  const [pending, setPending] = useState(false);

  const changes: Partial<{ name: string; email: string | null; birth_date: string | null }> = {};
  if (name.trim() !== customer.name) changes.name = name.trim();
  if ((email.trim() || null) !== customer.email) changes.email = email.trim() || null;
  if ((birthDate || null) !== customer.birth_date) changes.birth_date = birthDate || null;
  const dirty = Object.keys(changes).length > 0;

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (pending || !dirty) return;
    const found: Errors = {};
    const trimmed = name.trim().length;
    if (trimmed < 3 || trimmed > 150) found.name = "الاسم لازم يكون من ٣ لـ ١٥٠ حرف.";
    if (changes.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(changes.email)) found.email = "اكتب بريد إلكتروني صحيح.";
    setErrors(found);
    onSaved(false);
    if (Object.keys(found).length) return;
    setPending(true);
    try {
      const updated = await updateProfile(changes);
      const { setCustomer } = useAuthStore.getState();
      setCustomer(updated);
      setCustomer(await getMe().catch(() => updated));
      onSaved(true); // the form remounts with the saved values (key)
    } catch (raw) {
      setErrors(apiErrors(raw, ["name", "email", "birth_date"]));
    } finally {
      setPending(false);
    }
  };

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-[26px] font-bold text-textprimary">بياناتي</h2>
        <button
          type="submit"
          form="profile-form"
          disabled={pending || !dirty}
          className="flex h-10 items-center gap-2 rounded-full bg-primary px-6 text-xs font-bold text-white transition hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {pending && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
          {pending ? "جاري الحفظ..." : "حفظ التعديلات"}
        </button>
      </div>

      <section className={card}>
        <h3 className="mb-5 text-base font-bold text-textprimary">البيانات الشخصية</h3>
        <form id="profile-form" onSubmit={submit} noValidate className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField id="profile-name" label="الاسم بالكامل" value={name} onChange={setName} error={errors.name} autoComplete="name" maxLength={150} />
            <FieldShell id="profile-phone" label="رقم الموبايل">
              <div className="relative">
                <input id="profile-phone" value={toArabicDigits(customer.phone)} readOnly dir="ltr" className={`${inputClass} cursor-default text-end focus:border-transparent focus:bg-bg`} />
                {customer.phone_verified && (
                  <span className="absolute end-3 top-1/2 -translate-y-1/2 rounded-full bg-success/10 px-2.5 py-1 text-[11px] font-bold text-success">موثّق</span>
                )}
              </div>
            </FieldShell>
            <TextField id="profile-email" label="البريد الإلكتروني" type="email" dir="ltr" value={email} onChange={setEmail} error={errors.email} autoComplete="email" maxLength={190} placeholder="اختياري" className="text-end placeholder:text-end" />
            <TextField id="profile-birth-date" label="تاريخ الميلاد (اختياري)" type="date" dir="ltr" value={birthDate} onChange={setBirthDate} error={errors.birth_date} autoComplete="bday" className="text-end" />
          </div>
          <p className="text-[11px] text-secondary/80">بنستخدم تاريخ الميلاد عشان نبعتلك عرض في عيد ميلادك — مش إجباري.</p>
          <FormError message={errors.form} />
          {saved && !dirty && <Success message="اتحفظت التعديلات." />}
        </form>
      </section>
    </>
  );
}

function PasswordForm() {
  const [current, setCurrent] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [pending, setPending] = useState(false);
  const [done, setDone] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (pending) return;
    const found: Errors = {};
    if (!current) found.current = "اكتب كلمة المرور الحالية.";
    if (!passwordRule(password)) found.password = passwordMessage;
    else if (password !== confirm) found.confirm = "كلمتين المرور مش متطابقين.";
    setErrors(found);
    setDone(false);
    if (Object.keys(found).length) return;
    setPending(true);
    try {
      await changePassword(current, password);
      setCurrent("");
      setPassword("");
      setConfirm("");
      setDone(true);
    } catch (raw) {
      const mapped = apiErrors(raw, ["current_password", "password"], { current_password: "current" });
      if (raw instanceof StorefrontApiError && raw.code === "current_password_incorrect") {
        setErrors({ current: raw.message });
      } else setErrors(mapped);
    } finally {
      setPending(false);
    }
  };

  return (
    <section className={card}>
      <h3 className="mb-5 text-base font-bold text-textprimary">كلمة المرور</h3>
      <form onSubmit={submit} noValidate className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <PasswordField id="settings-current-password" label="كلمة المرور الحالية" value={current} onChange={setCurrent} error={errors.current} autoComplete="current-password" />
          <PasswordField id="settings-new-password" label="كلمة المرور الجديدة" value={password} onChange={setPassword} error={errors.password} autoComplete="new-password" hint="٨ حروف على الأقل، وفيها حرف ورقم" />
          <PasswordField id="settings-confirm-password" label="تأكيد كلمة المرور الجديدة" value={confirm} onChange={setConfirm} error={errors.confirm} autoComplete="new-password" />
        </div>
        <FormError message={errors.form} />
        {done && <Success message="اتغيرت كلمة المرور. الأجهزة التانية اتسجل خروجها." />}
        <button
          type="submit"
          disabled={pending}
          className="flex h-12 items-center gap-2 rounded-xl bg-bg px-6 text-sm font-bold text-textprimary transition hover:bg-border/60 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {pending && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
          {pending ? "جاري التغيير..." : "تغيير كلمة المرور"}
        </button>
      </form>
    </section>
  );
}

function Success({ message }: { message: string }) {
  return (
    <p role="status" className="flex items-center gap-2 rounded-xl bg-success/10 px-4 py-3 text-xs font-bold text-success">
      <CircleCheck className="size-4 shrink-0" aria-hidden="true" />
      {message}
    </p>
  );
}
