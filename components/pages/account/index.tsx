"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CircleAlert, Loader2, RefreshCw } from "lucide-react";
import { formatMonth, toArabicDigits } from "@/components/account/AccountLayout";
import { visibleAccountNav } from "@/components/account/accountNav";
import { StorefrontApiError } from "@/config/storefrontApiClient";
import { useAuthStore } from "@/config/zustand/authStore";
import { getMe } from "@/services/auth";

type LoadState = { kind: "loading" } | { kind: "ready" } | { kind: "error"; message: string };

/** /account: profile from GET /me plus links to the sections. */
export default function AccountOverview({ wishlistEnabled }: { wishlistEnabled: boolean }) {
  const customer = useAuthStore((state) => state.customer);
  const [state, setState] = useState<LoadState>({ kind: "loading" });
  const [reload, setReload] = useState(0);

  useEffect(() => {
    let active = true;
    getMe()
      .then((fresh) => {
        if (!active) return;
        useAuthStore.getState().setCustomer(fresh); // fresh stats in the header too
        setState({ kind: "ready" });
      })
      .catch((error: unknown) => {
        if (!active) return;
        // 401 drops the token in the API client → the layout redirects to login.
        setState({
          kind: "error",
          message:
            error instanceof StorefrontApiError && error.status !== null
              ? error.message
              : "تعذر تحميل بيانات حسابك. اتأكد من الإنترنت وجرّب تاني.",
        });
      });
    return () => {
      active = false;
    };
  }, [reload]);

  const sections = visibleAccountNav({ wishlist: wishlistEnabled }).filter((item) => item.href !== "/account");

  return (
    <div className="space-y-5">
      <h2 className="text-[26px] font-bold text-textprimary">بياناتي</h2>

      <section className="rounded-[20px] border border-border bg-white p-5 sm:p-6">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h3 className="text-base font-bold text-textprimary">بياناتك</h3>
          {state.kind === "loading" && (
            <span className="flex items-center gap-1.5 text-xs text-secondary">
              <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
              جاري التحديث...
            </span>
          )}
        </div>

        {state.kind === "error" && (
          <div role="alert" className="mb-4 flex flex-wrap items-center gap-3 rounded-xl bg-red-500/10 px-4 py-3 text-xs text-red-700">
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

        {customer && (
          <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
            <Info label="الاسم" value={customer.name} />
            <Info label="رقم الموبايل" value={toArabicDigits(customer.phone)} ltr />
            <Info label="البريد الإلكتروني" value={customer.email} ltr empty="مش مضاف" />
            <Info label="عضو منذ" value={formatMonth(customer.member_since)} empty="—" />
          </dl>
        )}
      </section>

      <section aria-label="أقسام الحساب" className="grid gap-3 sm:grid-cols-2">
        {sections.map((item) => {
          const Icon = item.icon;
          const body = (
            <>
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-bg text-textprimary">
                <Icon className="size-5" aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-bold text-textprimary">{item.label}</span>
                <span className="mt-0.5 block text-xs text-secondary">{item.description}</span>
              </span>
              {!item.available && (
                <span className="rounded-full bg-bg px-2 py-0.5 text-[10px] text-secondary">قريباً</span>
              )}
            </>
          );
          return item.available ? (
            <Link key={item.href} href={item.href} className="flex items-center gap-3 rounded-2xl border border-border bg-white p-4 transition hover:border-primary/60">
              {body}
            </Link>
          ) : (
            <div key={item.href} aria-disabled="true" className="flex cursor-not-allowed items-center gap-3 rounded-2xl border border-border bg-white p-4 opacity-70">
              {body}
            </div>
          );
        })}
      </section>
    </div>
  );
}

function Info({ label, value, ltr, empty }: { label: string; value: string | null | undefined; ltr?: boolean; empty?: string }) {
  return (
    <div className="rounded-xl bg-bg px-4 py-3">
      <dt className="text-[11px] text-secondary">{label}</dt>
      <dd className={`mt-1 text-sm font-bold ${value ? "text-textprimary" : "font-normal text-secondary"}`}>
        {value ? <span dir={ltr ? "ltr" : undefined}>{value}</span> : empty}
      </dd>
    </div>
  );
}
