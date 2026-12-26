import type { Metadata } from "next";
import AccountOrders from "@/components/pages/account/orders";

export const metadata: Metadata = { title: "طلباتي", robots: { index: false, follow: false } };

export default function AccountOrdersPage() {
  return <AccountOrders />;
}
