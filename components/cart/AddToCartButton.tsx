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
    <div className="flex flex-col items-end gap-1">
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
        className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary p-2.5 disabled:cursor-not-allowed disabled:opacity-50">
        <Image
          alt=""
          aria-hidden="true"
          src="/icons/shopping-cart.svg"
          width={20}
          height={20}
        />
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
        <span className="max-w-36 text-end text-[10px] text-red-600" role="alert">
          {error || cartError}
        </span>
      )}
    </div>
  );
}
