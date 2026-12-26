import type { Metadata } from "next";
import AccountAddresses from "@/components/pages/account/addresses";

export const metadata: Metadata = { title: "عناويني", robots: { index: false, follow: false } };

export default function AccountAddressesPage() {
  return <AccountAddresses />;
}
