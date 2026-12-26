"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  BadgeCheck,
  ChevronDown,
  ImageOff,
  Minus,
  PackageCheck,
  Plus,
  RefreshCw,
  ShieldCheck,
  Star,
  Truck,
  X,
  ZoomIn,
} from "lucide-react";
import StorefrontProductCard from "@/components/pages/landingPage/StorefrontProductCard";
import WishlistButton from "@/components/wishlist/WishlistButton";
import type {
  ProductCard,
  ProductDetail,
  StoreConfig,
  StorefrontPage,
} from "@/interfaces/services/webApi";
import type { StorefrontProduct } from "@/interfaces/services/storefront";
import { covertToArabicNumber } from "@/utils/formatters";
import useCartActions from "@/hooks/useCartActions";
import useHydrated from "@/hooks/useHydrated";

interface ProductDetailViewProps {
  product: ProductDetail;
  trustItems: StoreConfig["trust_items"];
  wishlistEnabled?: boolean;
  informationSections: (ProductDetail["info_sections"][number] & {
    page: StorefrontPage | null;
  })[];
}

const availabilityLabels: Record<ProductDetail["availability"], string> = {
  available: "متاح",
  made_to_order: "يُصنع حسب الطلب",
  backorder: "متاح بالطلب",
  reserved: "محجوز",
  sold_out: "نفد من المخزون",
};

const badgeLabels = {
  best_seller: "الأكثر مبيعاً",
  new: "جديد",
  making_discount: "خصم على المصنعية",
} as const;

const trustIcons = {
  hallmark: BadgeCheck,
  shipping: Truck,
  returns: RefreshCw,
  secure: ShieldCheck,
  certificate: BadgeCheck,
  support: PackageCheck,
  price: ShieldCheck,
  gift: PackageCheck,
} as const;

function formatNumber(value: number) {
  return covertToArabicNumber(value);
}

function ProductGallery({ product }: { product: ProductDetail }) {
  const primaryImage =
    product.gallery.find((image) => image.is_primary) ?? product.gallery[0];
  const [selectedImage, setSelectedImage] = useState(primaryImage);
  const [failedImages, setFailedImages] = useState<string[]>([]);
  const [zoomed, setZoomed] = useState(false);

  useEffect(() => {
    if (!zoomed) return;

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setZoomed(false);
    };

    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [zoomed]);

  const imageIsAvailable = (url: string) => !failedImages.includes(url);
  const failImage = (url: string) =>
    setFailedImages((current) =>
      current.includes(url) ? current : [...current, url],
    );

  return (
    <section className="w-full px-5 sm:px-0" aria-label="صور المنتج">
      <div className="relative -mx-5 aspect-square overflow-hidden rounded-none bg-bg sm:mx-0 sm:rounded-2xl">
        {selectedImage && imageIsAvailable(selectedImage.url) ? (
          <Image
            src={selectedImage.url}
            alt={selectedImage.alt || product.name}
            fill
            unoptimized
            sizes="(max-width: 1024px) 100vw, 600px"
            className="object-contain"
            priority
            onError={() => failImage(selectedImage.url)}
          />
        ) : (
          <div
            className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-secondary"
            role="img"
            aria-label={`صورة ${product.name} غير متاحة`}>
            <ImageOff aria-hidden="true" size={40} strokeWidth={1.4} />
            <span className="text-sm">صورة المنتج غير متاحة</span>
          </div>
        )}
        {product.badges.includes("making_discount") &&
          product.price_breakdown &&
          product.price_breakdown.making.discount_pct > 0 && (
            <span className="absolute start-4 top-4 rounded-full bg-primary px-4 py-2 text-xs font-bold text-white">
              خصم {formatNumber(product.price_breakdown.making.discount_pct)}٪
              على المصنعية
            </span>
          )}
        {selectedImage && imageIsAvailable(selectedImage.url) && (
          <button
            type="button"
            onClick={() => setZoomed(true)}
            aria-label="تكبير صورة المنتج"
            className="absolute end-4 top-4 flex size-10 items-center justify-center rounded-full bg-white/90 text-textprimary shadow-sm transition hover:bg-white">
            <ZoomIn aria-hidden="true" size={19} />
          </button>
        )}
      </div>

      {product.gallery.length > 1 && (
        <div className="mt-4 grid grid-cols-4 gap-3 sm:gap-4">
          {product.gallery.map((image, index) => {
            const unavailable = !imageIsAvailable(image.url);

            return (
              <button
                type="button"
                key={`${image.url}-${index}`}
                onClick={() => setSelectedImage(image)}
                aria-label={`عرض الصورة ${formatNumber(index + 1)}`}
                aria-pressed={selectedImage?.url === image.url}
                className={`relative aspect-square overflow-hidden rounded-xl border-2 bg-bg transition ${
                  selectedImage?.url === image.url
                    ? "border-primary"
                    : "border-transparent hover:border-border"
                }`}>
                {unavailable ? (
                  <span className="absolute inset-0 flex items-center justify-center text-secondary">
                    <ImageOff aria-hidden="true" size={22} />
                  </span>
                ) : (
                  <Image
                    src={image.url}
                    alt={image.alt || product.name}
                    fill
                    unoptimized
                    sizes="(max-width: 640px) 22vw, 140px"
                    className="object-cover"
                    onError={() => failImage(image.url)}
                  />
                )}
              </button>
            );
          })}
        </div>
      )}

      {zoomed && selectedImage && imageIsAvailable(selectedImage.url) && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          role="dialog"
          aria-modal="true"
          aria-label={`صورة ${product.name}`}>
          <button
            type="button"
            onClick={() => setZoomed(false)}
            aria-label="إغلاق الصورة المكبرة"
            className="absolute end-5 top-5 z-10 flex size-11 items-center justify-center rounded-full bg-white text-textprimary">
            <X aria-hidden="true" size={22} />
          </button>
          <div className="relative h-[min(85vh,900px)] w-[min(90vw,900px)]">
            <Image
              src={selectedImage.url}
              alt={selectedImage.alt || product.name}
              fill
              unoptimized
              sizes="90vw"
              className="object-contain"
              onError={() => {
                failImage(selectedImage.url);
                setZoomed(false);
              }}
            />
          </div>
        </div>
      )}
    </section>
  );
}

