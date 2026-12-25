"use client";

import { useCallback, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useCartStore } from "@/config/zustand/store";
import { refreshCartState } from "@/hooks/cartState";
import type {
  PlaceOrderFailure,
  PlaceOrderRequest,
} from "@/interfaces/services/orders";
import {
  attemptMatches,
  createOrderPlacementAttempt,
  ORDER_PLACEMENT_ENABLED,
  orderPath,
  submitOrderPlacement,
  type OrderPlacementAttempt,
} from "@/services/orders";

/**
 * Checkout's «إنشاء الطلب» action. Owns the Idempotency-Key lifecycle and
 * applies each server answer to the shared cart state. Inert while
 * ORDER_PLACEMENT_ENABLED is false.
 */
export function useOrderPlacement({
  onQuoteStale,
  onPaymentMethodsStale,
}: {
  /** Ask the server for a fresh quote (the total or credit changed). */
  onQuoteStale: () => void;
  /** Reload payment methods (one was switched off meanwhile). */
  onPaymentMethodsStale: () => void;
}) {
  const router = useRouter();
  const setCart = useCartStore((state) => state.setCart);
  const [pending, setPending] = useState(false);
  const [failure, setFailure] = useState<PlaceOrderFailure | null>(null);
  const retryableAttempt = useRef<OrderPlacementAttempt | null>(null);
  const inFlight = useRef(false);

  const confirm = useCallback(
    async (body: PlaceOrderRequest) => {
      if (!ORDER_PLACEMENT_ENABLED || inFlight.current) return;

      // A retry of a failed-but-retryable request keeps its key and body;
      // any other press is a new attempt with a new key.
      const previous = retryableAttempt.current;
      const attempt =
        previous && attemptMatches(previous, body)
          ? previous
          : createOrderPlacementAttempt(body);
      retryableAttempt.current = null;

      inFlight.current = true;
      setPending(true);
      setFailure(null);
      try {
        const result = await submitOrderPlacement(attempt);
        if (result.ok) {
          void refreshCartState();
          router.push(result.orderPath);
          return;
        }

        const { failure: next } = result;
        if (result.reuseAttempt) retryableAttempt.current = attempt;
        setFailure(next);

        switch (next.kind) {
          case "price_lock_expired":
          case "price_changed":
            // A changed total is never accepted silently: the cart and quote
            // are replaced and the shopper must press again on the new total.
            if (next.cart) setCart(next.cart);
            else void refreshCartState();
            onQuoteStale();
            break;
          case "credit_changed":
            onQuoteStale();
            break;
          case "item_unavailable":
          case "item_held":
          case "cart_has_issues":
            void refreshCartState();
            break;
          case "payment_method_unavailable":
            onPaymentMethodsStale();
            break;
          case "cart_already_ordered":
            void refreshCartState();
            if (next.orderNumber) router.push(orderPath(next.orderNumber));
            break;
        }
      } finally {
        inFlight.current = false;
        setPending(false);
      }
    },
    [onPaymentMethodsStale, onQuoteStale, router, setCart],
  );

  return {
    enabled: ORDER_PLACEMENT_ENABLED,
    pending,
    failure,
    confirm,
  };
}
