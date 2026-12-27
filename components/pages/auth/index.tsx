"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent, type InputHTMLAttributes, type ReactNode } from "react";
import { BadgeCheck, CircleAlert, Eye, EyeOff, Loader2, PackageSearch, Phone, Timer } from "lucide-react";
import { StorefrontApiError } from "@/config/storefrontApiClient";
import { useAuthStore } from "@/config/zustand/authStore";
import { completeSignIn, signOut } from "@/hooks/authSession";
import { changePassword, login, register } from "@/services/auth";
import { covertToArabicNumber } from "@/utils/formatters";

export interface AuthStoreInfo {
  logo: string;
  priceLockMinutes: number | null;
  whatsapp: string | null;
}

type Errors = Partial<Record<"name" | "phone" | "email" | "password" | "confirm" | "terms" | "form", string>>;

// ── Validation (docs/WEB-API.md §10.7) ───────────────────────────────
/** Arabic-Indic digits → Latin; drops spaces / dashes; +20 / 0020 → 0. */
export function normalizePhone(value: string): string {
  const latin = value
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)))
    .replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)))
    .replace(/[\s-]/g, "");
  return latin.replace(/^(\+20|0020)/, "0");
}
export const phonePattern = /^01[0125]\d{8}$/;
export const phoneMessage = "اكتب رقم موبايل مصري صحيح (مثال: 01012345678).";
export const passwordRule = (value: string) =>
  value.length >= 8 && value.length <= 72 && /\p{L}/u.test(value) && /\d/.test(value);
export const passwordMessage = "كلمة المرور لازم تكون ٨ حروف على الأقل وفيها حرف ورقم.";

/** Server answer → Arabic messages under the matching inputs. */
function serverErrors(raw: unknown): Errors {
  if (!(raw instanceof StorefrontApiError)) return { form: "حصلت مشكلة. جرّب تاني." };
  if (raw.status === null) return { form: "تعذر الاتصال بالخادم. اتأكد من الإنترنت وجرّب تاني." };
  const first = (field: string) => raw.fieldErrors[field]?.[0];
  const errors: Errors = {
    name: first("name"),
    phone: first("phone"),
    email: first("email"),
    password: first("password") ?? first("current_password"),
    terms: first("terms_accepted"),
  };
  if (raw.code === "phone_already_registered") errors.phone = raw.message;
  else if (raw.code === "terms_not_accepted") errors.terms = raw.message;
  else if (raw.code === "current_password_incorrect") errors.form = raw.message;
  else if (!Object.values(errors).some(Boolean)) {
    // invalid_credentials, account_disabled, 429 …: the backend's Arabic text.
    errors.form =
      raw.status === 429 && raw.retryAfterSeconds
        ? `${raw.message} (جرّب بعد ${covertToArabicNumber(raw.retryAfterSeconds)} ثانية)`
        : raw.message;
  }
  return errors;
}

/** Only same-site paths: never an open redirect. */
function safeNext(next: string | undefined): string {
  return next && next.startsWith("/") && !next.startsWith("//") ? next : "/";
}

function whatsappLink(number: string | null): string | null {
  const digits = number?.replace(/\D/g, "");
  if (!digits) return null;
  return `https://wa.me/${digits.startsWith("0") ? `2${digits}` : digits}`;
}

