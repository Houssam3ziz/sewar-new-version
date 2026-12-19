"use client";

import NavGuide from "@/components/NavGuide";
import { INavGuide } from "@/interfaces/navGuideInterface";
import { useCallback, useMemo } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import type { SetStateAction } from "react";
import FilterTabs from "@/components/filterTabs";
import ProductsFilter from "@/components/pages/products/ProductsFilter";
import OrderingAndNumbering from "@/components/pages/products/OrderingAndNumbering";
import CardComp from "@/components/card";
import { ICard } from "@/interfaces/cardInterface";
import { ArabicPagination } from "@/components/pagination";
import ProductsLabel from "./ProductsLabel";
import { useQuery } from "@tanstack/react-query";
import {
  getStorefrontProducts,
  getStorefrontSearchResults,
} from "@/services/products";
import { Skeleton } from "@/components/ui/skeleton";
import { getStorefrontCategories } from "@/services/storefront";
import type { ProductSort } from "@/interfaces/services/webApi";

const defaultWeight = [1, 20];
const defaultPrice = [500, 100000];
const supportedSorts: ProductSort[] = [
  "newest",
  "price_asc",
  "price_desc",
  "weight_asc",
  "weight_desc",
  "best_selling",
];

function readNumber(value: string | null, fallback: number) {
  if (value === null) return fallback;
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : fallback;
}