function PriceBreakdown({ product }: { product: ProductDetail }) {
  const breakdown = product.price_breakdown;
  if (!breakdown) {
    return (
      <p className="rounded-xl bg-bg px-4 py-3 text-sm font-bold text-secondary">
        السعر غير متاح حالياً
      </p>
    );
  }

  return (
    <div className="rounded-2xl border border-border bg-white p-5 sm:p-6">
      <h2 className="text-base font-black text-textprimary">
        السعر اتحسب إزاي؟
      </h2>
      <dl className="mt-4 space-y-3 text-sm">
        <div className="flex items-start justify-between gap-4">
          <dt className="text-secondary">
            الذهب ({formatNumber(breakdown.gold.net_grams)} جم ×{" "}
            {formatNumber(breakdown.gold.price_per_gram)} ج.م)
          </dt>
          <dd className="shrink-0 font-bold text-textprimary">
            {formatNumber(breakdown.gold.amount)} ج.م
          </dd>
        </div>
        <div className="flex items-start justify-between gap-4">
          <dt className="text-secondary">
            المصنعية ({formatNumber(breakdown.making.grams)} جم ×{" "}
            {formatNumber(breakdown.making.per_gram)} ج.م)
          </dt>
          <dd className="shrink-0 font-bold text-textprimary">
            {formatNumber(breakdown.making.amount)} ج.م
          </dd>
        </div>
        {breakdown.making.discount_pct > 0 && (
          <div className="flex items-start justify-between gap-4 text-success">
            <dt>
              خصم المصنعية ({formatNumber(breakdown.making.discount_pct)}٪)
            </dt>
            <dd className="shrink-0 font-bold">
              −{formatNumber(breakdown.making.discount_amount)} ج.م
            </dd>
          </div>
        )}
        {breakdown.stones && (
          <div className="flex items-start justify-between gap-4">
            <dt className="text-secondary">
              {breakdown.stones.label}
              {breakdown.stones.details ? ` (${breakdown.stones.details})` : ""}
            </dt>
            <dd className="shrink-0 font-bold text-textprimary">
              {formatNumber(breakdown.stones.amount)} ج.م
            </dd>
          </div>
        )}
        <div className="flex items-center justify-between gap-4 border-t border-border pt-4 text-base">
          <dt className="font-black text-textprimary">الإجمالي</dt>
          <dd className="font-black text-primary">
            {formatNumber(breakdown.total)} ج.م
          </dd>
        </div>
      </dl>
    </div>
  );
}

