"use client";

import { useCartStore } from "@/config/zustand/store";
import { getCart } from "@/services/cart";
import { getCartErrorMessage } from "@/utils/cartErrors";

let cartRefreshRequest: Promise<boolean> | null = null;

export function refreshCartState(): Promise<boolean> {
  if (cartRefreshRequest) return cartRefreshRequest;

  const store = useCartStore.getState();
  store.setCartStatus("loading");
  store.setCartError(null);

  cartRefreshRequest = getCart()
    .then((response) => {
      useCartStore.getState().setCart(response);
      return true;
    })
    .catch((error: unknown) => {
      const currentStore = useCartStore.getState();
      currentStore.setCartStatus("error");
      currentStore.setCartError(getCartErrorMessage(error));
      return false;
    })
    .finally(() => {
      cartRefreshRequest = null;
    });

  return cartRefreshRequest;
}
