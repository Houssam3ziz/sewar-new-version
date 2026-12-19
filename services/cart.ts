import {
  getStorefrontApiClient,
  StorefrontApiError,
} from "@/config/storefrontApiClient";
import type { Cart, CartResponse } from "@/interfaces/services/webApi";

const guestCartTokenStorageKey = "sewar-guest-cart-token";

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

async function requestCart(token: string | null): Promise<Cart> {
  const response = await getStorefrontApiClient().get<unknown>("cart", {
    headers: token ? { "X-Cart-Token": token } : undefined,
  });

  if (!isCartResponse(response.data)) {
    throw new StorefrontApiError({
      message: "Storefront API returned an invalid cart response.",
      status: response.status,
      responseBody: response.data,
    });
  }

  const responseToken = getResponseCartToken(
    response.headers["x-cart-token"],
  );
  const cartToken = responseToken ?? response.data.cart.token;

  if (cartToken !== null) {
    saveGuestCartToken(cartToken);
  }

  return response.data.cart;
}

export async function getCart(): Promise<Cart> {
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

export const guestCartTokenStorage = {
  clear: clearGuestCartToken,
  get: getStoredGuestCartToken,
};
