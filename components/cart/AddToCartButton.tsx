"use client";

import Image from "next/image";
import { useState } from "react";
import useCartActions from "@/hooks/useCartActions";
import useHydrated from "@/hooks/useHydrated";

export default function AddToCartButton({
  slug,
  unavailable = false,
}: {
  slug: string | null;
  unavailable?: boolean;
}) {
  const {
    addItem,
    mutationPending,
    cartStatus,
    cartError,
    error,
  } = useCartActions();
  const isMounted = useHydrated();
  const [success, setSuccess] = useState(false);

  const handleAdd = async () => {
    if (!slug) return;
    setSuccess(false);
    setSuccess(await addItem({ product_slug: slug }));
  };

  return (
    <div className="flex flex-col items-end gap-1">
      <button
        type="button"
        aria-label="أضف إلى السلة"
        disabled={
          !slug ||
          unavailable ||
          !isMounted ||
          mutationPending ||
          cartStatus !== "ready"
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
      {isMounted && (error || cartError) && (
        <span className="max-w-36 text-end text-[10px] text-red-600" role="alert">
          {error || cartError}
        </span>
      )}
    </div>
  );
}
