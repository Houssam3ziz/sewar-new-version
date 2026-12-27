"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { Loader2, LogOut } from "lucide-react";
import { useAuthStore } from "@/config/zustand/authStore";
import { signOut } from "@/hooks/authSession";
import type { Customer } from "@/interfaces/services/auth";
import { covertToArabicNumber } from "@/utils/formatters";
import { visibleAccountNav, type AccountNavItem } from "./accountNav";
import GuestAccount from "./GuestAccount";

export const container = "mx-auto w-full max-w-[1440px] px-4 sm:px-8 xl:px-20";

/** Shared shell for every /account page: header band, sidebar (desktop), tabs (mobile). */
export default function AccountLayout({
  wishlistEnabled,
  children,
}: {
  wishlistEnabled: boolean;
  children: ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { status, customer } = useAuthStore();
  const items = visibleAccountNav({ wishlist: wishlistEnabled });

  // Guests (and expired sessions) see the guest card at /account; deeper
  // account pages send them there. must_change_password is handled globally
  // by AuthStateSync (it sends the shopper to the change-password screen).
  useEffect(() => {
    if (status === "guest" && pathname !== "/account") router.replace("/account");
  }, [status, pathname, router]);

  if (status === "guest" && pathname === "/account") return <GuestAccount wishlistEnabled={wishlistEnabled} />;

  if (status !== "authenticated" || !customer || customer.must_change_password) {
    return <AccountLoading />;
  }

  return (
    <div dir="rtl" className="flex-1">
      <AccountHeader customer={customer} />
      <div className={`${container} pb-16 pt-6 lg:pb-[72px] lg:pt-8`}>
        <MobileAccountNav items={items} pathname={pathname} />
        <div className="grid gap-6 lg:grid-cols-[268px_minmax(0,1fr)] lg:gap-8">
          <AccountSidebar items={items} pathname={pathname} />
          <main className="min-w-0">{children}</main>
        </div>
      </div>
    </div>
  );
}

export function isActive(item: AccountNavItem, pathname: string): boolean {
  return item.href === "/account" ? pathname === "/account" : pathname.startsWith(item.href);
}

// ── Header band ──────────────────────────────────────────────────────
function AccountHeader({ customer }: { customer: Customer }) {
  const since = formatMonth(customer.member_since);
  const stats = customer.stats;
  return (
    <section className="bg-bg">
      <div className={`${container} flex flex-col gap-5 py-7 sm:py-9 lg:flex-row lg:items-center lg:justify-between`}>
        <div className="flex items-center gap-4">
          <span
            aria-hidden="true"
            className="flex size-14 shrink-0 items-center justify-center rounded-full bg-primary/20 text-2xl font-black text-theme sm:size-[66px] sm:text-[28px]"
          >
            {initial(customer.name)}
          </span>
          <div className="min-w-0">
            <h1 className="truncate text-[22px] font-bold text-textprimary sm:text-[26px]">{customer.name}</h1>
            <p className="mt-1 text-xs text-secondary">
              <span dir="ltr">{toArabicDigits(customer.phone)}</span>
              {since && <> · من أعضائنا منذ {since}</>}
            </p>
          </div>
        </div>

        {stats && (
          <dl className="grid w-full grid-cols-3 rounded-2xl border border-border bg-white px-2 py-3 sm:w-auto sm:min-w-[328px]">
            <Stat label="طلباتك" value={covertToArabicNumber(stats.orders_count)} />
            <Stat label="إجمالي مشترياتك" value={`${covertToArabicNumber(stats.total_spent)} ج.م`} divided />
            <Stat label="ذهب اشتريته" value={`${covertToArabicNumber(stats.grams_bought)} جم`} divided />
          </dl>
        )}
      </div>
    </section>
  );
}

function Stat({ label, value, divided }: { label: string; value: string; divided?: boolean }) {
  return (
    <div className={`flex flex-col items-center justify-center px-3 sm:px-5 ${divided ? "border-s border-border" : ""}`}>
      <dt className="order-last mt-1 text-[11px] text-secondary">{label}</dt>
      <dd className="whitespace-nowrap text-sm font-bold text-textprimary">{value}</dd>
    </div>
  );
}

// ── Navigation ───────────────────────────────────────────────────────
function useSignOut() {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const run = async () => {
    if (pending) return;
    setPending(true);
    await signOut(); // existing implementation: POST /auth/logout + local cleanup
    router.replace("/login");
  };
  return { pending, run };
}

function AccountSidebar({ items, pathname }: { items: AccountNavItem[]; pathname: string }) {
  const logout = useSignOut();
  return (
    <aside className="hidden self-start rounded-[20px] border border-border bg-white p-2.5 lg:block">
      <nav aria-label="حسابي">
        <ul className="space-y-1">
          {items.map((item) => (
            <li key={item.href}>
              <NavEntry item={item} active={isActive(item, pathname)} />
            </li>
          ))}
        </ul>
      </nav>
      <div className="mx-1 my-2.5 border-t border-border" />
      <button
        type="button"
        onClick={logout.run}
        disabled={logout.pending}
        className="flex h-[46px] w-full items-center gap-3 rounded-xl px-4 text-sm font-bold text-red-600 transition hover:bg-red-50 disabled:opacity-60"
      >
        {logout.pending ? <Loader2 className="size-[18px] animate-spin" aria-hidden="true" /> : <LogOut className="size-[18px] -scale-x-100" aria-hidden="true" />}
        تسجيل الخروج
      </button>
    </aside>
  );
}

function NavEntry({ item, active }: { item: AccountNavItem; active: boolean }) {
  const Icon = item.icon;
  const base = "flex h-[46px] items-center gap-3 rounded-xl px-4 text-sm transition";
  if (!item.available) {
    return (
      <span aria-disabled="true" className={`${base} cursor-not-allowed text-secondary/60`}>
        <Icon className="size-[18px]" aria-hidden="true" />
        {item.label}
        <span className="ms-auto rounded-full bg-bg px-2 py-0.5 text-[10px] text-secondary">قريباً</span>
      </span>
    );
  }
  return (
    <Link
      href={item.href}
      aria-current={active ? "page" : undefined}
      className={`${base} ${active ? "bg-bg font-bold text-textprimary" : "text-secondary hover:bg-bg/60 hover:text-textprimary"}`}
    >
      <Icon className={`size-[18px] ${active ? "text-primary" : ""}`} aria-hidden="true" />
      {item.label}
    </Link>
  );
}

/** Mobile / tablet: one scrollable row instead of the sidebar. */
function MobileAccountNav({ items, pathname }: { items: AccountNavItem[]; pathname: string }) {
  const logout = useSignOut();
  const pill = "flex h-10 shrink-0 items-center gap-2 rounded-full px-4 text-xs font-bold transition";
  return (
    <nav aria-label="حسابي" className="-mx-4 mb-5 overflow-x-auto px-4 sm:-mx-8 sm:px-8 lg:hidden">
      <ul className="flex w-max gap-2">
        {items.map((item) => {
          const Icon = item.icon;
          const active = isActive(item, pathname);
          return (
            <li key={item.href}>
              {item.available ? (
                <Link
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`${pill} ${active ? "bg-textprimary text-white" : "bg-bg text-secondary"}`}
                >
                  <Icon className="size-4" aria-hidden="true" />
                  {item.label}
                </Link>
              ) : (
                <span aria-disabled="true" className={`${pill} cursor-not-allowed bg-bg text-secondary/50`}>
                  <Icon className="size-4" aria-hidden="true" />
                  {item.label}
                </span>
              )}
            </li>
          );
        })}
        <li>
          <button type="button" onClick={logout.run} disabled={logout.pending} className={`${pill} bg-red-50 text-red-600 disabled:opacity-60`}>
            <LogOut className="size-4 -scale-x-100" aria-hidden="true" />
            تسجيل الخروج
          </button>
        </li>
      </ul>
    </nav>
  );
}

