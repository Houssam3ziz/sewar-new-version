import type { HomeLink } from "@/interfaces/services/storefront";
import type { StoreConfig } from "@/interfaces/services/webApi";

/** The store has somewhere to visit: the home showroom block (`#showroom`) has content. */
export function storeHasShowroom(store: StoreConfig | null): boolean {
  return Boolean(store?.showrooms?.length || store?.address);
}

/**
 * Turns a GET /home `link` (WEB-API §10.1) into a site path.
 * `page` links go to `/pages/<slug>` only when that page is published (`pageSlugs`);
 * the conventional `showroom` page falls back to the home showroom block when `hasShowroom`.
 * Returns null when the link can't be followed (the CTA is then hidden).
 */
export function resolveHomeLink(
  link: HomeLink | null,
  { pageSlugs, hasShowroom }: { pageSlugs: string[]; hasShowroom: boolean },
): string | null {
  if (!link) return null;

  switch (link.type) {
    case "listing": {
      const params = new URLSearchParams();
      for (const [key, value] of Object.entries(link.query)) {
        if (Array.isArray(value)) {
          value.forEach((item) => params.append(`${key}[]`, String(item)));
        } else if (value !== null && value !== undefined && value !== "") {
          params.set(key, String(value));
        }
      }
      const query = params.toString();
      return query ? `/products?${query}` : "/products";
    }
    case "category":
      return `/products?${new URLSearchParams({ "category[]": link.target })}`;
    case "product":
      return `/products/${encodeURIComponent(link.target)}`;
    case "page":
      if (pageSlugs.includes(link.target)) {
        return `/pages/${encodeURIComponent(link.target)}`;
      }
      return link.target === "showroom" && hasShowroom ? "/#showroom" : null;
    case "url":
      return /^https?:\/\//.test(link.target) || (link.target.startsWith("/") && !link.target.startsWith("//"))
        ? link.target
        : null;
  }
}
