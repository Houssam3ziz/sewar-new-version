import { getStorefrontApiClient, StorefrontApiError } from "@/config/storefrontApiClient";
import type { WishlistResponse } from "@/interfaces/services/wishlist";

function checked(data: Partial<WishlistResponse> | null, status: number): WishlistResponse {
  if (!Array.isArray(data?.wishlist)) {
    throw new StorefrontApiError({ message: "تعذر قراءة المفضلة الواردة من الخادم.", status, code: "invalid_wishlist_response" });
  }
  return data as WishlistResponse;
}

/** GET /me/wishlist — newest first, max 100, not paginated. */
export async function getWishlist(): Promise<WishlistResponse> {
  const response = await getStorefrontApiClient().get<WishlistResponse>("me/wishlist");
  return checked(response.data, response.status);
}

/** POST /me/wishlist {product_slugs} → the whole wishlist + `skipped`. */
export async function addToWishlist(slug: string): Promise<WishlistResponse> {
  const response = await getStorefrontApiClient().post<WishlistResponse>("me/wishlist", { product_slugs: [slug] });
  return checked(response.data, response.status);
}

/** DELETE /me/wishlist/{slug} → 204 (also when absent). */
export async function removeFromWishlist(slug: string): Promise<void> {
  await getStorefrontApiClient().delete(`me/wishlist/${encodeURIComponent(slug)}`);
}

/** DELETE /me/wishlist — clears all, 204 (WEB-API §10.9). */
export async function clearWishlist(): Promise<void> {
  await getStorefrontApiClient().delete("me/wishlist");
}
