import type { StorefrontProduct } from "@/interfaces/services/storefront";
import type { Envelope } from "@/interfaces/services/webApi";

/** GET /me/wishlist entry (WEB-API §10.9). A deleted product has `product.slug: null`. */
export interface WishlistEntry {
  product: StorefrontProduct;
  price_at_save: number;
  price_now: number | null;
  change_pct: number | null;
  saved_at: string;
}

export interface WishlistResponse extends Envelope {
  wishlist: WishlistEntry[];
  summary: { count: number; avg_change_pct: number | null };
  /** POST only: slugs the backend did not add. */
  skipped?: string[];
}
