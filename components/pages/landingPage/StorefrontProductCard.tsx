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
}

export default function StorefrontProductCard({
  product,
  badge,
  showActions = false,
  wishlistEnabled = false,
  productHref,
  showAvailability = false,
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
    <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-white">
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
          <span className="pointer-events-none absolute start-3 top-3 z-10 rounded-full bg-primary px-3 py-1 text-xs font-bold text-white">
            {visibleBadge === "best_seller" ? "الأكثر مبيعاً" : "جديد"}
          </span>
        )}
        {showActions && wishlistEnabled && product.slug && (
          <WishlistButton
            slug={product.slug}
            name={product.name}
            initialSaved={product.is_wishlisted}
            className="absolute end-3 top-3 z-20 rounded-full bg-white p-2.5 shadow-sm"
          />
        )}
      </div>
      <div className="flex min-h-[150px] flex-1 flex-col p-3 sm:min-h-[164px] sm:p-[18px]">
        {resolvedProductHref ? (
          <Link href={resolvedProductHref} className="block min-w-0">
            <h3 className="truncate text-sm font-bold text-textprimary">
              {product.name}
            </h3>
          </Link>
        ) : (
          <h3 className="truncate text-sm font-bold text-textprimary">
            {product.name}
          </h3>
        )}
        <div className="mt-2 flex flex-wrap gap-2 sm:mt-3">
          <span className="rounded-md bg-bg px-2.5 py-1 text-xs text-secondary">
            عيار {covertToArabicNumber(product.karat)}
          </span>
          <span className="rounded-md bg-bg px-2.5 py-1 text-xs text-secondary">
            {covertToArabicNumber(product.gross_grams)} جم
          </span>
        </div>
        {showAvailability && (
          <span className="mt-2 text-[11px] text-secondary">
            {availabilityLabel}
          </span>
        )}
        <div className="mt-auto flex flex-wrap items-end justify-between gap-2 pt-4 sm:flex-nowrap sm:pt-5">
          <div>
            {product.price === null ? (
              <p className="text-sm font-bold text-secondary">
                السعر غير متاح حالياً
              </p>
            ) : (
              <>
                <p className="text-base font-black text-textprimary">
                  {covertToArabicNumber(product.price)}{" "}
                  <span className="text-xs font-medium">ج.م</span>
                </p>
                <p className="text-[11px] text-secondary">
                  بسعر الذهب اليوم
                </p>
              </>
            )}
          </div>
          {product.making_discount_pct > 0 && (
            <span className="text-xs font-bold text-theme">
              خصم {covertToArabicNumber(product.making_discount_pct)}٪
            </span>
          )}
          {showActions && (
            <AddToCartButton
              slug={product.slug}
              productType={product.type}
              unavailable={["reserved", "sold_out"].includes(
                product.availability,
              )}
            />
          )}
        </div>
      </div>
    </article>
  );
}
