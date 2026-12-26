"use client";

import SectionHeading from "./SectionHeading";
import FilterTabs from "@/components/filterTabs";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getStorefrontCategories } from "@/services/storefront";
import { getStorefrontProducts } from "@/services/products";
import { Skeleton } from "@/components/ui/skeleton";
import StorefrontProductCard from "./StorefrontProductCard";
import type { StorefrontCategory } from "@/interfaces/services/storefront";

export default function BestSelling({
  wishlistEnabled,
}: {
  wishlistEnabled: boolean;
}) {
  const [selectedCategory, setSelectedCategory] = useState<string | undefined>(
    undefined,
  );

  const { data: categories, isError: categoryError } = useQuery({
    queryKey: ["storefront-categories"],
    queryFn: getStorefrontCategories,
  });

  const {
    data: products,
    isLoading: loadingProducts,
    isSuccess: isSuccessProducts,
    error: errorProducts,
  } = useQuery({
    queryKey: ["best-selling-products", selectedCategory],
    queryFn: () =>
      getStorefrontProducts({
        ...(selectedCategory ? { category: [selectedCategory] } : {}),
        sort: "best_selling",
        page: 1,
        per_page: 4,
      }),
  });

  return (
    <div className="px-5 sm:px-8 lg:px-20">
      <SectionHeading
        title="الأكثر مبيعاً"
        dsec="أكتر القطع طلباً من عملائنا خلال ٣٠ يوم"
        btn={{ btntxt: "شوف الكل", link: "/products" }}
      />
      {categoryError && (
        <p className="pb-4 text-sm text-red-500" role="status">
          تعذر تحميل تصنيفات المنتجات حالياً.
        </p>
      )}
      {!categoryError && categories && (
        <FilterTabs
          generalStyling="font-bold text-sm rounded-full cursor-pointer bg-bg px-4 py-2"
          parentStyling="flex duration-700 flex-wrap gap-4 pb-10"
          activeStyling="bg-primary text-white"
          setState={setSelectedCategory}
          state={selectedCategory}
          options={[
            { label: "الكل", value: undefined },
            ...categories.map((categ: StorefrontCategory) => ({
              label: categ.name,
              value: categ.slug,
            })),
          ]}
        />
      )}
      {loadingProducts ? (
        <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index: number) => (
            <Skeleton key={index} className=" min-h-87 w-full" />
          ))}
        </div>
      ) : isSuccessProducts ? (
        products.products.length === 0 ? (
          <p className="py-8 text-center text-sm text-secondary" role="status">
            لا توجد منتجات الأكثر مبيعاً في هذا التصنيف حالياً.
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {products.products.map((product) => (
              <StorefrontProductCard
                key={product.id}
                product={product}
                productHref={
                  product.slug
                    ? `/products/${encodeURIComponent(product.slug)}`
                    : null
                }
                badge="best_seller"
                showActions
                wishlistEnabled={wishlistEnabled}
              />
            ))}
          </div>
        )
      ) : (
        <p className="w-full text-center italic text-red-500" role="alert">
          {errorProducts?.message}
        </p>
      )}
    </div>
  );
}
