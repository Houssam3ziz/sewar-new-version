"use client";

import Image from "next/image";
import Link from "next/link";
import { useAuthStore } from "@/config/zustand/authStore";

/** Guest (or expired session) → /account guest card; signed in → /account/orders. */
export default function AccountLink({ compact = false }: { compact?: boolean }) {
  const customer = useAuthStore((state) => state.customer);
  return (
    <Link
      href={customer ? "/account/orders" : "/account"}
      aria-label={customer ? `حسابي: ${customer.name}` : "حسابي"}
      className={`relative flex items-center justify-center self-center bg-bg ${compact ? "size-10 rounded-full" : "h-11 w-11 rounded-[14px] p-2"}`}
    >
      <Image alt="" src="/icons/user.svg" width={compact ? 20 : 22} height={compact ? 20 : 22} />
      {customer && (
        <span aria-hidden="true" className="absolute end-1.5 top-1.5 size-2 rounded-full bg-success ring-2 ring-bg" />
      )}
    </Link>
  );
}