function mapSimilarProduct(product: ProductCard): StorefrontProduct {
  return {
    id: product.id,
    slug: product.slug,
    sku: product.sku,
    name: product.name,
    type: product.type,
    image: product.image,
    karat: product.karat,
    gross_grams: product.gross_grams,
    net_grams: product.net_grams,
    has_stones: product.has_stones,
    price: product.price,
    making_discount_pct: product.making_discount_pct,
    badges: product.badges,
    availability: product.availability,
    rating: product.rating,
    is_wishlisted: product.is_wishlisted,
    offer: product.offer,
  };
}

export default function ProductDetailView({
  product,
  trustItems,
  informationSections,
  wishlistEnabled = false,
}: ProductDetailViewProps) {
  const cartUiMounted = useHydrated();
  const [selectedSize, setSelectedSize] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [addedToCart, setAddedToCart] = useState(false);
  const {
    addItem,
    mutationPending,
    cartStatus,
    cartError,
    error: mutationError,
  } = useCartActions();
  const canPurchase = ["available", "made_to_order", "backorder"].includes(
    product.availability,
  );
  const hasSizeOptions =
    product.type === "made_to_order" && (product.size_options?.length ?? 0) > 0;
  const canSelectQuantity =
    product.type === "made_to_order" && product.max_qty > 1;
  const sizeIsRequired = hasSizeOptions && !selectedSize;
  const addToCartDisabled =
    !canPurchase ||
    !product.price_breakdown ||
    sizeIsRequired ||
    !cartUiMounted ||
    mutationPending ||
    cartStatus !== "ready";

  const handleAddToCart = async () => {
    setAddedToCart(false);
    setAddedToCart(
      await addItem({
        product_slug: product.slug,
        qty: quantity,
        ...(selectedSize ? { options: { size: selectedSize } } : {}),
      }),
    );
  };

  return (
    <main className="mx-auto w-full max-w-[1440px] px-0 pb-28 pt-0 sm:px-8 sm:pb-16 sm:pt-6 lg:px-20 lg:pt-10">
      <nav
        aria-label="مسار التنقل"
        className="mb-6 hidden flex-wrap items-center gap-2 px-5 text-xs text-secondary sm:flex sm:px-0 sm:text-sm">
        <Link href="/" className="transition hover:text-primary">
          الرئيسية
        </Link>
        {product.category?.breadcrumb.map((item) => (
          <span className="contents" key={item.slug}>
            <span aria-hidden="true">/</span>
            <Link
              href={`/products?category[]=${encodeURIComponent(item.slug)}`}
              className="transition hover:text-primary">
              {item.name}
            </Link>
          </span>
        ))}
        <span aria-hidden="true">/</span>
        <span aria-current="page" className="line-clamp-1 text-textprimary">
          {product.name}
        </span>
      </nav>

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-12">
        <ProductGallery product={product} />

        <section className="flex min-w-0 flex-col gap-5 px-5 sm:px-0">
          <div className="flex flex-wrap items-center gap-2">
            {product.sku && (
              <span className="text-xs text-secondary">
                كود المنتج: {product.sku}
              </span>
            )}
            {product.badges.map((badge) => (
              <span
                key={badge}
                className="rounded-full bg-bg px-3 py-1 text-xs font-bold text-theme">
                {badgeLabels[badge]}
              </span>
            ))}
          </div>

          <div>
            <h1 className="text-2xl font-black leading-relaxed text-textprimary sm:text-3xl">
              {product.name}
            </h1>
            {product.rating.count > 0 && (
              <div
                className="mt-2 flex items-center gap-2 text-sm text-secondary"
                aria-label={`التقييم ${formatNumber(product.rating.average)} من ٥`}>
                <span className="flex text-primary" aria-hidden="true">
                  {Array.from({ length: 5 }, (_, index) => (
                    <Star
                      key={index}
                      size={15}
                      fill={
                        index < Math.round(product.rating.average)
                          ? "currentColor"
                          : "none"
                      }
                    />
                  ))}
                </span>
                <span>
                  {formatNumber(product.rating.average)} (
                  {formatNumber(product.rating.count)} تقييم)
                </span>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-secondary">
            <span>عيار {formatNumber(product.karat)}</span>
            <span>{formatNumber(product.gross_grams)} جم</span>
            <span>{availabilityLabels[product.availability]}</span>
            {product.lead_time_days !== null && (
              <span>مدة التجهيز {formatNumber(product.lead_time_days)} يوم</span>
            )}
          </div>

          <div className="rounded-2xl bg-bg p-5 sm:p-6">
            {product.price_breakdown ? (
              <>
                <p className="text-xs text-secondary">السعر شامل التفاصيل</p>
                <p className="mt-1 text-2xl font-black text-textprimary sm:text-3xl">
                  {formatNumber(product.price_breakdown.total)}{" "}
                  <span className="text-sm font-bold">ج.م</span>
                </p>
                <p className="mt-2 text-xs text-secondary">
                  سعر جرام عيار {formatNumber(product.price_breakdown.gold.karat)}{" "}
                  اليوم:{" "}
                  {formatNumber(product.price_breakdown.gold.price_per_gram)}{" "}
                  ج.م
                </p>
              </>
            ) : (
              <p className="text-sm font-bold text-secondary">
                السعر غير متاح حالياً
              </p>
            )}
          </div>

          <PriceBreakdown product={product} />

          {hasSizeOptions && (
            <label className="flex flex-col gap-2 text-sm font-bold text-textprimary">
              اختاري المقاس
              <select
                value={selectedSize}
                onChange={(event) => setSelectedSize(event.target.value)}
                disabled={mutationPending}
                className="h-12 rounded-xl border border-border bg-white px-4 text-sm font-normal outline-none transition focus:border-primary"
                required>
                <option value="">اختاري المقاس</option>
                {product.size_options?.map((size) => (
                  <option value={size} key={size}>
                    {size}
                  </option>
                ))}
              </select>
            </label>
          )}

          <div className="flex flex-wrap items-center gap-3">
            {canSelectQuantity && (
              <div
                className="flex h-12 items-center overflow-hidden rounded-xl border border-border"
                aria-label="الكمية">
                <button
                  type="button"
                  aria-label="تقليل الكمية"
                  disabled={quantity <= 1 || mutationPending}
                  onClick={() => setQuantity((current) => Math.max(1, current - 1))}
                  className="flex h-full w-11 items-center justify-center text-textprimary disabled:cursor-not-allowed disabled:opacity-40">
                  <Minus aria-hidden="true" size={16} />
                </button>
                <span className="min-w-10 text-center text-sm font-bold">
                  {formatNumber(quantity)}
                </span>
                <button
                  type="button"
                  aria-label="زيادة الكمية"
                  disabled={quantity >= product.max_qty || mutationPending}
                  onClick={() =>
                    setQuantity((current) =>
                      Math.min(product.max_qty, current + 1),
                    )
                  }
                  className="flex h-full w-11 items-center justify-center text-textprimary disabled:cursor-not-allowed disabled:opacity-40">
                  <Plus aria-hidden="true" size={16} />
                </button>
              </div>
            )}
            <button
              type="button"
              disabled={addToCartDisabled}
              onClick={() => void handleAddToCart()}
              className="hidden h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-primary px-6 text-sm font-black text-white transition hover:bg-theme disabled:cursor-not-allowed disabled:bg-secondary sm:flex">
              {mutationPending ? "جارٍ الإضافة..." : "أضيفي للسلة"}
            </button>
            {wishlistEnabled && product.slug && (
              <WishlistButton
                slug={product.slug}
                name={product.name}
                initialSaved={product.is_wishlisted}
                iconSize={20}
                className="size-12 shrink-0 rounded-xl border border-border bg-white transition hover:border-primary"
              />
            )}
          </div>
          {cartUiMounted && (mutationError || cartError) && (
            <p className="text-sm text-red-600" role="alert">
              {mutationError || cartError}
            </p>
          )}
          {addedToCart && (
            <p className="text-sm text-success" role="status">
              تمت إضافة المنتج إلى السلة.
            </p>
          )}

          {trustItems.length > 0 && (
            <ul className="grid grid-cols-3 gap-2 border-y border-border py-5 sm:gap-3">
              {trustItems.map((item) => {
                const Icon = trustIcons[item.icon];

                return (
                  <li
                    key={`${item.icon}-${item.title}`}
                    className="flex min-w-0 flex-col items-center gap-1 text-center text-textprimary sm:flex-row sm:gap-3 sm:text-start">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-bg text-theme sm:size-10">
                      <Icon aria-hidden="true" size={19} strokeWidth={1.7} />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-xs font-bold">{item.title}</span>
                      {item.subtitle && (
                        <span className="mt-1 block text-[11px] text-secondary">
                          {item.subtitle}
                        </span>
                      )}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}

          <div className="divide-y divide-border border-y border-border">
            <details className="group py-4" open>
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-bold text-textprimary [&::-webkit-details-marker]:hidden">
                تفاصيل المنتج
                <ChevronDown
                  aria-hidden="true"
                  size={18}
                  className="shrink-0 transition group-open:rotate-180"
                />
              </summary>
              <div className="pt-4">
                {product.description && (
                  <p className="text-sm leading-7 text-secondary">
                    {product.description}
                  </p>
                )}
                {product.attributes.length > 0 && (
                  <dl className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {product.attributes.map((attribute) => (
                      <div
                        key={attribute.key}
                        className="flex justify-between gap-3 rounded-lg bg-bg px-3 py-2 text-xs">
                        <dt className="text-secondary">{attribute.label}</dt>
                        <dd className="font-bold text-textprimary">
                          {attribute.value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                )}
              </div>
            </details>

            {informationSections.map((section) => {
              if (!section.page) return null;

              return (
                <details className="group py-4" key={section.key}>
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-bold text-textprimary [&::-webkit-details-marker]:hidden">
                    {section.title}
                    <ChevronDown
                      aria-hidden="true"
                      size={18}
                      className="shrink-0 transition group-open:rotate-180"
                    />
                  </summary>
                  <div
                    className="space-y-3 pt-4 text-sm leading-7 text-secondary [&_h2]:font-bold [&_h2]:text-textprimary [&_h3]:font-bold [&_h3]:text-textprimary [&_ul]:list-disc [&_ul]:ps-5 [&_ol]:list-decimal [&_ol]:ps-5 [&_a]:text-theme [&_a]:underline"
                    dangerouslySetInnerHTML={{
                      __html: section.page.body_html,
                    }}
                  />
                </details>
              );
            })}
          </div>
        </section>
      </div>

      {product.similar.length > 0 && (
        <section className="mt-12 px-5 sm:mt-20 sm:px-0">
          <div className="mb-7 flex items-end justify-between">
            <div>
              <h2 className="text-2xl font-black text-textprimary sm:text-[30px]">
                منتجات مشابهة
              </h2>
              <p className="mt-1 text-sm text-secondary">
                اختيارات قريبة من ذوقك
              </p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {product.similar.map((similarProduct) => (
              <StorefrontProductCard
                key={similarProduct.id}
                product={mapSimilarProduct(similarProduct)}
                productHref={
                  similarProduct.slug
                    ? `/products/${encodeURIComponent(similarProduct.slug)}`
                    : null
                }
              />
            ))}
          </div>
        </section>
      )}
      <div className="fixed inset-x-0 bottom-0 z-30 flex items-center gap-3 border-t border-border bg-white px-5 py-3 shadow-[0_-8px_24px_rgba(42,33,26,0.08)] sm:hidden">
        <div className="shrink-0">
          <p className="text-lg font-black text-textprimary">
            {product.price_breakdown
              ? formatNumber(product.price_breakdown.total)
              : "—"}
            <span className="ms-1 text-[10px] font-medium text-secondary">
              ج.م
            </span>
          </p>
          <p className="text-[10px] text-secondary">
            عيار {formatNumber(product.karat)}
          </p>
        </div>
        <button
          type="button"
          disabled={addToCartDisabled}
          onClick={() => void handleAddToCart()}
          className="flex h-12 min-w-0 flex-1 items-center justify-center gap-2 rounded-xl bg-primary px-3 text-sm font-black text-white transition hover:bg-theme disabled:cursor-not-allowed disabled:bg-secondary">
          {mutationPending ? "جارٍ الإضافة..." : "أضيفي للسلة"}
        </button>
      </div>
    </main>
  );
}
