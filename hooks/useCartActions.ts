"use client";

import { useCallback, useState } from "react";
import { useCartStore } from "@/config/zustand/store";
import {
  addCartItem,
  removeCartItem,
  renewCartLock,
  updateCartItem,
  type AddCartItemRequest,
  type UpdateCartItemRequest,
} from "@/services/cart";
import { getCartErrorMessage } from "@/utils/cartErrors";
import { refreshCartState } from "@/hooks/cartState";

type CartOperation = () => ReturnType<typeof addCartItem>;

export default function useCartActions() {
  const mutationPending = useCartStore((state) => state.mutationPending);
  const setCart = useCartStore((state) => state.setCart);
  const setMutationPending = useCartStore((state) => state.setMutationPending);
  const [error, setError] = useState<string | null>(null);

  const perform = useCallback(
    async (operation: CartOperation): Promise<boolean> => {
      const currentStore = useCartStore.getState();
      if (currentStore.mutationPending) return false;
      if (currentStore.cartStatus !== "ready") {
        setError(
          currentStore.cartError ||
            "جارٍ تحميل السلة، يرجى المحاولة مرة أخرى بعد قليل.",
        );
        return false;
      }

      setError(null);
      setMutationPending(true);
      try {
        setCart(await operation());
        return true;
      } catch (cause) {
        setError(getCartErrorMessage(cause));

        if (
          cause instanceof Error &&
          "code" in cause &&
          (cause.code === "cart_not_found" ||
            cause.code === "cart_item_not_found")
        ) {
          await refreshCartState();
        }

        return false;
      } finally {
        setMutationPending(false);
      }
    },
    [setCart, setMutationPending],
  );

  const addItem = useCallback(
    (item: AddCartItemRequest) => perform(() => addCartItem(item)),
    [perform],
  );
  const updateLine = useCallback(
    (lineId: number, changes: UpdateCartItemRequest) =>
      perform(() => updateCartItem(lineId, changes)),
    [perform],
  );
  const removeLine = useCallback(
    (lineId: number) => perform(() => removeCartItem(lineId)),
    [perform],
  );
  const renewLock = useCallback(
    () => perform(() => renewCartLock()),
    [perform],
  );

  const cartStatus = useCartStore((state) => state.cartStatus);
  const cartError = useCartStore((state) => state.cartError);

  return {
    addItem,
    updateLine,
    removeLine,
    renewLock,
    mutationPending,
    cartStatus,
    cartError,
    error,
  };
}
