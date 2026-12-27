"use client";

import NavGuide from "@/components/NavGuide";
import { INavGuide } from "@/interfaces/navGuideInterface";
import { useCallback, useMemo, useState } from "react";
import { Funnel, X } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import type { SetStateAction } from "react";
import FilterTabs from "@/components/filterTabs";
import ProductsFilter from "@/components/pages/products/ProductsFilter";
import OrderingAndNumbering from "@/components/pages/products/OrderingAndNumbering";
import { ArabicPagination } from "@/components/pagination";
import ProductsLabel from "./ProductsLabel";
import { productFlags, type ProductFlag } from "./Specs";
import { useQuery } from "@tanstack/react-query";
import {
  getStorefrontProducts,
  getStorefrontSearchResults,
} from "@/services/products";
import { Skeleton } from "@/components/ui/skeleton";
import { getStorefrontCategories } from "@/services/storefront";
import type { ProductSort } from "@/interfaces/services/webApi";
import type { StorefrontProductsParams } from "@/interfaces/services/products";
import { covertToArabicNumber } from "@/utils/formatters";
import StorefrontProductCard from "@/components/pages/landingPage/StorefrontProductCard";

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
  defaultSort = "newest",
  perPage = 9,
}: {
  wishlistEnabled: boolean;
  defaultSort?: ProductSort;
  perPage?: number;
}) {
  const [filtersOpen, setFiltersOpen] = useState(false);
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
  const flags = {
    instant_delivery: searchParams.get("instant_delivery") === "1",
    has_making_discount: searchParams.get("has_making_discount") === "1",
    has_stones: searchParams.get("has_stones") === "1",
  } satisfies Record<ProductFlag, boolean>;
  const activeFlags = productFlags.filter((flag) => flags[flag]);
  const sortParam = searchParams.get("sort");
  const sortBy =
    sortParam && supportedSorts.includes(sortParam as ProductSort)
      ? sortParam
      : null;

  const updateParams = useCallback(
    (updates: Record<string, string | null>, resetPage = true) => {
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
      updateParams({
        weight_min: String(range[0]),
        weight_max: String(range[1]),
      });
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

  const setFlag = useCallback(
    (flag: ProductFlag, value: boolean) => {
      updateParams({ [flag]: value ? "1" : null });
    },
    [updateParams],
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
      ...productFlags,
    ].forEach((key) => params.delete(key));
    params.set("page", "1");
    const queryString = params.toString();
    router.replace(queryString ? `${pathname}?${queryString}` : pathname);
  }, [pathname, router, searchParams]);

  const { data: categories, isSuccess: isSuccessCateg } = useQuery({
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
      activeFlags,
      perPage,
    ],
    queryFn: () => {
      const params: StorefrontProductsParams = {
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
        ...Object.fromEntries(activeFlags.map((flag) => [flag, 1])),
        page,
        per_page: perPage,
      };

      return query
        ? getStorefrontSearchResults(query, params)
        : getStorefrontProducts(params);
    },
  });

  const activeFilterCount =
    categoriesInUrl.length + karatsInUrl.length + activeFlags.length;
  const shownFrom =
    products && products.products.length > 0
      ? (products.meta.current_page - 1) * products.meta.per_page + 1
      : 0;
  const shownTo = products ? shownFrom + products.products.length - 1 : 0;

  return (
    <div>
      <div className="flex flex-col bg-bg px-5 pt-5.5 pb-5 sm:px-8 lg:px-20 lg:pt-8.5 lg:pb-7.5">
        <NavGuide {...route} />
        <div className="mt-2 lg:mt-2.5">
          <ProductsLabel
            label={query ? `نتائج البحث عن: ${query}` : "كل المنتجات"}
            count={products?.meta.total ?? 0}>
            <p className="hidden text-[13px] text-secondary sm:block">
              الأسعار بتتحدّث مع سعر الذهب لحظة بلحظة
            </p>
          </ProductsLabel>
        </div>
        {isSuccessCateg && (
          <FilterTabs
            generalStyling="shrink-0 cursor-pointer rounded-full border px-3.75 py-2 text-[12.5px] font-bold leading-[1.45] transition-colors lg:px-4.5 lg:py-2.5 lg:text-[13px]"
            parentStyling="-mx-5 mt-4 flex gap-2 overflow-x-auto whitespace-nowrap px-5 [scrollbar-width:none] sm:mx-0 sm:px-0 lg:mt-5.5 lg:gap-2.25"
            activeStyling="border-textprimary bg-textprimary text-white"
            idleStyling="border-border bg-white text-textprimary hover:bg-bg"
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
      <div className="flex items-center justify-between border-b border-border px-5 py-3.5 sm:px-8 lg:hidden">
        <button
          type="button"
          aria-expanded={filtersOpen}
          onClick={() => setFiltersOpen(true)}
          className="flex shrink-0 items-center gap-2 rounded-full bg-textprimary py-2.5 ps-4 pe-3.5 text-xs font-bold text-white">
          <Funnel aria-hidden="true" size={15} />
          فلاتر
          {activeFilterCount > 0 && (
            <span className="flex size-4.5 items-center justify-center rounded-full bg-primary text-[10px] leading-none text-textprimary">
              {covertToArabicNumber(activeFilterCount)}
            </span>
          )}
        </button>
        <OrderingAndNumbering
          sortBy={sortBy}
          setSortBy={setSortBy}
          defaultSort={defaultSort}
          variant="compact"
        />
      </div>
      <div className="relative mx-auto grid w-full max-w-[1440px] grid-cols-1 gap-4 px-4 py-4.5 sm:px-8 lg:grid-cols-[268px_minmax(0,1fr)] lg:gap-8 lg:px-20 lg:py-8.5">
        <aside
          className={`${
            filtersOpen ? "fixed inset-0 z-50 bg-black/40 p-4" : "hidden"
          } lg:static lg:row-start-1 lg:block lg:self-start lg:bg-transparent lg:p-0`}>
          <div className="max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-2xl bg-white p-4 lg:max-h-none lg:overflow-visible lg:rounded-none lg:bg-transparent lg:p-0">
            <div className="mb-3 flex items-center justify-between lg:hidden">
              <h2 className="text-base font-black">الفلاتر</h2>
              <button
                type="button"
                aria-label="إغلاق الفلاتر"
                onClick={() => setFiltersOpen(false)}
                className="flex size-9 items-center justify-center rounded-full bg-bg">
                <X aria-hidden="true" size={18} />
              </button>
            </div>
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
              flags={flags}
              setFlag={setFlag}
              onReset={resetFilters}
            />
          </div>
        </aside>
        <div className="flex min-w-0 flex-col gap-3 lg:col-start-2 lg:row-start-1 lg:gap-5">
          <div className="hidden lg:block">
            <OrderingAndNumbering
              sortBy={sortBy}
              setSortBy={setSortBy}
              defaultSort={defaultSort}
              total={products?.meta.total ?? 0}
              shownFrom={shownFrom}
              shownTo={shownTo}
            />
          </div>

          {loadingProducts ? (
            <div className="grid grid-cols-2 gap-3 sm:gap-5 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, index: number) => (
                <Skeleton key={index} className=" min-h-87 w-full" />
              ))}
            </div>
          ) : isSuccessProducts && products.products.length === 0 ? (
            <p
              className="w-full py-12 text-center text-secondary"
              role="status">
              {query
                ? "لا توجد منتجات مطابقة لبحثك."
                : "لا توجد منتجات مطابقة للفلاتر المحددة."}
            </p>
          ) : isSuccessProducts ? (
            <div className="grid grid-cols-2 gap-x-3 gap-y-4 sm:gap-5 xl:grid-cols-3">
              {products.products.map((product) => (
                <StorefrontProductCard
                  key={product.id}
                  product={product}
                  productHref={
                    product.slug
                      ? `/products/${encodeURIComponent(product.slug)}`
                      : null
                  }
                  showActions
                  wishlistEnabled={wishlistEnabled}
                />
              ))}
            </div>
          ) : (
            <p className="w-full text-red-500 italic text-center" role="alert">
              {errorProducts?.message}
            </p>
          )}
          {isSuccessProducts && products.meta.last_page > 1 && (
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
