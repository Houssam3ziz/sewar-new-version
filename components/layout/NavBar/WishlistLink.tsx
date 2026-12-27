"use client";

import Image from "next/image";
import Link from "next/link";
import { useAuthStore } from "@/config/zustand/authStore";
import { useWishlistStore, useWishlistSync } from "@/hooks/useWishlist";

/**
 * Navbar heart (rendered only when store.features.wishlist is on).
 * Signed in → /account/wishlist with the saved count; guest / expired → /account.
 */
export default function WishlistLink({
  compact = false,
}: {
  compact?: boolean;
}) {
  useWishlistSync(true); // shared store: one GET per signed-in customer
  const signedIn = useAuthStore(
    (state) => state.status === "authenticated" && state.customer !== null,
  );
  const count = useWishlistStore((state) =>
    state.status === "ready" ? state.count : 0,
  );
  const shown = signedIn ? count : 0;
  return (
    <Link
      href={signedIn ? "/account/wishlist" : "/account"}
      aria-label={shown > 0 ? `المفضلة، ${shown} قطعة` : "المفضلة"}
      className={`relative flex items-center justify-center self-center bg-bg ${compact ? "size-10 rounded-full" : "h-11 w-11 rounded-[14px] p-2"}`}>
      <Image
        alt=""
        src="/icons/fav.svg"
        width={compact ? 20 : 22}
        height={compact ? 20 : 22}
      />
      {shown > 0 && (
        <span className="absolute -inset-e-1 -top-1 flex min-h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-white">
          {shown > 99 ? "99+" : shown}
        </span>
      )}
    </Link>
  );
}
