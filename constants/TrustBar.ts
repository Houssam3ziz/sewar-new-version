import type { StoreConfig, TrustBadge } from "@/interfaces/services/webApi";

export type TrustStripItem = StoreConfig["trust_items"][number];

/** Last fallback only, when the store sent neither `trust_items` nor `trust_badges`. No return-window claim. */
export const trustBar: TrustStripItem[] = [
  {
    icon: "hallmark",
    title: "مدموغ رسمياً",
    subtitle: "مصلحة الدمغة والموازين",
  },
  {
    icon: "shipping",
    title: "شحن مؤمَّن",
    subtitle: "لكل محافظات مصر",
  },
  {
    icon: "returns",
    title: "استرجاع واستبدال",
    subtitle: "حسب سياسة المتجر",
  },
  {
    icon: "secure",
    title: "دفع آمن",
    subtitle: "فيزا · انستا باي · عند الاستلام",
  },
];

/** `store.trust_badges` without the returns badge when the store turned returns off. */
export function getStoreTrustBadges(store: StoreConfig | null): TrustBadge[] {
  const badges = Array.isArray(store?.trust_badges) ? store.trust_badges : [];
  if (store?.returns?.enabled === false) {
    return badges.filter((badge) => badge.key !== "returns");
  }
  return badges;
}

/**
 * The trust strip (same rule as the backend `trustStripItems`, WEB-API GET /home `trust`):
 * `store.trust_items` when filled, else the enabled `trust_badges` as `{icon, title}`.
 * With `withDefault`, falls back to the static `trustBar` when both are empty.
 */
export function getTrustStripItems(
  store: StoreConfig | null,
  { withDefault = false }: { withDefault?: boolean } = {},
): TrustStripItem[] {
  const items = Array.isArray(store?.trust_items) ? store.trust_items : [];
  if (items.length > 0) return items;

  const badges: TrustStripItem[] = getStoreTrustBadges(store).map((badge) => ({
    icon: badge.icon,
    title: badge.label,
    subtitle: null,
  }));
  if (badges.length > 0 || !withDefault) return badges;

  return store?.returns?.enabled === false
    ? trustBar.filter((item) => item.icon !== "returns")
    : trustBar;
}