// ── States & helpers ─────────────────────────────────────────────────
function AccountLoading() {
  return (
    <div dir="rtl" className="flex-1" aria-busy="true">
      <section className="bg-bg">
        <div className={`${container} flex items-center gap-4 py-9`}>
          <div className="size-[66px] animate-pulse rounded-full bg-border/70" />
          <div className="space-y-2">
            <div className="h-6 w-44 animate-pulse rounded-lg bg-border/70" />
            <div className="h-3 w-56 animate-pulse rounded bg-border/70" />
          </div>
        </div>
      </section>
      <div className={`${container} flex items-center justify-center gap-2 py-16 text-sm text-secondary`}>
        <Loader2 className="size-4 animate-spin" aria-hidden="true" />
        جاري تحميل حسابك...
      </div>
    </div>
  );
}

export function initial(name: string): string {
  return Array.from(name.trim())[0] ?? "؟";
}

export function toArabicDigits(value: string): string {
  return value.replace(/\d/g, (digit) => "٠١٢٣٤٥٦٧٨٩"[Number(digit)]);
}

export function formatMonth(date: string | null | undefined): string | null {
  if (!date) return null;
  const parsed = new Date(`${date.slice(0, 10)}T12:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return null;
  return new Intl.DateTimeFormat("ar-EG", { month: "long", year: "numeric", timeZone: "Africa/Cairo" }).format(parsed);
}
