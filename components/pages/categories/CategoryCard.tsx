import Image from "next/image";
import Link from "next/link";
import { ImageOff } from "lucide-react";
import type { StorefrontCategory } from "@/interfaces/services/storefront";
import { covertToArabicNumber } from "@/utils/formatters";

function categoryHref(slug: string) {
  return { pathname: "/products", query: { "category[]": slug } };
}

function productCountLabel(count: number) {
  return count > 0 ? `${covertToArabicNumber(count)} قطعة` : "لسه مفيش قطع";
}

export default function CategoryCard({
  category,
}: {
  category: StorefrontCategory;
}) {
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-white transition-colors focus-within:border-primary hover:border-primary">
      <Link
        className="group flex flex-1 flex-col focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary"
        href={categoryHref(category.slug)}>
        <div className="relative aspect-square bg-bg">
          {category.image ? (
            <Image
              src={category.image}
              alt={category.name}
              fill
              unoptimized
              sizes="(max-width: 640px) 50vw, (max-width: 1280px) 33vw, 25vw"
              className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            />
          ) : (
            <div
              className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-secondary"
              role="img"
              aria-label={`صورة ${category.name} غير متاحة`}>
              <ImageOff aria-hidden="true" size={32} strokeWidth={1.5} />
              <span className="text-xs">الصورة غير متاحة</span>
            </div>
          )}
        </div>
        <div className="px-3 py-3 text-right sm:px-5 sm:py-4">
          <h2 className="text-base font-bold text-textprimary sm:text-lg">
            {category.name}
          </h2>
          <p className="mt-1 text-xs text-secondary sm:text-[13px]">
            {productCountLabel(category.product_count)}
          </p>
          {category.description && (
            <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-secondary sm:text-[13px]">
              {category.description}
            </p>
          )}
        </div>
      </Link>

      {category.children.length > 0 && (
        <ul
          className="flex flex-wrap gap-2 border-t border-border px-3 py-3 sm:px-5 sm:py-4"
          aria-label={`أقسام ${category.name}`}>
          {category.children.map((child) => (
            <li key={child.slug}>
              <Link
                className="inline-flex items-center gap-1.5 rounded-full border border-border bg-bg px-3 py-1.5 text-xs font-bold text-textprimary transition-colors hover:border-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                href={categoryHref(child.slug)}>
                {child.name}
                {child.product_count > 0 && (
                  <span className="font-medium text-secondary">
                    {covertToArabicNumber(child.product_count)}
                  </span>
                )}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}
