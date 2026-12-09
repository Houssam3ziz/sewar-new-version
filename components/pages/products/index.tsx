"use client";

import NavGuide from "@/components/NavGuide";
import { INavGuide } from "@/interfaces/navGuideInterface";
import { useState } from "react";
import FilterTabs from "@/components/filterTabs";
import ProductsFilter from "@/components/pages/products/ProductsFilter";
import OrderingAndNumbering from "@/components/pages/products/OrderingAndNumbering";
import CardComp from "@/components/card";
import { ICard } from "@/interfaces/cardInterface";
import { ArabicPagination } from "@/components/pagination";
import ProductsLabel from "./ProductsLabel";
import { useQuery } from "@tanstack/react-query";
import { getProducts } from "@/services/products";
import { Skeleton } from "@/components/ui/skeleton";
import { getCategories } from "@/services/categories";

export default function Products() {
  const [selectedCategory, setSelectedCategory] = useState<string | undefined>(
    undefined,
  );
  const [sortBy, setSortBy] = useState<string | null>(null);
  const [karat, setKarat] = useState("");
  const [weight, setWeight] = useState<number[]>([1, 20]);
  const [price, setPrice] = useState<number[]>([500, 100000]);
  const [page, setPage] = useState(1);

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
    queryKey: ["products", selectedCategory, page, price, weight],
    queryFn: () =>
      getProducts({
        categories__slug: selectedCategory,
        karat,
        weight__gte: weight[0],
        weight__lte: weight[1],
        price__gte: price[0],
        price__lte: price[1],
        page,
        page_size: 10,
      }),
    refetchOnMount: false,
    // enabled : !selectedCategory
  });

  return (
    <div>
      <div className="bg-bg flex flex-col gap-3 px-20 py-8.5">
        <NavGuide {...route} />
        <ProductsLabel label="كل المنتجات" count={248}>
          <p className="text-secondary">
            الأسعار بتتحدّث مع سعر الذهب لحظة بلحظة
          </p>
        </ProductsLabel>
        {isSuccessCateg && Array.isArray(categories) && (
          <FilterTabs
            generalStyling="font-bold text-sm rounded-full cursor-pointer bg-bg px-4 py-2"
            parentStyling="flex duration-700 flex-wrap gap-4 pb-10"
            activeStyling="bg-primary text-white"
            setState={setSelectedCategory}
            state={selectedCategory}
            options={[
              { label: "الكل", value: undefined },
              ...categories.map((categ: { name: string; slug: string }) => ({
                label: categ.name,
                value: categ.slug,
              })),
            ]}
          />
        )}
      </div>
      <div className="px-20 py-8.5 relative grid grid-cols-4 gap-10">
        <div className="col-span-1">
          <ProductsFilter
            weight={weight}
            setWeight={setWeight}
            karat={karat}
            setKarat={setKarat}
            price={price}
            setPrice={setPrice}
          />
        </div>
        <div className="col-span-3 flex flex-col gap-5">
          <OrderingAndNumbering sortBy={sortBy} setSortBy={setSortBy} />

          {loadingProducts ? (
            <div className="mediumGrid gap-5">
              {Array.from({ length: 4 }).map((_, index: number) => (
                <Skeleton key={index} className=" min-h-87 w-full" />
              ))}
            </div>
          ) : isSuccessProducts ? (
            <div className="mediumGrid gap-5">
              {(products?.results ?? []).map((result: ICard) => (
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
          {isSuccessProducts && (
            <ArabicPagination
              currentPage={page}
              totalPages={Math.ceil(products?.count / 10)}
              onPageChange={(val) => setPage(val)}
            />
          )}
        </div>
      </div>
    </div>
  );
}

const route: INavGuide = {
  previousLinks: [{ label: "الرئيسية", link: "/" }],
  currentLink: { label: "كل المنتجات", link: "/products" },
};
