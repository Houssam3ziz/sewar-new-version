"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Heart, MapPin, Timer, Truck, UserRound } from "lucide-react";
import { orderAccessKeyStorage, orderPath } from "@/services/orders";
import { container } from "./AccountLayout";

const AFTER_AUTH = encodeURIComponent("/account/orders");

/** /account for a guest: sign-in invitation + order lookup by number. */
export default function GuestAccount({ wishlistEnabled }: { wishlistEnabled: boolean }) {
  const router = useRouter();
  const [number, setNumber] = useState("");

  const benefits = [
    { icon: Timer, label: "السعر متثبّت" },
    { icon: MapPin, label: "عناوينك جاهزة" },
    ...(wishlistEnabled ? [{ icon: Heart, label: "المفضلة محفوظة" }] : []),
    { icon: Truck, label: "تتبع طلباتك" },
  ];

  // Same rules as the rest of the site: this device's stored access key opens
  // the order page; otherwise the existing tracking form asks for the last
  // 4 phone digits (POST /orders/track). No new access path.
  const track = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const value = number.trim().slice(0, 32);
    if (!value) return;
    router.push(orderAccessKeyStorage.get(value) ? orderPath(value) : `/track?number=${encodeURIComponent(value)}`);
  };

  return (
    <div dir="rtl" className="flex-1">
      <section className="bg-bg">
        <div className={`${container} py-6 sm:py-[34px]`}>
          <h1 className="text-[26px] font-bold leading-tight text-textprimary sm:text-[32px]">حسابي</h1>
          <p className="mt-1.5 text-[13px] text-secondary sm:text-sm">سجّل دخولك عشان تشوف طلباتك ومفضلتك</p>
        </div>
      </section>

      <div className={`${container} pb-12 pt-6 sm:pb-[72px] sm:pt-11`}>
        <div className="mx-auto max-w-[840px] space-y-5">
          <section className="rounded-[20px] border border-border bg-white px-4 py-8 text-center sm:px-10 sm:py-11">
            <span aria-hidden="true" className="mx-auto flex size-[104px] items-center justify-center rounded-full bg-primary/10">
              <span className="flex size-[74px] items-center justify-center rounded-full bg-primary/25 text-theme">
                <UserRound className="size-8" strokeWidth={1.5} />
              </span>
            </span>
            <h2 className="mt-6 text-2xl font-bold text-textprimary">مش مسجّل دخول</h2>
            <p className="mt-3 text-sm text-secondary">اعمل حساب أو سجّل دخولك عشان تتابع طلباتك وتحفظ عناوينك ومفضلتك.</p>

            <ul className={`mt-6 grid grid-cols-2 gap-2 sm:mt-[26px] sm:gap-3 ${benefits.length === 4 ? "sm:grid-cols-4" : "sm:grid-cols-3"}`}>
              {benefits.map(({ icon: Icon, label }) => (
                <li key={label} className="flex h-11 items-center gap-2 rounded-xl bg-bg px-2.5 text-[11px] font-bold text-textprimary sm:h-14 sm:gap-2.5 sm:px-4 sm:text-[13px]">
                  <span className="flex size-6 shrink-0 items-center justify-center rounded-lg bg-white text-theme sm:size-7">
                    <Icon className="size-3.5 sm:size-4" aria-hidden="true" />
                  </span>
                  {label}
                </li>
              ))}
            </ul>

            <div className="mt-5 grid gap-3 sm:mt-[26px] sm:grid-cols-2">
              <Link
                href={`/login?next=${AFTER_AUTH}`}
                className="flex h-14 items-center justify-center rounded-2xl bg-primary text-base font-bold text-white transition hover:bg-primary/90"
              >
                تسجيل الدخول
              </Link>
              <Link
                href={`/register?next=${AFTER_AUTH}`}
                className="flex h-14 items-center justify-center rounded-2xl bg-bg text-sm font-bold text-textprimary transition hover:bg-border/60"
              >
                حساب جديد
              </Link>
            </div>
          </section>

          <section className="flex flex-col gap-4 rounded-[20px] bg-bg p-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <div>
              <h2 className="text-base font-bold text-textprimary">طلبت من غير حساب؟</h2>
              <p className="mt-1.5 text-xs text-secondary">تقدر تتبع طلبك برقم الطلب اللي ظهرلك بعد ما طلبت</p>
            </div>
            <form onSubmit={track} className="flex gap-2.5">
              <label htmlFor="guest-order-number" className="sr-only">رقم الطلب</label>
              <input
                id="guest-order-number"
                value={number}
                onChange={(event) => setNumber(event.target.value)}
                maxLength={32}
                placeholder="رقم الطلب"
                autoComplete="off"
                className="h-12 min-w-0 flex-1 rounded-xl bg-white px-4 text-sm text-textprimary outline-none placeholder:text-secondary/70 focus:ring-2 focus:ring-primary/40 sm:w-[220px] sm:flex-none"
              />
              <button type="submit" className="h-12 shrink-0 rounded-xl bg-textprimary px-6 text-sm font-bold text-white transition hover:bg-textprimary/90">
                تتبع
              </button>
            </form>
          </section>
        </div>
      </div>
    </div>
  );
}
