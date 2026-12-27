import type { Metadata } from "next";
import AccountOrders from "@/components/pages/account/orders";
import { getStoreOrNull } from "@/services/store";

export const metadata: Metadata = { title: "طلباتي", robots: { index: false, follow: false } };

export default async function AccountOrdersPage() {
  const store = await getStoreOrNull();
  return <AccountOrders reviewsEnabled={store?.features?.reviews ?? false} />;
}
