"use client";

import Image from "next/image";
import Link from "next/link";
import { useAuthStore } from "@/config/zustand/authStore";

/** Guest → /login; signed in → /login shows the account panel (name + logout). */
export default function AccountLink() {
  const customer = useAuthStore((state) => state.customer);
  return (
    <Link
      href="/login"
      aria-label={customer ? `حسابي: ${customer.name}` : "تسجيل الدخول"}
      className="relative rounded-2xl bg-bg p-2 self-center flex justify-center w-12 h-12"
    >
      <Image alt="" src="/icons/user.svg" width={22} height={22} />
      {customer && (
        <span aria-hidden="true" className="absolute end-1.5 top-1.5 size-2 rounded-full bg-success ring-2 ring-bg" />
      )}
    </Link>
  );
}
