import type { Metadata } from "next";
import { notFound } from "next/navigation";
import AccountWishlist from "@/components/pages/account/wishlist";
import { getStoreOrNull } from "@/services/store";

export const metadata: Metadata = { title: "المفضلة", robots: { index: false, follow: false } };

export default async function AccountWishlistPage() {
  const store = await getStoreOrNull();
  // Every /me/wishlist call answers 403 while the feature is off: hide the page.
  if (!store?.features?.wishlist) notFound();
  return <AccountWishlist />;
}