// ── Login ────────────────────────────────────────────────────────────
export function LoginPage({ store, next }: { store: AuthStoreInfo; next?: string }) {
  const router = useRouter();
  const { status, customer } = useAuthStore();
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [errors, setErrors] = useState<Errors>({});
  const [pending, setPending] = useState(false);
  // Kept only in memory, to change a temporary password right after login.
  const [lastPassword, setLastPassword] = useState("");
  const forgot = whatsappLink(store.whatsapp);
  const destination = safeNext(next);

  useEffect(() => {
    if (status === "authenticated" && customer && !customer.must_change_password && next) {
      router.replace(destination);
    }
  }, [status, customer, next, destination, router]);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (pending) return;
    const normalized = normalizePhone(phone);
    const found: Errors = {};
    if (!phonePattern.test(normalized)) found.phone = phoneMessage;
    if (!password) found.password = "اكتب كلمة المرور.";
    setErrors(found);
    if (Object.keys(found).length) return;

    setPending(true);
    try {
      const response = await login({ phone: normalized, password, remember });
      // Before completeSignIn: the change form mounts as soon as the customer is set.
      if (response.auth.customer.must_change_password) setLastPassword(password);
      await completeSignIn(response);
      if (!response.auth.customer.must_change_password) router.replace(destination);
    } catch (raw) {
      setErrors(serverErrors(raw));
    } finally {
      setPending(false);
      setPassword("");
    }
  };

  if (status === "authenticated" && customer?.must_change_password) {
    return (
      <AuthShell store={store}>
        <ChangePasswordForm currentPassword={lastPassword} onDone={() => router.replace(destination)} />
      </AuthShell>
    );
  }

  if (status === "authenticated" && customer) {
    return (
      <AuthShell store={store}>
        <SignedInPanel name={customer.name} phone={customer.phone} />
      </AuthShell>
    );
  }

  return (
    <AuthShell store={store}>
      <Heading title="أهلاً بيك تاني" subtitle="سجّل دخولك عشان تكمل طلبك وتتابعه" />

      <div className="mb-5 grid grid-cols-2 gap-1 rounded-xl bg-bg p-1" role="tablist" aria-label="طريقة الدخول">
        <span role="tab" aria-selected="true" className="rounded-lg bg-white py-2.5 text-center text-xs font-bold text-textprimary shadow-sm">
          كلمة المرور
        </span>
        <span
          role="tab"
          aria-selected="false"
          aria-disabled="true"
          title="الدخول بكود على الموبايل مش متاح حالياً"
          className="cursor-not-allowed py-2.5 text-center text-xs text-secondary/70"
        >
          كود على الموبايل <span className="text-[10px]">(قريباً)</span>
        </span>
      </div>

      <form onSubmit={submit} noValidate className="space-y-4">
        <PhoneField value={phone} onChange={setPhone} error={errors.phone} autoComplete="username" />
        <PasswordField
          label="كلمة المرور"
          value={password}
          onChange={setPassword}
          error={errors.password}
          autoComplete="current-password"
          id="login-password"
        />

        <div className="flex items-center justify-between gap-3 text-xs">
          <label className="flex cursor-pointer items-center gap-2 text-secondary">
            <input
              type="checkbox"
              checked={remember}
              onChange={(event) => setRemember(event.target.checked)}
              className="size-4 cursor-pointer rounded accent-primary"
            />
            تذكرني
          </label>
          {forgot && (
            <a href={forgot} target="_blank" rel="noopener noreferrer" className="font-bold text-theme hover:underline">
              نسيت كلمة المرور؟
            </a>
          )}
        </div>

        <FormError message={errors.form} />
        <SubmitButton pending={pending} label="تسجيل الدخول" pendingLabel="جاري تسجيل الدخول..." />
      </form>

      <p className="mt-6 text-center text-xs text-secondary">
        لسه معندكش حساب؟{" "}
        <Link href={next ? `/register?next=${encodeURIComponent(destination)}` : "/register"} className="font-bold text-theme hover:underline">
          اعمل حساب دلوقتي
        </Link>
      </p>
    </AuthShell>
  );
}

