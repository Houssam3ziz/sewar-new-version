"use client";

import Image from "next/image";
import Link from "next/link";
import { ImageOff, Loader2 } from "lucide-react";
import { useCartStore } from "@/config/zustand/store";
import useAddBundleToCart from "@/hooks/useAddBundleToCart";
import useHydrated from "@/hooks/useHydrated";
import type { BudgetBundlePiece, BudgetGoldPrice } from "@/interfaces/budget";
import { cn } from "@/lib/utils";
import { covertToArabicNumber } from "@/utils/formatters";
import { formatGrams, formatPounds, goldValueOf, piecesCount } from "./helpers";

/** Figma «Piece» tile (482:8396): image, name, «٩ جرام · عيار ٢١». */
function PieceTile({ piece }: { piece: BudgetBundlePiece }) {
  const { product } = piece;
  const href = product.slug ? `/products/${encodeURIComponent(product.slug)}` : null;
  const body = (
    <>
      <span className="relative block size-13 shrink-0 overflow-hidden rounded-xl bg-white">
        {product.image ? (
          <Image
            src={product.image.url}
            alt={product.image.alt || product.name}
            fill
            unoptimized
            sizes="52px"
            className="object-cover"
          />
        ) : (
          <span className="flex size-full items-center justify-center text-secondary">
            <ImageOff aria-hidden="true" size={18} strokeWidth={1.5} />
          </span>
        )}
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-0.75 leading-[1.45]">
        <span className="truncate text-[12.5px] font-bold text-textprimary group-hover:text-theme">
          {product.name}
        </span>
        <span className="text-[11px] text-secondary">
          {formatGrams(product.gross_grams)} جرام · عيار {covertToArabicNumber(product.karat)}
        </span>
      </span>
    </>
  );
  const className =
    "group flex min-w-0 items-center gap-3 rounded-[15px] bg-bg px-3 py-2.5";

  return (
    <li className="min-w-0">
      {href ? (
        <Link href={href} title={piece.label || undefined} className={className}>
          {body}
        </Link>
      ) : (
        <div className={className}>{body}</div>
      )}
    </li>
  );
}

function Stat({
  value,
  label,
  tone = "default",
}: {
  value: string;
  label: string;
  tone?: "default" | "gold";
}) {
  return (
    <div className="flex flex-col gap-px leading-[1.45] whitespace-nowrap">
      <span
        className={cn(
          "text-[13.5px] font-bold",
          tone === "gold" ? "text-theme" : "text-textprimary",
        )}>
        {value}
      </span>
      <span className="text-[10.5px] text-secondary">{label}</span>
    </div>
  );
}

function Price({
  total,
  remaining,
  className,
}: {
  total: number;
  remaining: number;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col items-end gap-0.5 whitespace-nowrap", className)}>
      <p className="flex items-baseline gap-1.25">
        <span className="text-[22px] leading-[1.18] font-black text-textprimary">
          {formatPounds(total)}
        </span>
        <span className="text-[11.5px] font-medium text-secondary">ج.م</span>
      </p>
      {remaining >= 0 ? (
        <span className="text-[11px] font-medium text-success">
          باقي من ميزانيتك {formatPounds(remaining)} ج.م
        </span>
      ) : (
        <span className="text-[11px] font-medium text-danger">
          أكتر من ميزانيتك بـ {formatPounds(-remaining)} ج.م
        </span>
      )}
    </div>
  );
}

/** Gold value, making and grams of a set of products at today's price. */
export function bundleTotals(pieces: BudgetBundlePiece[], prices: BudgetGoldPrice[]) {
  const total = pieces.reduce((sum, { product }) => sum + (product.price ?? 0), 0);
  const grams = pieces.reduce((sum, { product }) => sum + product.gross_grams, 0);
  const goldValues = pieces.map(({ product }) => goldValueOf(product, prices));
  const goldValue = goldValues.every((value) => value !== null)
    ? goldValues.reduce<number>((sum, value) => sum + (value ?? 0), 0)
    : null;
  const making = goldValue === null ? null : Math.max(0, total - goldValue);
  return { total, grams, goldValue, making };
}

/**
 * Figma «Bundle» card (482:8381 / 482:8430): a suggested set of real products
 * with its total, what's left of the budget, a gold/making breakdown and
 * «أضف الباقة للسلة» (each piece added through the cart API, one by one).
 */
