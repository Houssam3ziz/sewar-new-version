"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CircleAlert, Heart, RefreshCw, TrendingDown, TrendingUp } from "lucide-react";
import StorefrontProductCard from "@/components/pages/landingPage/StorefrontProductCard";
import { StorefrontApiError } from "@/config/storefrontApiClient";
import { useAuthStore } from "@/config/zustand/authStore";
import { useWishlistStore } from "@/hooks/useWishlist";
import type { WishlistEntry } from "@/interfaces/services/wishlist";
import { getWishlist } from "@/services/wishlist";
import { covertToArabicNumber } from "@/utils/formatters";

type State = { kind: "loading" } | { kind: "error"; message: string } | { kind: "ready"; entries: WishlistEntry[] };

/** /account/wishlist («المفضلة»): GET /me/wishlist; hearts remove via the shared wishlist store. */
export default function AccountWishlist() {
  const [state, setState] = useState<State>({ kind: "loading" });
  const [reload, setReload] = useState(0);
  const slugs = useWishlistStore((s) => s.slugs);
  const storeReady = useWishlistStore((s) => s.status === "ready");

  useEffect(() => {
    let active = true;
    getWishlist()
      .then((data) => {
        if (!active) return;
        const owner = useAuthStore.getState().customer?.id;
        if (owner !== undefined) useWishlistStore.getState().setEntries(owner, data.wishlist, data.summary?.count); // hearts elsewhere stay in sync
        setState({ kind: "ready", entries: data.wishlist });
      })
      .catch((raw: unknown) => {
        if (!active) return;
        // 401 drops the token in the API client → the layout returns to /account.
        setState({
          kind: "error",
          message: raw instanceof StorefrontApiError && raw.status !== null ? raw.message : "تعذر تحميل المفضلة. اتأكد من الإنترنت وجرّب تاني.",
        });
      });
    return () => {
      active = false;
    };
  }, [reload]);

  // Removed (server-confirmed) from any heart → drop the card. Deleted products (slug null) stay listed.
  const entries =
    state.kind === "ready"
      ? state.entries.filter((entry) => !entry.product.slug || !storeReady || slugs.includes(entry.product.slug))
      : [];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h2 className="text-[26px] font-bold text-textprimary">المفضلة</h2>
        {state.kind === "ready" && entries.length > 0 && (
          <p className="text-xs text-secondary">{covertToArabicNumber(entries.length)} {entries.length === 1 ? "قطعة محفوظة" : "قطع محفوظة"}</p>
        )}
      </div>

      {state.kind === "loading" && (
        <div aria-busy="true" aria-label="جاري تحميل المفضلة" className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
          {[0, 1, 2].map((key) => (
            <div key={key} className="aspect-[3/4] animate-pulse rounded-2xl border border-border bg-bg/60" />
          ))}
        </div>
      )}

      {state.kind === "error" && (
        <div role="alert" className="flex flex-wrap items-center gap-3 rounded-2xl bg-red-500/10 px-5 py-4 text-sm text-red-700">
          <CircleAlert className="size-4 shrink-0" aria-hidden="true" />
          <span className="flex-1">{state.message}</span>
          <button
            type="button"
            onClick={() => {
              setState({ kind: "loading" });
              setReload((value) => value + 1);
            }}
            className="flex items-center gap-1.5 font-bold underline-offset-2 hover:underline"
          >
            <RefreshCw className="size-3.5" aria-hidden="true" />
            جرّب تاني
          </button>
        </div>
      )}

      {state.kind === "ready" && entries.length === 0 && (
        <div className="flex flex-col items-center rounded-[20px] border border-border bg-white px-6 py-14 text-center">
          <span className="flex size-14 items-center justify-center rounded-full bg-bg text-[#8a6a1c]">
            <Heart className="size-6" aria-hidden="true" />
          </span>
          <p className="mt-4 text-base font-bold text-textprimary">لسه محفظتش أي قطعة.</p>
          <p className="mt-1.5 text-xs text-secondary">دوس على القلب في أي قطعة عشان تلاقيها هنا.</p>
          <Link href="/products" className="mt-5 rounded-xl bg-primary px-6 py-3 text-sm font-bold text-white transition hover:bg-primary/90">
            تصفح القطع
          </Link>
        </div>
      )}

      {entries.length > 0 && (
        <ul className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
          {entries.map((entry, index) => (
            <li key={entry.product.slug ?? `gone-${entry.product.id}-${index}`} className="flex flex-col gap-2">
              <StorefrontProductCard product={entry.product} showActions wishlistEnabled showAvailability />
              <PriceChange entry={entry} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function PriceChange({ entry }: { entry: WishlistEntry }) {
  if (!entry.product.slug) return <p className="px-1 text-[11px] text-secondary">القطعة دي مبقتش معروضة.</p>;
  if (entry.price_now === null || entry.change_pct === null || entry.change_pct === 0) return null;
  const up = entry.change_pct > 0;
  const Icon = up ? TrendingUp : TrendingDown;
  return (
    <p className={`flex items-center gap-1 px-1 text-[11px] ${up ? "text-red-600" : "text-success"}`}>
      <Icon className="size-3.5" aria-hidden="true" />
      {up ? "زاد" : "قل"} {covertToArabicNumber(Math.abs(entry.change_pct))}٪ من وقت ما حفظتها ({covertToArabicNumber(entry.price_at_save)} ج.م)
    </p>
  );
}