// ── Register ─────────────────────────────────────────────────────────
export function RegisterPage({ store, next }: { store: AuthStoreInfo; next?: string }) {
  const router = useRouter();
  const { status, customer } = useAuthStore();
  const [form, setForm] = useState({ name: "", phone: "", email: "", password: "" });
  const [terms, setTerms] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [pending, setPending] = useState(false);
  const destination = safeNext(next);
  const set = (field: keyof typeof form) => (value: string) => setForm((current) => ({ ...current, [field]: value }));

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (pending) return;
    const name = form.name.trim();
    const phone = normalizePhone(form.phone);
    const email = form.email.trim();
    const found: Errors = {};
    if (name.length < 3 || name.length > 150) found.name = "اكتب اسمك بالكامل (٣ حروف على الأقل).";
    if (!phonePattern.test(phone)) found.phone = phoneMessage;
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) found.email = "اكتب بريد إلكتروني صحيح.";
    if (!passwordRule(form.password)) found.password = passwordMessage;
    if (!terms) found.terms = "لازم توافق على الشروط عشان تكمل.";
    setErrors(found);
    if (Object.keys(found).length) return;

    setPending(true);
    try {
      const response = await register({
        name,
        phone,
        ...(email ? { email } : {}),
        password: form.password,
        terms_accepted: true,
      });
      await completeSignIn(response);
      router.replace(destination);
    } catch (raw) {
      setErrors(serverErrors(raw));
    } finally {
      setPending(false);
    }
  };

  if (status === "authenticated" && customer && !pending) {
    return (
      <AuthShell store={store}>
        <SignedInPanel name={customer.name} phone={customer.phone} />
      </AuthShell>
    );
  }

  return (
    <AuthShell store={store}>
      <Heading title="اعمل حسابك في دقيقة" subtitle="سجّل بياناتك عشان تتابع طلباتك بسهولة" />

      <form onSubmit={submit} noValidate className="space-y-4">
        <TextField
          id="register-name"
          label="الاسم بالكامل"
          value={form.name}
          onChange={set("name")}
          error={errors.name}
          autoComplete="name"
          placeholder="اكتب اسمك"
        />
        <PhoneField value={form.phone} onChange={set("phone")} error={errors.phone} autoComplete="tel" />
        <TextField
          id="register-email"
          label="البريد الإلكتروني (اختياري)"
          value={form.email}
          onChange={set("email")}
          error={errors.email}
          type="email"
          dir="ltr"
          autoComplete="email"
          placeholder="name@example.com"
          className="text-end placeholder:text-end"
        />
        <PasswordField
          id="register-password"
          label="كلمة المرور"
          value={form.password}
          onChange={set("password")}
          error={errors.password}
          autoComplete="new-password"
          hint="٨ حروف على الأقل، وفيها رقم"
        />

        <div>
          <label className="flex cursor-pointer items-start gap-2 text-xs text-secondary">
            <input
              type="checkbox"
              checked={terms}
              onChange={(event) => setTerms(event.target.checked)}
              aria-invalid={Boolean(errors.terms)}
              className="mt-0.5 size-4 shrink-0 cursor-pointer rounded accent-primary"
            />
            موافق على شروط البيع وسياسة الخصوصية والاستبدال.
          </label>
          {errors.terms && <p className="mt-1.5 text-xs text-red-600">{errors.terms}</p>}
        </div>

        <FormError message={errors.form} />
        <SubmitButton pending={pending} label="إنشاء الحساب" pendingLabel="جاري إنشاء الحساب..." />
      </form>

      <p className="mt-6 text-center text-xs text-secondary">
        عندك حساب بالفعل؟{" "}
        <Link href={next ? `/login?next=${encodeURIComponent(destination)}` : "/login"} className="font-bold text-theme hover:underline">
          سجّل دخولك
        </Link>
      </p>
    </AuthShell>
  );
}

