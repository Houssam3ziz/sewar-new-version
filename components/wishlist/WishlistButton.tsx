"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Heart, Loader2 } from "lucide-react";
import { useAuthStore } from "@/config/zustand/authStore";
import { toggleWishlist, useWishlistStore, useWishlistSync } from "@/hooks/useWishlist";

/** Heart for a product: filled when saved. Guests are sent to login and come back here. */
export default function WishlistButton({
  slug,
  name,
  initialSaved = false,
  className = "",
  iconSize = 18,
}: {
  slug: string;
  name: string;
  /** Server hint (`is_wishlisted`) until the shared wishlist has loaded. */
  initialSaved?: boolean;
  className?: string;
  iconSize?: number;
}) {
  useWishlistSync(true);
  const router = useRouter();
  const authStatus = useAuthStore((state) => state.status);
  const ready = useWishlistStore((state) => state.status === "ready");
  const inList = useWishlistStore((state) => state.slugs.includes(slug));
  const pending = useWishlistStore((state) => state.pending.includes(slug));
  const [error, setError] = useState<string | null>(null);
  const saved = authStatus === "authenticated" && (ready ? inList : initialSaved);

  useEffect(() => {
    if (!error) return;
    const timer = window.setTimeout(() => setError(null), 4000);
    return () => window.clearTimeout(timer);
  }, [error]);

  const goLogin = () => router.push(`/login?next=${encodeURIComponent(`${window.location.pathname}${window.location.search}`)}`);

  const onClick = async (event: React.MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();
    if (pending || authStatus === "unknown") return;
    if (authStatus !== "authenticated") return goLogin();
    setError(null);
    const result = await toggleWishlist(slug);
    if (result.ok) return;
    if (result.login) return goLogin();
    if (result.message) setError(result.message);
  };

  return (
    <>
      <button
        type="button"
        onClick={onClick}
        disabled={pending || authStatus === "unknown"}
        aria-pressed={saved}
        aria-busy={pending}
        aria-label={saved ? `شيل ${name} من المفضلة` : `أضف ${name} للمفضلة`}
        className={`flex items-center justify-center disabled:cursor-wait ${className}`}
      >
        {pending ? (
          <Loader2 className="animate-spin text-secondary" style={{ width: iconSize, height: iconSize }} aria-hidden="true" />
        ) : saved ? (
          <Heart className="fill-red-500 text-red-500" style={{ width: iconSize, height: iconSize }} aria-hidden="true" />
        ) : (
          <Image alt="" src="/icons/fav.svg" width={iconSize} height={iconSize} />
        )}
      </button>
      {error && (
        <p role="alert" className="fixed inset-x-4 bottom-24 z-50 mx-auto max-w-sm rounded-xl bg-textprimary px-4 py-3 text-center text-xs font-bold text-white shadow-xl sm:bottom-8">
          {error}
        </p>
      )}
    </>
  );
}
