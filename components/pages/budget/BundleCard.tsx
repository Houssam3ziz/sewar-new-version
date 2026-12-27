"use client";

import Image from "next/image";
import Link from "next/link";
import { ImageOff } from "lucide-react";
import AddToCartButton from "@/components/cart/AddToCartButton";
import type { BudgetBundlePiece, BudgetGoldPrice } from "@/interfaces/budget";
import { cn } from "@/lib/utils";
import { covertToArabicNumber } from "@/utils/formatters";
import { formatGrams, formatPounds, goldValueOf } from "./helpers";

function PieceRow({ piece }: { piece: BudgetBundlePiece }) {
  const { product } = piece;
  const href = product.slug
    ? `/products/${encodeURIComponent(product.slug)}`
    : null;
  const image = (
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
  );

  return (
    <li className="flex min-w-0 items-center gap-3 rounded-[15px] bg-bg px-3 py-2.5">
      {href ? (
        <Link href={href} aria-label={`عرض ${product.name}`}>
          {image}
        </Link>
      ) : (
        image
      )}
      <div className="flex min-w-0 flex-1 flex-col gap-0.75 leading-[1.45]">
        {piece.label && (
          <span className="text-[10.5px] font-bold text-theme">
            {piece.label}
          </span>
        )}
        {href ? (
          <Link
            href={href}
            className="truncate text-[12.5px] font-bold text-textprimary hover:text-theme">
            {product.name}
          </Link>
        ) : (
          <span className="truncate text-[12.5px] font-bold text-textprimary">
            {product.name}
          </span>
        )}
        <span className="text-[11px] text-secondary">
          {formatGrams(product.gross_grams)} جرام · عيار{" "}
          {covertToArabicNumber(product.karat)}
          {product.price !== null && (
            <>
              {" "}
              ·{" "}
              <span className="font-bold text-textprimary">
                {formatPounds(product.price)} ج.م
              </span>
            </>
          )}
        </span>
      </div>
      <AddToCartButton
        compact
        slug={product.slug}
        productType={product.type}
        unavailable={["reserved", "sold_out"].includes(product.availability)}
      />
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
    <div className="flex flex-col gap-px leading-[1.45]">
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

/**
 * Figma «Bundle» card (482:8381): a suggested set of real products with its
 * total, what's left of the budget and a gold/making breakdown. There's no
 * bundle add-to-cart in the API, so each piece has its own cart button.
 */
export default function BundleCard({
  title,
  subtitle,
  badge,
  highlighted = false,
  pieces,
  budget,
  prices,
  footer,
}: {
  title: string;
  subtitle: string;
  badge?: string;
  highlighted?: boolean;
  pieces: BudgetBundlePiece[];
  budget: number;
  prices: BudgetGoldPrice[];
  footer?: React.ReactNode;
}) {
  const total = pieces.reduce((sum, { product }) => sum + (product.price ?? 0), 0);
  const grams = pieces.reduce((sum, { product }) => sum + product.gross_grams, 0);
  const goldValues = pieces.map(({ product }) => goldValueOf(product, prices));
  const goldValue = goldValues.every((value) => value !== null)
    ? goldValues.reduce<number>((sum, value) => sum + (value ?? 0), 0)
    : null;
  const making = goldValue === null ? null : Math.max(0, total - goldValue);
  const remaining = budget - total;
  const columns =
    pieces.length >= 3 ? "lg:grid-cols-3" : pieces.length === 2 ? "lg:grid-cols-2" : "";

  return (
    <article
      className={cn(
        "flex flex-col rounded-[22px] bg-white px-4 py-5 shadow-[0px_4px_16px_0px_rgba(41,33,26,0.05)] sm:px-5.5",
        highlighted ? "border-[1.5px] border-primary" : "border border-border",
      )}>
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 flex-wrap items-center gap-2.5">
          <div className="flex min-w-0 flex-col gap-px leading-[1.45]">
            <h3 className="text-[17px] font-black text-textprimary">{title}</h3>
            <p className="text-[11.5px] text-secondary">{subtitle}</p>
          </div>
          {badge && (
            <span className="rounded-full bg-primary px-2.75 py-1.25 text-[10.5px] font-bold text-white">
              {badge}
            </span>
          )}
        </div>
        <div className="flex flex-col items-end gap-0.5 whitespace-nowrap">
          <p className="flex items-baseline gap-1.25">
            <span className="text-[22px] leading-[1.18] font-black text-textprimary">
              {formatPounds(total)}
            </span>
            <span className="text-[11.5px] font-medium text-secondary">ج.م</span>
          </p>
          {remaining >= 0 && (
            <span className="text-[11px] font-medium text-success">
              باقي من ميزانيتك {formatPounds(remaining)} ج.م
            </span>
          )}
        </div>
      </header>

      <ul className={cn("mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2", columns)}>
        {pieces.map((piece) => (
          <PieceRow key={piece.product.id} piece={piece} />
        ))}
      </ul>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-3.5">
        <div className="flex flex-wrap items-center gap-5">
          <Stat value={`${formatGrams(grams)} جرام`} label="إجمالي الوزن" />
          {goldValue !== null && (
            <Stat value={formatPounds(goldValue)} label="قيمة الذهب" />
          )}
          {making !== null && (
            <Stat
              value={formatPounds(making)}
              label="المصنعية والإضافات"
              tone="gold"
            />
          )}
        </div>
        {footer}
      </div>
    </article>
  );
}
