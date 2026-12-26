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
}: {
  slug: string | null;
  productType: "piece" | "made_to_order";
  unavailable?: boolean;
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
    <div className="flex w-full flex-col items-center gap-1">
      <button
        type="button"
        aria-label={
          requiresProductOptions
            ? "اختيار خيارات المنتج"
            : alreadyInCart
              ? "القطعة موجودة في السلة"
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
        className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-bg text-sm font-bold text-textprimary transition-colors hover:bg-primary/15 disabled:cursor-not-allowed disabled:opacity-50">
        <Image
          alt=""
          aria-hidden="true"
          src="/icons/shopping-cart-black.svg"
          width={18}
          height={18}
        />
        <span aria-hidden="true">أضف للسلة</span>
      </button>
      {isMounted && success && (
        <span className="text-[10px] text-success" role="status">
          تمت الإضافة
        </span>
      )}
      {isMounted && alreadyInCart && (
        <span className="text-[10px] text-secondary" role="status">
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
