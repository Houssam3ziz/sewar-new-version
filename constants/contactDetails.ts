import type { StoreConfig } from "@/interfaces/services/webApi";

/** Link builders for the store's contact data (GET /store `contacts`, `social`, `showrooms`). */

export function getTelHref(phone: string | null | undefined): string | null {
  const number = phone?.replace(/[^\d+]/g, "");
  return number ? `tel:${number}` : null;
}

export function getMailtoHref(email: string | null | undefined): string | null {
  const address = email?.trim();
  return address && address.includes("@") ? `mailto:${address}` : null;
}

/**
 * wa.me needs the international number without "+" or "00". The stores are Egyptian
 * (EGP only), so a local mobile number "01xxxxxxxxx" gets the 20 country code.
 */
export function getWhatsappHref(whatsapp: string | null | undefined): string | null {
  let digits = whatsapp?.replace(/\D/g, "").replace(/^00/, "") ?? "";
  if (/^01\d{9}$/.test(digits)) digits = `2${digits}`;
  return digits ? `https://wa.me/${digits}` : null;
}

/** Only absolute http(s) URLs; anything else is dropped. */
export function getSafeHttpUrl(value: string | null | undefined): string | null {
  if (!value) return null;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:"
      ? url.toString()
      : null;
  } catch {
    return null;
  }
}

/** Google Maps link: exact pin when `geo` is set, otherwise a search for the address. */
export function getMapHref(
  geo: { lat: number; lng: number } | null | undefined,
  address?: string | null,
): string | null {
  const query = geo
    ? `${geo.lat},${geo.lng}`
    : address?.trim()
      ? address.trim()
      : null;
  return query
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`
    : null;
}

export type SocialNetwork = keyof StoreConfig["social"];

export const socialLabels: Record<SocialNetwork, string> = {
  facebook: "فيسبوك",
  instagram: "إنستجرام",
  tiktok: "تيك توك",
  youtube: "يوتيوب",
  x: "إكس",
};

/** The store's social accounts with a valid URL, in a fixed order. */
export function getSocialLinks(
  store: StoreConfig | null,
): { network: SocialNetwork; label: string; href: string }[] {
  if (!store?.social) return [];
  return (Object.keys(socialLabels) as SocialNetwork[]).flatMap((network) => {
    const href = getSafeHttpUrl(store.social[network]);
    return href ? [{ network, label: socialLabels[network], href }] : [];
  });
}
