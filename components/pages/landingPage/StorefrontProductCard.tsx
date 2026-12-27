import Image from "next/image";
import { ImageOff } from "lucide-react";
import Link from "next/link";
import type { StorefrontProduct } from "@/interfaces/services/storefront";
import { covertToArabicNumber } from "@/utils/formatters";
import AddToCartButton from "@/components/cart/AddToCartButton";
import WishlistButton from "@/components/wishlist/WishlistButton";

interface StorefrontProductCardProps {
  product: StorefrontProduct;
  badge?: "best_seller" | "new" | null;
  showActions?: boolean;
  wishlistEnabled?: boolean;
  productHref?: string | null;
  showAvailability?: boolean;
  /** Line under the price; the home design says «بسعر الذهب اليوم». */
  priceNote?: string;
}

export default function StorefrontProductCard({
  product,
  badge,
  showActions = false,
  wishlistEnabled = false,
  productHref,
  showAvailability = false,
  priceNote = "شامل المصنعية",
}: StorefrontProductCardProps) {
  const visibleBadge =
    badge === undefined
      ? product.badges.includes("best_seller")
        ? "best_seller"
        : product.badges.includes("new")
          ? "new"
          : null
      : badge;
  const resolvedProductHref =
    productHref === undefined
      ? product.slug
        ? `/products/${encodeURIComponent(product.slug)}`
        : null
      : productHref;

  const availabilityLabel = {
    available: "متاح",
    made_to_order: "يُصنع حسب الطلب",
    backorder: "متاح بالطلب",
    reserved: "محجوز",
    sold_out: "نفد من المخزون",
  }[product.availability];

  const imageContent = product.image ? (
    <Image
      src={product.image.url}
      alt={product.image.alt}
      fill
      unoptimized
      sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
      className="object-cover"
    />
  ) : (
    <div
      className="absolute inset-0 flex flex-col items-center justify-center gap-2 px-4 text-center text-xs text-secondary"
      role="img"
      aria-label={`صورة ${product.name} غير متاحة`}>
      <ImageOff aria-hidden="true" size={28} strokeWidth={1.5} />
      <span>صورة المنتج غير متاحة</span>
    </div>
  );

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-white sm:rounded-[22px]">
      <div className="relative aspect-[302/288] w-full bg-bg">
        {resolvedProductHref ? (
          <Link
            href={resolvedProductHref}
            aria-label={`عرض ${product.name}`}
            className="absolute inset-0">
            {imageContent}
          </Link>
        ) : (
          imageContent
        )}
        {visibleBadge && (
          <span className="pointer-events-none absolute start-3 top-3 z-10 rounded-full bg-primary px-3 py-1 text-xs font-bold text-white sm:start-4 sm:top-4 sm:py-1.75 sm:text-[11.5px]">
            {visibleBadge === "best_seller" ? "الأكثر مبيعاً" : "جديد"}
          </span>
        )}
        {showActions && wishlistEnabled && product.slug && (
          <WishlistButton
            slug={product.slug}
            name={product.name}
            initialSaved={product.is_wishlisted}
            className="absolute end-3 top-3 z-20 rounded-full bg-white p-2.5 shadow-sm sm:end-4 sm:top-4"
          />
        )}
      </div>
      <div className="flex min-h-[150px] flex-1 flex-col p-3 sm:min-h-[164px] sm:px-4.5 sm:py-4">
        {resolvedProductHref ? (
          <Link href={resolvedProductHref} className="block min-w-0">
            <h3 className="truncate text-sm font-bold leading-[1.4] text-textprimary sm:text-[15.5px]">
              {product.name}
            </h3>
          </Link>
        ) : (
          <h3 className="truncate text-sm font-bold leading-[1.4] text-textprimary sm:text-[15.5px]">
            {product.name}
          </h3>
        )}
        <div className="mt-2 flex flex-wrap gap-2">
          <span className="rounded-full bg-bg px-2.5 py-1.25 text-[11.5px] font-medium text-secondary">
            عيار {covertToArabicNumber(product.karat)}
          </span>
          <span className="rounded-full bg-bg px-2.5 py-1.25 text-[11.5px] font-medium text-secondary">
            {covertToArabicNumber(product.gross_grams)} جرام
          </span>
        </div>
        {showAvailability && (
          <span className="mt-2 text-[11px] text-secondary">
            {availabilityLabel}
          </span>
        )}
        <div className="mt-auto flex flex-wrap items-end justify-between gap-2 pt-4 sm:pt-5">
          {product.price === null ? (
            <p className="text-sm font-bold text-secondary">
              السعر غير متاح حالياً
            </p>
          ) : (
            <div className="flex flex-col leading-[1.4]">
              <p className="text-lg font-black text-textprimary sm:text-[19px]">
                {covertToArabicNumber(product.price)}{" "}
                <span className="text-xs font-medium">ج.م</span>
              </p>
              <span className="text-[10.5px] text-secondary">
                {priceNote}
              </span>
            </div>
          )}
          {product.making_discount_pct > 0 && (
            <span className="rounded-full bg-bg px-2.5 py-1 text-[11.5px] font-bold text-theme">
              خصم {covertToArabicNumber(product.making_discount_pct)}٪
            </span>
          )}
          {/* Desktop design: an icon button beside the price; full-width button below lg. */}
          {showActions && (
            <div className="hidden lg:block">
              <AddToCartButton
                compact
              slug={product.slug}
              productType={product.type}
              unavailable={["reserved", "sold_out"].includes(
                product.availability,
              )}
              />
            </div>
          )}
        </div>
        {showActions && (
          <div className="mt-4 border-t border-border pt-4 lg:hidden">
            <AddToCartButton
              slug={product.slug}
              productType={product.type}
              unavailable={["reserved", "sold_out"].includes(
                product.availability,
              )}
            />
          </div>
        )}
      </div>
    </article>
  );
}
