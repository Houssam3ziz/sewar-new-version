import Image from "next/image";
import Link from "next/link";
import { ImageOff } from "lucide-react";
import SectionHeading from "./SectionHeading";
import type { StorefrontCategory } from "@/interfaces/services/storefront";
import { getStorefrontCategories } from "@/services/storefront";
import { covertToArabicNumber } from "@/utils/formatters";

export default async function ClassifiedShopping() {
  let categories: StorefrontCategory[] = [];
  let hasError = false;

  try {
    categories = await getStorefrontCategories();
  } catch (error) {
    console.error("Failed to fetch categories:", error);
    hasError = true;
  }

  return (
    <section className="px-4 sm:px-8 lg:px-20">
      <SectionHeading
        title="تسوق حسب التصنيف"
        dsec="كل قطعة موزونة ومدموغة — اختار النوع اللي يناسبك"
        btn={{ link: "/categories", btntxt: "كل التصنيفات" }}
      />
      {categories.length === 0 ? (
        <div className="py-8 text-center text-sm text-secondary" role="status">
          {hasError
            ? "تعذر تحميل التصنيفات حالياً."
            : "لا توجد تصنيفات متاحة حالياً."}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 xl:grid-cols-6">
          {categories.map((category) => (
            <Link
              className="overflow-hidden rounded-2xl border border-border bg-white transition-colors hover:border-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              href={{
                pathname: "/products",
                query: { "category[]": category.slug },
              }}
              key={category.slug}>
              <div className="relative aspect-[196/186] bg-bg">
                {category.image ? (
                  <Image
                    src={category.image}
                    alt={category.name}
                    fill
                    unoptimized
                    sizes="(max-width: 640px) 50vw, (max-width: 1280px) 33vw, 17vw"
                    className="object-cover"
                  />
                ) : (
                  <div
                    className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-secondary"
                    role="img"
                    aria-label={`صورة ${category.name} غير متاحة`}>
                    <ImageOff aria-hidden="true" size={28} strokeWidth={1.5} />
                    <span className="text-xs">الصورة غير متاحة</span>
                  </div>
                )}
              </div>
              <div className="h-[76px] px-3 py-3 text-right sm:h-[82px] sm:px-4">
                <h3 className="font-bold text-textprimary">{category.name}</h3>
                <p className="mt-1 text-xs text-secondary">
                  {covertToArabicNumber(category.product_count)} قطعة
                </p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
