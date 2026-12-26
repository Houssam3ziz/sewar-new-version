import type { Metadata } from "next";
import { RegisterPage } from "@/components/pages/auth";
import { getStoreOrNull } from "@/services/store";

export const metadata: Metadata = {
  title: "إنشاء حساب",
  robots: { index: false, follow: false },
};

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[] }>;
}) {
  const [store, params] = await Promise.all([getStoreOrNull(), searchParams]);
  const next = typeof params.next === "string" ? params.next : undefined;
  return (
    <RegisterPage
      next={next}
      store={{
        logo: store?.logo?.dark || store?.logo?.light || "/logo.svg",
        priceLockMinutes: store?.price_lock_minutes ?? null,
        whatsapp: store?.contacts?.whatsapp ?? null,
      }}
    />
  );
}
