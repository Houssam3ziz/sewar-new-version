import { Heart, MapPin, Package, UserRound, type LucideIcon } from "lucide-react";

export interface AccountNavItem {
  href: string;
  label: string;
  description: string;
  icon: LucideIcon;
  /** false until that section is built: shown as «قريباً», never linked. */
  available: boolean;
  /** Only when the store has the matching feature on. */
  feature?: "wishlist";
}

/**
 * One list for the sidebar, mobile tabs and overview quick links.
 * «الإشعارات» is in the design but the storefront API has no notifications
 * endpoint (WEB-API §16), so it is left out.
 */
export const accountNav: AccountNavItem[] = [
  { href: "/account/orders", label: "طلباتي", description: "تابع طلباتك وفواتيرك", icon: Package, available: true },
  { href: "/account/wishlist", label: "المفضلة", description: "القطع اللي حفظتها", icon: Heart, available: false, feature: "wishlist" },
  { href: "/account/addresses", label: "عناويني", description: "عناوين الشحن المحفوظة", icon: MapPin, available: false },
  { href: "/account/settings", label: "بياناتي", description: "بياناتك وكلمة المرور", icon: UserRound, available: true },
];

export function visibleAccountNav(features: { wishlist: boolean }): AccountNavItem[] {
  return accountNav.filter((item) => item.feature !== "wishlist" || features.wishlist);
}
