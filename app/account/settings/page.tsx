import type { Metadata } from "next";
import AccountSettings from "@/components/pages/account/settings";

export const metadata: Metadata = { title: "بياناتي", robots: { index: false, follow: false } };

export default function AccountSettingsPage() {
  return <AccountSettings />;
}
