"use client";

import Image from "next/image";
import { useState } from "react";
import { useRouter } from "next/navigation";
import useCartActions from "@/hooks/useCartActions";
import useHydrated from "@/hooks/useHydrated";
import { useCartStore } from "@/config/zustand/store";

export default function AddToCartButton({
  slug,
  productType,
  unavailable = false,
  compact = false,
}: {
  slug: string | null;
  productType: "piece" | "made_to_order";
  unavailable?: boolean;
  /** 42×42 icon-only gold button (home product card). */
  compact?: boolean;
}) {
  const router = useRouter();
  const {
    addItem,
    mutationPending,
    cartStatus,
    cartError,
    error,
  } = useCartActions();
  const isMounted = useHydrated();
  const [success, setSuccess] = useState(false);
  const alreadyInCart = useCartStore((state) =>
    productType === "piece"
      ? Boolean(
          slug &&
            state.cart?.lines.some((line) => line.product.slug === slug),
        )
      : false,
  );

  const handleAdd = async () => {
    if (!slug) return;
    if (productType === "made_to_order") {
      router.push(`/products/${encodeURIComponent(slug)}`);
      return;
    }

    setSuccess(false);
    setSuccess(await addItem({ product_slug: slug, qty: 1 }));
  };

  const requiresProductOptions = productType === "made_to_order";

  return (
    <div
      className={`flex flex-col items-center gap-1 ${compact ? "w-auto" : "w-full"}`}>
      <button
        type="button"
        aria-label={
          requiresProductOptions
            ? "اختيار خيارات المنتج"
            : alreadyInCart
              ? "القطعة موجودة في السلة"
              : compact
                ? "أضف للسلة"
                : "أضف إلى السلة"
        }
        disabled={
          !slug ||
          unavailable ||
          alreadyInCart ||
          !isMounted ||
          (requiresProductOptions
            ? false
            : mutationPending || cartStatus !== "ready")
        }
        onClick={() => void handleAdd()}
        className={
          compact
            ? "flex size-[42px] shrink-0 items-center justify-center rounded-[14px] bg-primary transition-colors hover:bg-theme disabled:cursor-not-allowed disabled:opacity-50"
            : "flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-bg text-sm font-bold text-textprimary transition-colors hover:bg-primary/15 disabled:cursor-not-allowed disabled:opacity-50"
        }>
        <Image
          alt=""
          aria-hidden="true"
          src={compact ? "/icons/shopping-cart.svg" : "/icons/shopping-cart-black.svg"}
          width={18}
          height={18}
        />
        {!compact && <span aria-hidden="true">أضف للسلة</span>}
      </button>
      {isMounted && success && (
        <span
          className={compact ? "sr-only" : "text-[10px] text-success"}
          role="status">
          تمت الإضافة
        </span>
      )}
      {isMounted && alreadyInCart && (
        <span
          className={compact ? "sr-only" : "text-[10px] text-secondary"}
          role="status">
          موجودة في السلة
        </span>
      )}
      {isMounted && (error || cartError) && (
        <span className="text-center text-[10px] text-red-600" role="alert">
          {error || cartError}
        </span>
      )}
    </div>
  );
}
