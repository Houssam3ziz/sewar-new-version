"use client";

import { useCartStore } from "@/config/zustand/store";
import { getCart } from "@/services/cart";
import { getCartErrorMessage } from "@/utils/cartErrors";

let cartRefreshRequest: Promise<void> | null = null;

export function refreshCartState(): Promise<void> {
  if (cartRefreshRequest) return cartRefreshRequest;

  const store = useCartStore.getState();
  store.setCartStatus("loading");
  store.setCartError(null);

  cartRefreshRequest = getCart()
    .then((cart) => {
      useCartStore.getState().setCart(cart);
    })
    .catch((error: unknown) => {
      const currentStore = useCartStore.getState();
      currentStore.setCartStatus("error");
      currentStore.setCartError(getCartErrorMessage(error));
    })
    .finally(() => {
      cartRefreshRequest = null;
    });

  return cartRefreshRequest;
}