export default function BundleCard({
  title,
  subtitle,
  badge,
  highlighted = false,
  pieces,
  budget,
  prices,
  onEdit,
}: {
  title: string;
  subtitle: string;
  badge?: string;
  /** Gold border and gold cart button (the first suggestion). */
  highlighted?: boolean;
  pieces: BudgetBundlePiece[];
  budget: number;
  prices: BudgetGoldPrice[];
  /** «عدّل الباقة»: back to the form. */
  onEdit?: () => void;
}) {
  const { total, grams, goldValue, making } = bundleTotals(pieces, prices);
  const remaining = budget - total;
  const hasStones = pieces.some(({ product }) => product.has_stones);
  const columns =
    pieces.length >= 3 ? "lg:grid-cols-3" : pieces.length === 2 ? "lg:grid-cols-2" : "";

  const isMounted = useHydrated();
  const { state, add } = useAddBundleToCart();
  const cartStatus = useCartStore((store) => store.cartStatus);
  const mutationPending = useCartStore((store) => store.mutationPending);
  const allInCart = useCartStore((store) =>
    pieces.every(({ product }) =>
      store.cart?.lines.some((line) => line.product.slug === product.slug),
    ),
  );
  const adding = state.kind === "adding";
  const disabled =
    !isMounted || adding || allInCart || mutationPending || cartStatus !== "ready";

  const added = state.kind === "done" ? state.outcomes.filter((o) => o.kind === "added") : [];
  const already = state.kind === "done" ? state.outcomes.filter((o) => o.kind === "already") : [];
  const failed = state.kind === "done" ? state.outcomes.filter((o) => o.kind === "failed") : [];

  const price = <Price total={total} remaining={remaining} />;

  return (
    <article
      className={cn(
        "flex flex-col rounded-[22px] bg-white px-4 py-5 shadow-[0px_4px_16px_0px_rgba(41,33,26,0.05)] sm:px-5.5",
        highlighted ? "border-[1.5px] border-primary" : "border border-border",
      )}>
      <header className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 flex-wrap items-center gap-2.5">
          <div className="flex min-w-0 flex-col gap-px leading-[1.45]">
            <h3 className="text-[17px] font-black text-textprimary">{title}</h3>
            <p className="text-[11.5px] text-secondary">{subtitle}</p>
          </div>
          {badge && (
            <span className="rounded-full bg-primary px-2.75 py-1.25 text-[10.5px] leading-[1.45] font-bold text-white">
              {badge}
            </span>
          )}
        </div>
        <div className="hidden sm:block">{price}</div>
      </header>

      <ul className={cn("mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2", columns)}>
        {pieces.map((piece) => (
          <PieceTile key={piece.product.id} piece={piece} />
        ))}
      </ul>

      <div className="mt-4 flex flex-col gap-3.5 border-t border-border pt-3.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center justify-between gap-5 sm:justify-start">
          <Stat value={`${formatGrams(grams)} جرام`} label="إجمالي الوزن" />
          {goldValue !== null && (
            <Stat value={formatPounds(goldValue)} label="قيمة الذهب" />
          )}
          {making !== null && (
            <Stat
              value={formatPounds(making)}
              label={hasStones ? "المصنعية والفصوص" : "المصنعية"}
              tone="gold"
            />
          )}
        </div>
        <div className="flex items-center justify-between gap-2.25">
          <div className="flex items-center gap-2.25">
            <button
              type="button"
              disabled={disabled}
              onClick={() => void add(pieces.map(({ product }) => product))}
              className={cn(
                "flex items-center gap-2 rounded-[13px] px-5 py-2.75 text-[12.5px] leading-[1.45] font-bold whitespace-nowrap transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60",
                // Mobile mock: light button on the other cards; desktop: dark.
                highlighted
                  ? "bg-primary text-white"
                  : "bg-bg text-textprimary sm:bg-textprimary sm:text-white",
              )}>
              {adding ? (
                <Loader2 aria-hidden="true" className="size-4 animate-spin" />
              ) : (
                <>
                  <Image
                    src="/icons/shopping-cart.svg"
                    alt=""
                    width={16}
                    height={16}
                    className={cn(!highlighted && "hidden sm:block")}
                  />
                  {!highlighted && (
                    <Image
                      src="/icons/shopping-cart-black.svg"
                      alt=""
                      width={16}
                      height={16}
                      className="sm:hidden"
                    />
                  )}
                </>
              )}
              {isMounted && allInCart ? (
                "الباقة في السلة"
              ) : adding ? (
                "بنضيف…"
              ) : (
                <>
                  <span className="sm:hidden">أضف الباقة</span>
                  <span className="hidden sm:inline">أضف الباقة للسلة</span>
                </>
              )}
            </button>
            {onEdit && (
              <button
                type="button"
                onClick={onEdit}
                className="hidden rounded-[13px] bg-bg px-4.5 py-2.75 text-[12.5px] leading-[1.45] font-bold whitespace-nowrap text-textprimary transition-colors hover:bg-border sm:block">
                عدّل الباقة
              </button>
            )}
          </div>
          <div className="sm:hidden">{price}</div>
        </div>
      </div>

      <div aria-live="polite" className="empty:hidden">
        {state.kind === "adding" && (
          <p className="mt-3 text-xs text-secondary">
            بنضيف القطع للسلة… ({covertToArabicNumber(state.done)} من{" "}
            {covertToArabicNumber(state.total)})
          </p>
        )}
        {state.kind === "error" && (
          <p role="alert" className="mt-3 text-xs font-bold text-danger">
            {state.message}
          </p>
        )}
        {state.kind === "done" && (
          <div className="mt-3 flex flex-col gap-1 rounded-[14px] bg-bg px-3.5 py-2.5 text-xs leading-[1.6]">
            {(added.length > 0 || already.length > 0) && (
              <p className="flex flex-wrap items-center gap-x-2 font-bold text-success">
                {added.length > 0
                  ? `اتضافت ${piecesCount(added.length)} للسلة`
                  : "القطع دي موجودة في سلتك أصلاً"}
                <Link href="/cart" className="text-textprimary underline underline-offset-4 hover:text-theme">
                  روح للسلة
                </Link>
              </p>
            )}
            {added.length > 0 &&
              already.map(({ product }) => (
                <p key={product.id} className="text-secondary">
                  «{product.name}» موجودة في السلة أصلاً.
                </p>
              ))}
            {failed.map((outcome) => (
              <p key={outcome.product.id} className="text-danger">
                «{outcome.product.name}»: {outcome.kind === "failed" ? outcome.message : ""}
              </p>
            ))}
          </div>
        )}
      </div>
    </article>
  );
}