// ── Signed in / temporary password ───────────────────────────────────
function SignedInPanel({ name, phone }: { name: string; phone: string }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  return (
    <div>
      <Heading title={`أهلاً، ${name}`} subtitle="إنت مسجّل دخولك دلوقتي" />
      <p dir="ltr" className="mb-6 text-end text-sm font-bold text-textprimary">{phone}</p>
      <div className="space-y-3">
        <Link href="/" className="flex h-12 items-center justify-center rounded-xl bg-primary text-sm font-bold text-white hover:opacity-90">
          كمّل التسوق
        </Link>
        <button
          type="button"
          disabled={pending}
          onClick={async () => {
            setPending(true);
            await signOut();
            setPending(false);
            router.replace("/login");
          }}
          className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-bg text-sm font-bold text-textprimary hover:bg-border disabled:opacity-60"
        >
          {pending && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
          تسجيل الخروج
        </button>
      </div>
    </div>
  );
}

function ChangePasswordForm({ currentPassword, onDone }: { currentPassword: string; onDone: () => void }) {
  const [current, setCurrent] = useState(currentPassword);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [pending, setPending] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (pending) return;
    const found: Errors = {};
    if (!current) found.form = "اكتب كلمة المرور المؤقتة.";
    if (!passwordRule(password)) found.password = passwordMessage;
    else if (password !== confirm) found.confirm = "كلمتين المرور مش متطابقين.";
    setErrors(found);
    if (Object.keys(found).length) return;
    setPending(true);
    try {
      await changePassword(current, password);
      const { customer, setCustomer } = useAuthStore.getState();
      if (customer) setCustomer({ ...customer, must_change_password: false });
      onDone();
    } catch (raw) {
      setErrors(serverErrors(raw));
    } finally {
      setPending(false);
    }
  };

  return (
    <div>
      <Heading title="غيّر كلمة المرور" subtitle="كلمة المرور الحالية مؤقتة. اختار كلمة مرور جديدة قبل ما تكمل." />
      <form onSubmit={submit} noValidate className="space-y-4">
        {!currentPassword && (
          <PasswordField id="current-password" label="كلمة المرور المؤقتة" value={current} onChange={setCurrent} autoComplete="current-password" />
        )}
        <PasswordField id="new-password" label="كلمة المرور الجديدة" value={password} onChange={setPassword} error={errors.password} autoComplete="new-password" hint="٨ حروف على الأقل، وفيها رقم" />
        <PasswordField id="confirm-password" label="تأكيد كلمة المرور" value={confirm} onChange={setConfirm} error={errors.confirm} autoComplete="new-password" />
        <FormError message={errors.form} />
        <SubmitButton pending={pending} label="حفظ كلمة المرور" pendingLabel="جاري الحفظ..." />
      </form>
      <button type="button" onClick={() => void signOut()} className="mt-4 w-full text-center text-xs text-secondary hover:text-textprimary">
        تسجيل الخروج
      </button>
    </div>
  );
}

// ── Layout ───────────────────────────────────────────────────────────
function AuthShell({ store, children }: { store: AuthStoreInfo; children: ReactNode }) {
  const features = [
    { icon: PackageSearch, text: "تتبع طلبك خطوة بخطوة" },
    ...(store.priceLockMinutes
      ? [{ icon: Timer, text: `السعر متثبت ${covertToArabicNumber(store.priceLockMinutes)} دقيقة` }]
      : []),
    { icon: BadgeCheck, text: "شهادة دمغة مع كل قطعة" },
  ];
  return (
    <main dir="rtl" className="px-4 py-8 sm:px-8 lg:px-0 lg:py-0">
      {/* Design: the dark brand panel is flush with the left edge (620px), the form centred in the rest. */}
      <div className="grid items-stretch lg:grid-cols-[minmax(0,1fr)_minmax(0,620px)]">
        <section className="flex items-center justify-center py-2 lg:px-12 lg:py-16">
          <div className="w-full max-w-[440px]">{children}</div>
        </section>

        <aside className="relative hidden min-h-[640px] overflow-hidden bg-bDeep lg:flex lg:min-h-[835px] lg:flex-col lg:items-center lg:justify-center">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-16 -left-16 size-44 rounded-full bg-[radial-gradient(circle,rgba(220,166,13,0.45)_0%,rgba(220,166,13,0)_70%)]"
          />
          <Image src={store.logo} alt="" width={260} height={140} unoptimized className="h-auto w-[250px] object-contain" />
          <ul className="absolute bottom-12 end-14 space-y-4">
            {features.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-3 text-[13px] text-white/85">
                <span className="flex size-7 items-center justify-center rounded-lg bg-primary/15 text-primary">
                  <Icon className="size-4" aria-hidden="true" />
                </span>
                {text}
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </main>
  );
}

function Heading({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div className="mb-6">
      <h1 className="text-[28px] font-bold leading-tight text-textprimary sm:text-[30px]">{title}</h1>
      <p className="mt-2 text-[13px] text-secondary">{subtitle}</p>
    </div>
  );
}

export const inputClass =
  "h-12 w-full rounded-xl border border-transparent bg-bg px-4 text-sm font-bold text-textprimary outline-none transition placeholder:font-normal placeholder:text-secondary/80 focus:border-primary focus:bg-white aria-invalid:border-red-400";

export function FieldShell({ id, label, error, hint, children }: { id: string; label: string; error?: string; hint?: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-xs text-secondary">{label}</label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="mt-1.5 text-xs text-red-600">{error}</p>
      ) : hint ? (
        <p className="mt-1.5 text-[11px] text-secondary/80">{hint}</p>
      ) : null}
    </div>
  );
}

