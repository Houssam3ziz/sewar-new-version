import type { Metadata } from "next";
import AccountLayout from "@/components/account/AccountLayout";
import { getStoreOrNull } from "@/services/store";

export const metadata: Metadata = {
  title: "حسابي",
  robots: { index: false, follow: false },
};

export default async function Layout({ children }: { children: React.ReactNode }) {
  const store = await getStoreOrNull();
  return <AccountLayout wishlistEnabled={store?.features?.wishlist ?? false}>{children}</AccountLayout>;
}
