import Image from "next/image";
import type { StorefrontProduct } from "@/interfaces/services/storefront";
import { covertToArabicNumber } from "@/utils/formatters";

interface StorefrontProductCardProps {
  product: StorefrontProduct;
}

export default function StorefrontProductCard({
  product,
}: StorefrontProductCardProps) {
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-xl border border-border bg-white">
      <div className="relative aspect-[302/288] w-full bg-bg">
        {product.image && (
          <Image
            src={product.image.url}
            alt={product.image.alt}
            fill
            unoptimized
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover"
          />
        )}
        {product.badges.includes("new") && (
          <span className="absolute start-3 top-3 rounded-full bg-primary px-3 py-1 text-xs font-bold text-white">
            جديد
          </span>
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
        </div>
      </div>
    </article>
  );
}
