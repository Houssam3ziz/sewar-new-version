"use client";

import { useCallback, useState } from "react";
import { StorefrontApiError } from "@/config/storefrontApiClient";
import { useCartStore } from "@/config/zustand/store";
import { refreshCartState } from "@/hooks/cartState";
import type { StorefrontProduct } from "@/interfaces/services/storefront";
import { addCartItem } from "@/services/cart";
import { getCartErrorMessage } from "@/utils/cartErrors";

export type BundlePieceOutcome =
  | { kind: "added"; product: StorefrontProduct }
  | { kind: "already"; product: StorefrontProduct }
  | { kind: "failed"; product: StorefrontProduct; message: string };

export type AddBundleState =
  | { kind: "idle" }
  | { kind: "adding"; done: number; total: number }
  | { kind: "done"; outcomes: BundlePieceOutcome[] }
  | { kind: "error"; message: string };

function pieceError(error: unknown): string {
  if (error instanceof StorefrontApiError) {
    if (error.status === null) return "تعذر الاتصال بالخادم.";
    if (error.status === 429) return "طلبات كتير ورا بعض، استنى شوية وجرّب تاني.";
    if (error.code === "item_unavailable" || error.code === "product_not_found") {
      return "خلصت أو مش متاحة دلوقتي.";
    }
    if (error.code === "item_held") return "محجوزة دلوقتي.";
    if (error.code === "option_required") return "محتاجة تختار المقاس من صفحتها.";
  }
  return getCartErrorMessage(error);
}

/**
 * «أضف الباقة للسلة»: there's no bundle endpoint, so each piece goes through
 * POST /cart/items (WEB-API §10.3, services/cart addCartItem) one by one,
 * the same call AddToCartButton makes (guest cart token handled there). The
 * cart store is updated after every piece so the header badge follows along.
 */
export default function useAddBundleToCart() {
  const [state, setState] = useState<AddBundleState>({ kind: "idle" });

  const add = useCallback(async (products: StorefrontProduct[]) => {
    const store = useCartStore.getState();
    if (store.mutationPending) {
      setState({ kind: "error", message: "السلة بتتحدّث دلوقتي، جرّب كمان شوية." });
      return;
    }
    if (store.cartStatus !== "ready") {
      setState({
        kind: "error",
        message: store.cartError || "السلة لسه بتحمّل، جرّب كمان شوية.",
      });
      return;
    }

    const outcomes: BundlePieceOutcome[] = [];
    store.setMutationPending(true);
    setState({ kind: "adding", done: 0, total: products.length });
    try {
      for (const [index, product] of products.entries()) {
        const cart = useCartStore.getState().cart;
        if (!product.slug) {
          outcomes.push({ kind: "failed", product, message: "مش متاحة للطلب دلوقتي." });
        } else if (product.type === "made_to_order") {
          outcomes.push({
            kind: "failed",
            product,
            message: "بتتعمل حسب الطلب، اختار مواصفاتها من صفحتها.",
          });
        } else if (product.availability === "sold_out") {
          outcomes.push({ kind: "failed", product, message: "خلصت." });
        } else if (product.availability === "reserved") {
          outcomes.push({ kind: "failed", product, message: "محجوزة دلوقتي." });
        } else if (cart?.lines.some((line) => line.product.slug === product.slug)) {
          outcomes.push({ kind: "already", product });
        } else {
          try {
            useCartStore.getState().setCart(
              await addCartItem({ product_slug: product.slug, qty: 1 }),
            );
            outcomes.push({ kind: "added", product });
          } catch (error) {
            outcomes.push({ kind: "failed", product, message: pieceError(error) });
            if (error instanceof StorefrontApiError) {
              if (error.code === "cart_not_found") await refreshCartState();
              // Rate limited: stop here instead of hammering the API.
              if (error.status === 429) {
                for (const rest of products.slice(index + 1)) {
                  outcomes.push({
                    kind: "failed",
                    product: rest,
                    message: "ماتضافتش — استنى شوية وجرّب تاني.",
                  });
                }
                break;
              }
            }
          }
        }
        setState({ kind: "adding", done: index + 1, total: products.length });
      }
    } finally {
      useCartStore.getState().setMutationPending(false);
    }
    setState({ kind: "done", outcomes });
  }, []);

  const reset = useCallback(() => setState({ kind: "idle" }), []);

  return { state, add, reset };
}