export default function Products({
  wishlistEnabled,
}: {
  wishlistEnabled: boolean;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const rawSearch = searchParams.get("q") ?? "";
  const query = rawSearch.trim();
  const categoriesInUrl = searchParams.getAll("category[]");
  if (categoriesInUrl.length === 0) {
    categoriesInUrl.push(...searchParams.getAll("category"));
  }
  const selectedCategory =
    categoriesInUrl.length === 1 ? categoriesInUrl[0] : undefined;
  const selectedCategoryTab =
    categoriesInUrl.length > 1 ? "__multiple__" : selectedCategory;
  const karatsInUrl = searchParams.getAll("karat[]");
  if (karatsInUrl.length === 0) {
    karatsInUrl.push(...searchParams.getAll("karat"));
  }
  const selectedKarat = karatsInUrl[0] ?? "";
  const weightMinParam = searchParams.get("weight_min");
  const weightMaxParam = searchParams.get("weight_max");
  const priceMinParam = searchParams.get("price_min");
  const priceMaxParam = searchParams.get("price_max");
  const weight = useMemo(
    () => [
      readNumber(weightMinParam, defaultWeight[0]),
      readNumber(weightMaxParam, defaultWeight[1]),
    ],
    [weightMaxParam, weightMinParam],
  );
  const price = useMemo(
    () => [
      readNumber(priceMinParam, defaultPrice[0]),
      readNumber(priceMaxParam, defaultPrice[1]),
    ],
    [priceMaxParam, priceMinParam],
  );
  const page = Math.max(1, readNumber(searchParams.get("page"), 1));
  const sortParam = searchParams.get("sort");
  const sortBy =
    sortParam && supportedSorts.includes(sortParam as ProductSort)
      ? sortParam
      : null;

  const updateParams = useCallback(
    (
      updates: Record<string, string | null>,
      resetPage = true,
    ) => {
      const params = new URLSearchParams(searchParams.toString());
      for (const [key, value] of Object.entries(updates)) {
        if (value === null || value === "") params.delete(key);
        else params.set(key, value);
      }

      if (resetPage && !("page" in updates)) params.set("page", "1");
      const queryString = params.toString();
      router.replace(queryString ? `${pathname}?${queryString}` : pathname);
    },
    [pathname, router, searchParams],
  );

  const setCategory = useCallback(
    (value: SetStateAction<string | undefined>) => {
      const category =
        typeof value === "function" ? value(selectedCategory) : value;
      const params = new URLSearchParams(searchParams.toString());
      params.delete("category[]");
      params.delete("category");
      if (category) params.set("category[]", category);
      params.set("page", "1");
      const queryString = params.toString();
      router.replace(queryString ? `${pathname}?${queryString}` : pathname);
    },
    [pathname, router, searchParams, selectedCategory],
  );

  const setCategories = useCallback(
    (values: string[]) => {
      const params = new URLSearchParams(searchParams.toString());
      params.delete("category[]");
      params.delete("category");
      values.forEach((value) => params.append("category[]", value));
      params.set("page", "1");
      const queryString = params.toString();
      router.replace(queryString ? `${pathname}?${queryString}` : pathname);
    },
    [pathname, router, searchParams],
  );

  const setKarat = useCallback(
    (value: string) => {
      const params = new URLSearchParams(searchParams.toString());
      params.delete("karat[]");
      params.delete("karat");
      if (value) params.set("karat[]", value);
      params.set("page", "1");
      const queryString = params.toString();
      router.replace(queryString ? `${pathname}?${queryString}` : pathname);
    },
    [pathname, router, searchParams],
  );

  const setWeight = useCallback(
    (nextValue: number[] | ((value: number[]) => number[])) => {
      const range =
        typeof nextValue === "function" ? nextValue(weight) : nextValue;
      updateParams(
        {
          weight_min: String(range[0]),
          weight_max: String(range[1]),
        },
      );
    },
    [updateParams, weight],
  );

  const setPrice = useCallback(
    (nextValue: number[] | ((value: number[]) => number[])) => {
      const range =
        typeof nextValue === "function" ? nextValue(price) : nextValue;
      updateParams({
        price_min: String(range[0]),
        price_max: String(range[1]),
      });
    },
    [price, updateParams],
  );

  const setSortBy = useCallback(
    (value: SetStateAction<string | null>) => {
      const sort = typeof value === "function" ? value(sortBy) : value;
      updateParams({ sort });
    },
    [sortBy, updateParams],
  );

  const setPage = useCallback(
    (value: SetStateAction<number>) => {
      const nextPage = typeof value === "function" ? value(page) : value;
      updateParams({ page: String(nextPage) }, false);
    },
    [page, updateParams],
  );

  const resetFilters = useCallback(() => {
    const params = new URLSearchParams(searchParams.toString());
    [
      "category[]",
      "category",
      "karat[]",
      "karat",
      "weight_min",
      "weight_max",
      "price_min",
      "price_max",
      "sort",
    ].forEach((key) => params.delete(key));
    params.set("page", "1");
    const queryString = params.toString();
    router.replace(queryString ? `${pathname}?${queryString}` : pathname);
  }, [pathname, router, searchParams]);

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
      query ? "storefront-search" : "storefront-products",
      query,
      categoriesInUrl,
      karatsInUrl,
      page,
      price,
      weight,
      sortBy,
    ],
    queryFn: () => {
      const params = {
        ...(categoriesInUrl.length > 0
          ? { category: categoriesInUrl }
          : selectedCategory
            ? { category: [selectedCategory] }
            : {}),
        ...(karatsInUrl.length > 0
          ? { karat: karatsInUrl.map(Number) }
          : selectedKarat
            ? { karat: [Number(selectedKarat)] }
            : {}),
        ...(sortBy ? { sort: sortBy as ProductSort } : {}),
        weight_min: weight[0],
        weight_max: weight[1],
        price_min: price[0],
        price_max: price[1],
        page,
        per_page: 10,
      };

      return query
        ? getStorefrontSearchResults(query, params)
        : getStorefrontProducts(params);
    },
  });

  return (
    <div>
      <div className="bg-bg flex flex-col gap-3 px-20 py-8.5">
        <NavGuide {...route} />
        <ProductsLabel
          label={query ? `نتائج البحث عن: ${query}` : "كل المنتجات"}
          count={products?.meta.total ?? 0}>
          <p className="text-secondary">
            الأسعار بتتحدّث مع سعر الذهب لحظة بلحظة
          </p>
        </ProductsLabel>
        {isSuccessCateg && (
          <FilterTabs
            generalStyling="font-bold text-sm rounded-full cursor-pointer bg-bg px-4 py-2"
            parentStyling="flex duration-700 flex-wrap gap-4 pb-10"
            activeStyling="bg-primary text-white"
            setState={setCategory}
            state={selectedCategoryTab}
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
            karat={selectedKarat}
            setKarat={setKarat}
            price={price}
            setPrice={setPrice}
            categories={categories ?? []}
            selectedCategories={categoriesInUrl}
            setCategories={setCategories}
            onReset={resetFilters}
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
          ) : isSuccessProducts && products.products.length === 0 ? (
            <p className="w-full py-12 text-center text-secondary" role="status">
              {query
                ? "لا توجد منتجات مطابقة لبحثك."
                : "لا توجد منتجات مطابقة للفلاتر المحددة."}
            </p>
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
            <p className="w-full text-red-500 italic text-center" role="alert">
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
