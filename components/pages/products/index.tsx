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
import { getStorefrontProducts } from "@/services/products";
import { Skeleton } from "@/components/ui/skeleton";
import { getStorefrontCategories } from "@/services/storefront";

export default function Products({
  initialCategory,
  wishlistEnabled,
}: {
  initialCategory?: string;
  wishlistEnabled: boolean;
}) {
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [sortBy, setSortBy] = useState<string | null>(null);
  const [karat, setKarat] = useState("");
  const [weight, setWeight] = useState<number[]>([1, 20]);
  const [price, setPrice] = useState<number[]>([500, 100000]);
  const [page, setPage] = useState(1);

  const {
    data: categories,
    isSuccess: isSuccessCateg,
  } = useQuery({
    queryKey: ["storefront-categories"],
    queryFn: getStorefrontCategories,
  });

  const {
    data: products,
    isLoading: loadingProducts,
    isSuccess: isSuccessProducts,
    error: errorProducts,
  } = useQuery({
    queryKey: [
      "storefront-products",
      selectedCategory,
      karat,
      page,
      price,
      weight,
    ],
    queryFn: () =>
      getStorefrontProducts({
        ...(selectedCategory ? { category: [selectedCategory] } : {}),
        ...(karat ? { karat: [Number(karat)] } : {}),
        weight_min: weight[0],
        weight_max: weight[1],
        price_min: price[0],
        price_max: price[1],
        page,
        per_page: 10,
      }),
  });

  return (
    <div>
      <div className="bg-bg flex flex-col gap-3 px-20 py-8.5">
        <NavGuide {...route} />
        <ProductsLabel label="كل المنتجات" count={products?.meta.total ?? 0}>
          <p className="text-secondary">
            الأسعار بتتحدّث مع سعر الذهب لحظة بلحظة
          </p>
        </ProductsLabel>
        {isSuccessCateg && (
          <FilterTabs
            setPage={setPage}
            generalStyling="font-bold text-sm rounded-full cursor-pointer bg-bg px-4 py-2"
            parentStyling="flex duration-700 flex-wrap gap-4 pb-10"
            activeStyling="bg-primary text-white"
            setState={setSelectedCategory}
            state={selectedCategory}
            options={[
              { label: "الكل", value: undefined },
              ...categories.map((categ) => ({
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
          <OrderingAndNumbering
            sortBy={sortBy}
            setSortBy={setSortBy}
            count={products?.meta.total ?? 0}
          />

          {loadingProducts ? (
            <div className="mediumGrid gap-5">
              {Array.from({ length: 4 }).map((_, index: number) => (
                <Skeleton key={index} className=" min-h-87 w-full" />
              ))}
            </div>
          ) : isSuccessProducts ? (
            <div className="mediumGrid gap-5">
              {products.products.map((product) => {
                const card: ICard = {
                  id: product.id,
                  description: "",
                  discount_percentage: String(product.making_discount_pct),
                  discount_price: "",
                  is_best_seller: product.badges.includes("best_seller"),
                  is_featured: product.badges.includes("new"),
                  image: product.image?.url ?? "",
                  is_limited_stock: false,
                  is_on_offer: product.offer ? "true" : "false",
                  karat: product.karat,
                  name: product.name,
                  weight: product.gross_grams,
                  price:
                    product.price === null ? undefined : String(product.price),
                  link: product.slug
                    ? `/products/${product.slug}`
                    : `/products/${product.id}`,
                };

                return (
                  <div key={product.id}>
                    <CardComp
                      {...card}
                      favIcon={wishlistEnabled}
                      cartIcon
                    />
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="w-full text-red-500 italic text-center">
              {errorProducts?.message}
            </p>
          )}
          {isSuccessProducts && (
            <ArabicPagination
              currentPage={page}
              totalPages={products.meta.last_page}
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
