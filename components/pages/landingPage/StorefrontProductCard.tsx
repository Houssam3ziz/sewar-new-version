import Image from "next/image";
import type { StorefrontProduct } from "@/interfaces/services/storefront";
import { covertToArabicNumber } from "@/utils/formatters";

interface StorefrontProductCardProps {
  product: StorefrontProduct;
  badge?: "best_seller" | "new" | null;
  showActions?: boolean;
}

export default function StorefrontProductCard({
  product,
  badge,
  showActions = false,
}: StorefrontProductCardProps) {
  const visibleBadge =
    badge === undefined
      ? product.badges.includes("new")
        ? "new"
        : null
      : badge;

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-xl border border-border bg-white">
      <div className="relative aspect-[302/288] w-full bg-bg">
        {product.image ? (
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
            className="absolute inset-0 flex items-center justify-center px-4 text-center text-xs text-secondary"
            role="img"
            aria-label={`صورة ${product.name} غير متاحة`}>
            صورة المنتج غير متاحة
          </div>
        )}
        {visibleBadge && (
          <span className="absolute start-3 top-3 rounded-full bg-primary px-3 py-1 text-xs font-bold text-white">
            {visibleBadge === "best_seller" ? "الأكثر مبيعاً" : "جديد"}
          </span>
        )}
        {showActions && (
          <button
            type="button"
            aria-label="أضف إلى المفضلة"
            className="absolute end-3 top-3 rounded-full bg-white p-2.5 shadow-sm">
            <Image alt="" src="/icons/fav.svg" width={18} height={18} />
          </button>
        )}
      </div>
      <div className="flex min-h-40 flex-1 flex-col p-4">
        <h3 className="truncate text-sm font-bold text-textprimary">
          {product.name}
        </h3>
        <div className="mt-3 flex gap-2">
          <span className="rounded-md bg-bg px-2.5 py-1 text-xs text-secondary">
            عيار {covertToArabicNumber(product.karat)}
          </span>
          <span className="rounded-md bg-bg px-2.5 py-1 text-xs text-secondary">
            {covertToArabicNumber(product.gross_grams)} جم
          </span>
        </div>
        <div className="mt-auto flex items-end justify-between pt-5">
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
            <button
              type="button"
              aria-label="أضف إلى السلة"
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary p-2.5">
              <Image
                alt=""
                src="/icons/shopping-cart.svg"
                width={20}
                height={20}
              />
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
