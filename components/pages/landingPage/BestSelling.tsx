"use client";

import CardComp from "@/components/card";
import SectionHeading from "./SectionHeading";
import FilterTabs from "@/components/filterTabs";
import { useState } from "react";
import { ICard } from "@/interfaces/cardInterface";
import { useQuery } from "@tanstack/react-query";
import { getCategories } from "@/services/categories";
import { getProducts } from "@/services/products";
import { Skeleton } from "@/components/ui/skeleton";

export default function BestSelling() {
  const [selectedCategory, setSelectedCategory] = useState<string | undefined>(
    undefined,
  );

  const {
    data: categories,
    // isLoading: loadingCategories,
    isSuccess: isSuccessCateg,
    // error: categoryError,
  } = useQuery({
    queryKey: ["categories"],
    queryFn: getCategories,
  });

  const {
    data: products,
    isLoading: loadingProducts,
    isSuccess: isSuccessProducts,
    error: errorProducts,
  } = useQuery({
    queryKey: ["products", selectedCategory],
    queryFn: () =>
      getProducts({
        categories__slug: selectedCategory,
        page: 1,
        page_size: 4,
      }),
    // enabled : !selectedCategory
  });
  return (
    <div className="px-20">
      <SectionHeading
        title="الأكثر مبيعاً"
        dsec="أكتر القطع طلباً من عملائنا خلال ٣٠ يوم"
        btn={{ btntxt: "شوف الكل", link: "/" }}
      />
      {isSuccessCateg && (
        <FilterTabs
          generalStyling="font-bold text-sm rounded-full cursor-pointer bg-bg px-4 py-2"
          parentStyling="flex duration-700 flex-wrap gap-4 pb-10"
          activeStyling="bg-primary text-white"
          setState={setSelectedCategory}
          state={selectedCategory}
          options={[
            { label: "الكل", value: "undefined" },
            categories?.categories?.map(
              (categ: { name: string; slug: string }) => ({
                label: categ.name,
                value: categ.slug,
              }),
            ),
          ]}
        />
      )}
      {loadingProducts ? (
        <div className="smallGrid grid gap-5">
          {Array.from({ length: 4 }).map((_, index: number) => (
            <Skeleton key={index} className=" min-h-87 w-full" />
          ))}
        </div>
      ) : isSuccessProducts ? (
        <div className="smallGrid grid gap-5">
          {products?.products?.map((result: ICard) => (
            <div key={result.id}>
              <CardComp {...result} favIcon cartIcon />
            </div>
          ))}
        </div>
      ) : (
        <p className="w-full text-red-500 italic text-center">
          {errorProducts?.message}
        </p>
      )}
    </div>
  );
}
