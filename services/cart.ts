import {
  getStorefrontApiClient,
  StorefrontApiError,
} from "@/config/storefrontApiClient";
import type { Cart, CartResponse } from "@/interfaces/services/webApi";
import type { AxiosResponse } from "axios";

const guestCartTokenStorageKey = "sewar-guest-cart-token";

export interface AddCartItemRequest {
  product_slug: string;
  qty?: number;
  options?: { size?: string };
}

export interface UpdateCartItemRequest {
  qty?: number;
  options?: { size?: string };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isCart(value: unknown): value is Cart {
  if (!isRecord(value) || !isRecord(value.totals)) return false;

  return (
    (value.token === null || typeof value.token === "string") &&
    typeof value.item_count === "number" &&
    Array.isArray(value.lines) &&
    typeof value.totals.item_count === "number" &&
    typeof value.totals.gold_subtotal === "number" &&
    typeof value.totals.making_subtotal === "number" &&
    typeof value.totals.stones_subtotal === "number" &&
    typeof value.totals.discount_total === "number" &&
    (typeof value.totals.shipping_fee === "number" ||
      value.totals.shipping_fee === null) &&
    typeof value.totals.total === "number" &&
    typeof value.can_checkout === "boolean"
  );
}

function isCartResponse(value: unknown): value is CartResponse {
  return (
    isRecord(value) &&
    typeof value.server_time === "string" &&
    isCart(value.cart)
  );
}

function isCartToken(value: string): boolean {
  return value.length === 40;
}

function getStoredGuestCartToken(): string | null {
  if (typeof window === "undefined") return null;

  const token = window.localStorage.getItem(guestCartTokenStorageKey);
  if (token === null) return null;

  if (!isCartToken(token)) {
    window.localStorage.removeItem(guestCartTokenStorageKey);
    return null;
  }

  return token;
}

function saveGuestCartToken(token: string): void {
  if (!isCartToken(token)) {
    throw new StorefrontApiError({
      message: "Storefront API returned an invalid guest cart token.",
    });
  }

  if (typeof window !== "undefined") {
    window.localStorage.setItem(guestCartTokenStorageKey, token);
  }
}

function clearGuestCartToken(expectedToken?: string): void {
  if (typeof window === "undefined") return;

  if (
    expectedToken !== undefined &&
    window.localStorage.getItem(guestCartTokenStorageKey) !== expectedToken
  ) {
    return;
  }

  window.localStorage.removeItem(guestCartTokenStorageKey);
}

function getResponseCartToken(value: unknown): string | null {
  if (typeof value === "string") return value;
  if (Array.isArray(value) && typeof value[0] === "string") return value[0];
  return null;
}

function getCartFromResponse(response: AxiosResponse<unknown>): CartResponse {
  const data = response.data;
  if (!isCartResponse(data)) {
    throw new StorefrontApiError({
      message: "Storefront API returned an invalid cart response.",
      status: response.status,
      responseBody: data,
    });
  }

  const responseToken = getResponseCartToken(response.headers["x-cart-token"]);
  const cartToken = responseToken ?? data.cart.token;

  if (cartToken !== null) {
    saveGuestCartToken(cartToken);
  }

  return data;
}

async function requestCart(token: string | null): Promise<CartResponse> {
  const response = await getStorefrontApiClient().get<unknown>("cart", {
    headers: token ? { "X-Cart-Token": token } : undefined,
  });

  return getCartFromResponse(response);
}

export async function getCart(): Promise<CartResponse> {
  const token = getStoredGuestCartToken();

  try {
    return await requestCart(token);
  } catch (error) {
    if (
      token !== null &&
      error instanceof StorefrontApiError &&
      error.status === 404 &&
      error.code === "cart_not_found"
    ) {
      clearGuestCartToken(token);
      return requestCart(null);
    }

    throw error;
  }
}

async function mutateCart(
  send: (token: string | null) => Promise<AxiosResponse<unknown>>,
  retryMissingGuestCart = false,
): Promise<CartResponse> {
  const token = getStoredGuestCartToken();

  try {
    return getCartFromResponse(await send(token));
  } catch (error) {
    const missingGuestCart =
      token !== null &&
      error instanceof StorefrontApiError &&
      error.status === 404 &&
      error.code === "cart_not_found";

    if (!missingGuestCart) throw error;

    clearGuestCartToken(token);
    if (!retryMissingGuestCart) throw error;

    return getCartFromResponse(await send(null));
  }
}

export function addCartItem(item: AddCartItemRequest): Promise<CartResponse> {
  return mutateCart(
    (token) =>
      getStorefrontApiClient().post<unknown>("cart/items", item, {
        headers: token ? { "X-Cart-Token": token } : undefined,
      }),
    true,
  );
}

export function updateCartItem(
  lineId: number,
  changes: UpdateCartItemRequest,
): Promise<CartResponse> {
  return mutateCart((token) =>
    getStorefrontApiClient().patch<unknown>(
      `cart/items/${encodeURIComponent(lineId)}`,
      changes,
      { headers: token ? { "X-Cart-Token": token } : undefined },
    ),
  );
}

export function removeCartItem(lineId: number): Promise<CartResponse> {
  return mutateCart((token) =>
    getStorefrontApiClient().delete<unknown>(
      `cart/items/${encodeURIComponent(lineId)}`,
      { headers: token ? { "X-Cart-Token": token } : undefined },
    ),
  );
}

export function renewCartLock(): Promise<CartResponse> {
  return mutateCart((token) =>
    getStorefrontApiClient().post<unknown>("cart/lock", undefined, {
      headers: token ? { "X-Cart-Token": token } : undefined,
    }),
  );
}

/** POST /cart/coupon — applies one coupon to the cart (WEB-API §10.3); returns the cart. */
export function applyCartCoupon(code: string): Promise<CartResponse> {
  return mutateCart((token) =>
    getStorefrontApiClient().post<unknown>(
      "cart/coupon",
      { code },
      { headers: token ? { "X-Cart-Token": token } : undefined },
    ),
  );
}

/** DELETE /cart/coupon — removes the cart's coupon (WEB-API §10.3); returns the cart. */
export function removeCartCoupon(): Promise<CartResponse> {
  return mutateCart((token) =>
    getStorefrontApiClient().delete<unknown>("cart/coupon", {
      headers: token ? { "X-Cart-Token": token } : undefined,
    }),
  );
}

export const guestCartTokenStorage = {
  clear: clearGuestCartToken,
  get: getStoredGuestCartToken,
};
