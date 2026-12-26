import type { Metadata } from "next";
import { LoginPage } from "@/components/pages/auth";
import { getStoreOrNull } from "@/services/store";

export const metadata: Metadata = {
  title: "تسجيل الدخول",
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
    <LoginPage
      next={next}
      store={{
        logo: store?.logo?.dark || store?.logo?.light || "/logo.svg",
        priceLockMinutes: store?.price_lock_minutes ?? null,
        whatsapp: store?.contacts?.whatsapp ?? null,
      }}
    />
  );
}