export function TextField({
  id, label, value, onChange, error, className = "", ...rest
}: { id: string; label: string; value: string; onChange: (value: string) => void; error?: string } & Omit<InputHTMLAttributes<HTMLInputElement>, "value" | "onChange" | "id">) {
  return (
    <FieldShell id={id} label={label} error={error}>
      <input
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        className={`${inputClass} ${className}`}
        {...rest}
      />
    </FieldShell>
  );
}

function PhoneField({ value, onChange, error, autoComplete }: { value: string; onChange: (value: string) => void; error?: string; autoComplete: string }) {
  const id = "auth-phone";
  return (
    <FieldShell id={id} label="رقم الموبايل" error={error}>
      <div className="relative">
        <input
          id={id}
          type="tel"
          inputMode="tel"
          dir="ltr"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          autoComplete={autoComplete}
          placeholder="01X XXXX XXXX"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          className={`${inputClass} ps-11 text-end placeholder:text-end`}
        />
        <Phone className="pointer-events-none absolute end-4 top-1/2 size-4 -translate-y-1/2 text-secondary" aria-hidden="true" />
      </div>
    </FieldShell>
  );
}

export function PasswordField({
  id, label, value, onChange, error, hint, autoComplete,
}: { id: string; label: string; value: string; onChange: (value: string) => void; error?: string; hint?: string; autoComplete: string }) {
  const [visible, setVisible] = useState(false);
  return (
    <FieldShell id={id} label={label} error={error} hint={hint}>
      <div className="relative">
        <input
          id={id}
          type={visible ? "text" : "password"}
          dir="ltr"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          autoComplete={autoComplete}
          placeholder="••••••••"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          className={`${inputClass} ps-11 text-end placeholder:text-end`}
        />
        <button
          type="button"
          onClick={() => setVisible((current) => !current)}
          aria-label={visible ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"}
          aria-pressed={visible}
          className="absolute end-3 top-1/2 flex size-7 -translate-y-1/2 items-center justify-center rounded-lg text-secondary hover:text-textprimary"
        >
          {visible ? <EyeOff className="size-4" aria-hidden="true" /> : <Eye className="size-4" aria-hidden="true" />}
        </button>
      </div>
    </FieldShell>
  );
}

export function FormError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p role="alert" className="flex items-start gap-2 rounded-xl bg-red-500/10 px-4 py-3 text-xs leading-5 text-red-700">
      <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      {message}
    </p>
  );
}

function SubmitButton({ pending, label, pendingLabel }: { pending: boolean; label: string; pendingLabel: string }) {
  return (
    <button
      type="submit"
      disabled={pending}
      className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary text-sm font-bold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
    >
      {pending && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
      {pending ? pendingLabel : label}
    </button>
  );
}
