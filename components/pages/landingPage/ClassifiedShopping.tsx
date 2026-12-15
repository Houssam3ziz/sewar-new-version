import Image from "next/image";
import Link from "next/link";
import SectionHeading from "./SectionHeading";
import type { StorefrontCategory } from "@/interfaces/services/storefront";
import { getStorefrontCategories } from "@/services/storefront";
import { covertToArabicNumber } from "@/utils/formatters";

export default async function ClassifiedShopping() {
  let categories: StorefrontCategory[] = [];

  try {
    categories = await getStorefrontCategories();
  } catch (error) {
    console.error("Failed to fetch categories:", error);
  }

  return (
    <div className="px-20">
      <SectionHeading
        title="تسوق حسب التصنيف"
        dsec="كل قطعة موزونة ومدموغة — اختار النوع اللي يناسبك"
        btn={{ link: "/products", btntxt: "كل التصنيفات" }}
      />
      {categories?.length === 0 ? (
        <div className="py-8 text-center text-sm text-secondary">
          تعذر تحميل التصنيفات حالياً.
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 xl:grid-cols-6">
          {categories?.slice(0, 6).map((category) => (
            <Link
              className="overflow-hidden rounded-xl border border-border bg-white"
              href="/products"
              key={category.slug}>
              <div className="relative aspect-[196/186] bg-bg">
                {category.image && (
                  <Image
                    src={category.image}
                    alt={category.name}
                    fill
                    unoptimized
                    sizes="(max-width: 640px) 50vw, (max-width: 1280px) 33vw, 17vw"
                    className="object-cover"
                  />
                )}
              </div>
              <div className="h-[82px] px-4 py-3 text-right">
                <h3 className="font-bold text-textprimary">{category.name}</h3>
                <p className="mt-1 text-xs text-secondary">
                  {covertToArabicNumber(category.product_count)} قطعة
                </p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
