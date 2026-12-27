"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import { ImageOff } from "lucide-react";
import { TextField } from "@/components/TextField";
import { getStorefrontSearchSuggestions } from "@/services/products";
import type { StorefrontSearchSuggestion } from "@/interfaces/services/storefront";
import { covertToArabicNumber } from "@/utils/formatters";
import { useMobileNavPanel } from "./mobilePanel";

export default function SearchComp() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<
    Awaited<ReturnType<typeof getStorefrontSearchSuggestions>>["suggestions"]
  >({ products: [], categories: [] });
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const isMobileSearchOpen = useMobileNavPanel(
    (state) => state.activePanel === "search",
  );
  const togglePanel = useMobileNavPanel((state) => state.toggle);
  const closePanel = useMobileNavPanel((state) => state.close);
  const [activeIndex, setActiveIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);

  const entries = useMemo(
    () => [
      ...suggestions.products.map((product) => ({
        kind: "product" as const,
        key: `product-${product.slug}`,
        href: `/products/${encodeURIComponent(product.slug)}`,
        product,
      })),
      ...suggestions.categories.map((category) => ({
        kind: "category" as const,
        key: `category-${category.slug}`,
        href: `/products?${new URLSearchParams({
          "category[]": category.slug,
        }).toString()}`,
        category,
      })),
    ],
    [suggestions],
  );

  useEffect(() => {
    const trimmedQuery = query.trim();
    if (trimmedQuery.length < 2) return;

    const controller = new AbortController();
    const timeoutId = window.setTimeout(async () => {
      setIsLoading(true);
      setErrorMessage(null);

      try {
        const response = await getStorefrontSearchSuggestions(
          trimmedQuery,
          controller.signal,
        );
        if (!controller.signal.aborted) {
          setSuggestions({
            products: response.suggestions.products.slice(0, 6),
            categories: response.suggestions.categories.slice(0, 3),
          });
          setActiveIndex(-1);
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setSuggestions({ products: [], categories: [] });
          setErrorMessage(
            error instanceof Error
              ? error.message
              : "تعذر تحميل اقتراحات البحث حالياً.",
          );
        }
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    }, 250);

    return () => {
      window.clearTimeout(timeoutId);
      controller.abort();
    };
  }, [query]);

  const navigateToSearch = () => {
    const trimmedQuery = query.trim();
    if (!trimmedQuery) return;

    const params = new URLSearchParams(window.location.search);
    params.set("q", trimmedQuery);
    params.set("page", "1");
    router.push(`/products?${params.toString()}`);
    setIsOpen(false);
    closePanel();
    setActiveIndex(-1);
    inputRef.current?.blur();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Escape") {
      setIsOpen(false);
      setActiveIndex(-1);
      return;
    }

    if (event.key === "ArrowDown" && entries.length > 0) {
      event.preventDefault();
      setIsOpen(true);
      setActiveIndex((index) => (index + 1) % entries.length);
      return;
    }

    if (event.key === "ArrowUp" && entries.length > 0) {
      event.preventDefault();
      setIsOpen(true);
      setActiveIndex((index) => (index <= 0 ? entries.length - 1 : index - 1));
      return;
    }

    if (event.key === "Enter" && activeIndex >= 0 && entries[activeIndex]) {
      event.preventDefault();
      router.push(entries[activeIndex].href);
      setIsOpen(false);
      setActiveIndex(-1);
      inputRef.current?.blur();
    }
  };

  return (
    <div className="w-auto min-w-0 xl:relative xl:w-95 xl:shrink">
      <button
        type="button"
        aria-label="البحث عن المنتجات"
        aria-expanded={isMobileSearchOpen}
        onClick={() => {
          togglePanel("search");
          setIsOpen(false);
        }}
        className="flex size-10 items-center justify-center rounded-full bg-bg xl:hidden">
        <Image
          alt=""
          aria-hidden="true"
          src="/icons/search.svg"
          width={20}
          height={20}
        />
      </button>
      <div
        className={`${
          isMobileSearchOpen
            ? "absolute inset-x-4 top-full z-50 mt-2 block rounded-2xl bg-white p-3 shadow-xl sm:inset-x-8 xl:inset-auto"
            : "hidden"
        } xl:relative xl:mt-0 xl:block xl:w-full xl:bg-transparent xl:p-0 xl:shadow-none`}>
        <form
          role="search"
          onSubmit={(event) => {
            event.preventDefault();
            navigateToSearch();
          }}>
          <TextField
            parent_classname="bg-bg! rounded-[14px] pr-3"
            className="grow py-3 pr-10 text-[13.5px]"
            onChange={(event) => {
              const nextQuery = event.target.value;
              setQuery(nextQuery);
              setSuggestions({ products: [], categories: [] });
              setIsLoading(nextQuery.trim().length >= 2);
              setErrorMessage(null);
              setActiveIndex(-1);
              setIsOpen(true);
            }}
            onFocus={() => setIsOpen(true)}
            onKeyDown={handleKeyDown}
            ref={inputRef}
            value={query}
            placeholder="ابحث عن خاتم، غويشة، سلسلة..."
            icon="/icons/search.svg"
            type="search"
            name="search"
            dir="rtl"
            autoComplete="off"
            role="combobox"
            aria-label="ابحث عن المنتجات والتصنيفات"
            aria-autocomplete="list"
            aria-expanded={isOpen && query.trim().length >= 2}
            aria-controls="storefront-search-suggestions"
            aria-activedescendant={
              activeIndex >= 0 ? `search-suggestion-${activeIndex}` : undefined
            }
          />
        </form>
        {isOpen && query.trim().length >= 2 && (
          <div
            id="storefront-search-suggestions"
            role="listbox"
            aria-label="اقتراحات البحث"
            className="absolute inset-x-0 top-full z-50 mt-2 max-h-[min(70vh,28rem)] overflow-y-auto rounded-2xl border border-border bg-white p-2 shadow-xl">
            {isLoading ? (
              <p className="px-4 py-3 text-sm text-secondary" role="status">
                جاري البحث...
              </p>
            ) : errorMessage ? (
              <p className="px-4 py-3 text-sm text-red-600" role="alert">
                {errorMessage}
              </p>
            ) : entries.length === 0 ? (
              <p className="px-4 py-3 text-sm text-secondary" role="status">
                لا توجد نتائج مطابقة.
              </p>
            ) : (
              <>
                {suggestions.products.length > 0 && (
                  <p className="px-3 pb-1 pt-2 text-xs font-bold text-secondary">
                    المنتجات
                  </p>
                )}
                {entries.map((entry, index) => (
                  <Fragment key={entry.key}>
                    {index === suggestions.products.length &&
                      suggestions.categories.length > 0 && (
                        <p className="px-3 pb-1 pt-2 text-xs font-bold text-secondary">
                          التصنيفات
                        </p>
                      )}
                    <Link
                      id={`search-suggestion-${index}`}
                      role="option"
                      aria-selected={activeIndex === index}
                      href={entry.href}
                      onClick={() => {
                        setIsOpen(false);
                        setActiveIndex(-1);
                      }}
                      onMouseEnter={() => setActiveIndex(index)}
                      className={`flex items-center gap-3 rounded-xl px-3 py-2 ${
                        activeIndex === index ? "bg-bg" : "hover:bg-bg"
                      }`}>
                      {entry.kind === "product" ? (
                        <ProductSuggestion product={entry.product} />
                      ) : (
                        <span className="w-full py-2 text-sm font-bold text-textprimary">
                          {entry.category.name}
                        </span>
                      )}
                    </Link>
                  </Fragment>
                ))}
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function ProductSuggestion({
  product,
}: {
  product: StorefrontSearchSuggestion;
}) {
  return (
    <>
      <span className="relative flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-bg">
        {product.image ? (
          <Image
            src={product.image}
            alt=""
            fill
            unoptimized
            sizes="48px"
            className="object-cover"
          />
        ) : (
          <ImageOff aria-hidden="true" size={18} className="text-secondary" />
        )}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-bold text-textprimary">
          {product.name}
        </span>
        <span className="mt-1 flex flex-wrap gap-x-2 text-xs text-secondary">
          <span>عيار {covertToArabicNumber(product.karat)}</span>
          {product.price === null ? (
            <span>السعر غير متاح حالياً</span>
          ) : (
            <span>{covertToArabicNumber(product.price)} ج.م</span>
          )}
        </span>
      </span>
    </>
  );
}
