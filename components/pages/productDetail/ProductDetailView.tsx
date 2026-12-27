"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  BadgeCheck,
  ChevronDown,
  ChevronLeft,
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
  priceLockMinutes?: number | null;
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

function ProductGallery({
  product,
  wishlistEnabled,
}: {
  product: ProductDetail;
  wishlistEnabled: boolean;
}) {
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
    <section
      className="w-full bg-bg px-5 pb-4 sm:bg-transparent sm:px-0 sm:pb-0"
      aria-label="صور المنتج">
      <div className="relative -mx-5 aspect-square overflow-hidden rounded-none bg-bg sm:mx-0 sm:rounded-3xl">
        {selectedImage && imageIsAvailable(selectedImage.url) ? (
          <Image
            src={selectedImage.url}
            alt={selectedImage.alt || product.name}
            fill
            unoptimized
            sizes="(max-width: 1024px) 100vw, 600px"
            className="object-cover"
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
        <div className="absolute start-4 top-4 flex flex-col items-start gap-2 sm:start-4.5 sm:top-4.5">
          {product.badges.includes("making_discount") &&
            product.price_breakdown &&
            product.price_breakdown.making.discount_pct > 0 && (
              <span className="rounded-full bg-primary px-4 py-2 text-xs font-bold text-white">
                خصم {formatNumber(product.price_breakdown.making.discount_pct)}٪
                على المصنعية
              </span>
            )}
          {/* On mobile the product badges sit on the image (Figma 482:11872). */}
          {product.badges
            .filter((badge) => badge !== "making_discount")
            .map((badge) => (
              <span
                key={badge}
                className="rounded-full bg-textprimary px-3 py-1.5 text-[11px] font-bold text-white sm:hidden">
                {badgeLabels[badge]}
              </span>
            ))}
        </div>
        {wishlistEnabled && product.slug && (
          <WishlistButton
            slug={product.slug}
            name={product.name}
            initialSaved={product.is_wishlisted}
            iconSize={20}
            className="absolute end-4 top-4 size-10.5 rounded-full bg-white shadow-[0_2px_8px_0_rgba(41,33,26,0.1)] sm:hidden"
          />
        )}
        {selectedImage && imageIsAvailable(selectedImage.url) && (
          <button
            type="button"
            onClick={() => setZoomed(true)}
            aria-label="تكبير صورة المنتج"
            className={`absolute end-4 flex size-11 items-center justify-center rounded-full bg-white text-textprimary shadow-[0_2px_8px_0_rgba(41,33,26,0.1)] transition hover:bg-white sm:end-4.5 sm:top-4.5 sm:bottom-auto ${
              // The heart takes the top corner on mobile, so zoom moves to the bottom there.
              wishlistEnabled && product.slug ? "bottom-4" : "top-4"
            }`}>
            <ZoomIn aria-hidden="true" size={20} />
          </button>
        )}
      </div>

      {product.gallery.length > 1 && (
        <div className="mt-3.5 grid grid-cols-4 gap-2.5 sm:gap-3.5">
          {product.gallery.map((image, index) => {
            const unavailable = !imageIsAvailable(image.url);

            return (
              <button
                type="button"
                key={`${image.url}-${index}`}
                onClick={() => setSelectedImage(image)}
                aria-label={`عرض الصورة ${formatNumber(index + 1)}`}
                aria-pressed={selectedImage?.url === image.url}
                className={`relative aspect-140/138 overflow-hidden rounded-xl border-2 bg-bg transition sm:rounded-2xl ${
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

function BreakdownRow({
  label,
  detail,
  amount,
  tone = "default",
}: {
  label: string;
  detail?: string | null;
  amount: string;
  tone?: "default" | "success";
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-2 leading-[1.45]">
      <dt className="min-w-0">
        <span
          className={`block text-[13px] font-medium ${tone === "success" ? "text-success" : "text-textprimary"}`}>
          {label}
        </span>
        {detail && (
          <span className="mt-px block text-[10.5px] text-secondary">
            {detail}
          </span>
        )}
      </dt>
      <dd
        className={`shrink-0 text-sm font-bold ${tone === "success" ? "text-success" : "text-textprimary"}`}>
        {amount}{" "}
        <span className="text-[10.5px] font-medium text-secondary">ج.م</span>
      </dd>
    </div>
  );
}

function PriceBreakdown({
  product,
  priceLockMinutes,
}: {
  product: ProductDetail;
  priceLockMinutes: number | null;
}) {
  const breakdown = product.price_breakdown;
  if (!breakdown) {
    return (
      <p className="rounded-xl bg-bg px-4 py-3 text-sm font-bold text-secondary">
        السعر غير متاح حالياً
      </p>
    );
  }

  return (
    <div className="rounded-[20px] bg-bg px-4 py-4 sm:px-4.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm font-bold text-textprimary">
          السعر اتحسب إزاي؟
        </h2>
        <span className="flex items-center gap-1.75 rounded-full bg-white px-2.5 py-1.25 text-[10.5px] font-bold text-theme">
          <span
            aria-hidden="true"
            className="size-1.5 rounded-full bg-primary"
          />
          سعر جرام {formatNumber(breakdown.gold.karat)} النهاردة{" "}
          {formatNumber(breakdown.gold.price_per_gram)}
        </span>
      </div>
      <dl className="mt-3.5 divide-y divide-border">
        <BreakdownRow
          label="قيمة الذهب"
          detail={`${formatNumber(breakdown.gold.net_grams)} جرام عيار ${formatNumber(breakdown.gold.karat)} × ${formatNumber(breakdown.gold.price_per_gram)}`}
          amount={formatNumber(breakdown.gold.amount)}
        />
        <BreakdownRow
          label="المصنعية"
          detail={`${formatNumber(breakdown.making.grams)} جرام × ${formatNumber(breakdown.making.per_gram)} ج.م للجرام`}
          amount={formatNumber(breakdown.making.amount)}
        />
        {breakdown.making.discount_pct > 0 && (
          <BreakdownRow
            label={`خصم المصنعية (${formatNumber(breakdown.making.discount_pct)}٪)`}
            amount={`−${formatNumber(breakdown.making.discount_amount)}`}
            tone="success"
          />
        )}
        {breakdown.stones && (
          <BreakdownRow
            label={breakdown.stones.label}
            detail={breakdown.stones.details}
            amount={formatNumber(breakdown.stones.amount)}
          />
        )}
        <div className="mt-3 flex items-baseline justify-between gap-4 pt-3">
          <dt className="text-[14.5px] font-bold text-textprimary">الإجمالي</dt>
          <dd className="shrink-0 text-xl leading-[1.15] font-black text-textprimary">
            {formatNumber(breakdown.total)}{" "}
            <span className="text-[11.5px] font-medium text-secondary">
              ج.م
            </span>
          </dd>
        </div>
      </dl>
      <p className="mt-2.5 text-[11px] leading-[1.6] text-secondary">
        السعر بيتحرك مع سعر الذهب
        {priceLockMinutes
          ? `. أول ما تضيفه للسلة بيتثبتلك ${formatNumber(priceLockMinutes)} دقيقة.`
          : "."}
      </p>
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
  priceLockMinutes = null,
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

  const visibleBadges = product.badges.filter(
    (badge) => badge !== "making_discount",
  );

  return (
    <main className="mx-auto w-full max-w-[1440px] px-0 pb-28 pt-0 sm:px-8 sm:pb-16 sm:pt-6 lg:px-20 lg:pt-8">
      <nav
        aria-label="مسار التنقل"
        className="mb-6.5 hidden flex-wrap items-center gap-2 px-5 text-xs font-medium text-secondary sm:flex sm:px-0 sm:text-[12.5px]">
        <Link href="/" className="transition hover:text-primary">
          الرئيسية
        </Link>
        {product.category?.breadcrumb.map((item) => (
          <span className="contents" key={item.slug}>
            <ChevronLeft aria-hidden="true" size={14} />
            <Link
              href={`/products?category[]=${encodeURIComponent(item.slug)}`}
              className="transition hover:text-primary">
              {item.name}
            </Link>
          </span>
        ))}
        <ChevronLeft aria-hidden="true" size={14} />
        <span aria-current="page" className="line-clamp-1 text-textprimary">
          {product.name}
        </span>
      </nav>

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,600fr)_minmax(0,632fr)] lg:gap-12">
        <ProductGallery product={product} wishlistEnabled={wishlistEnabled} />

        <section className="flex min-w-0 flex-col gap-5 px-5 sm:px-0">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="hidden flex-wrap gap-2 sm:flex">
                {visibleBadges.map((badge) => (
                  <span
                    key={badge}
                    className="rounded-full bg-textprimary px-3 py-1.5 text-[11px] font-bold text-white">
                    {badgeLabels[badge]}
                  </span>
                ))}
              </div>
              {product.sku && (
                <span className="text-[11.5px] text-secondary/60">
                  كود القطعة {product.sku}
                </span>
              )}
            </div>

            <h1 className="mt-3 text-2xl leading-[1.3] font-black text-textprimary sm:text-[30px]">
              {product.name}
            </h1>
            {product.rating.count > 0 && (
              <div
                className="mt-2.5 flex items-center gap-2.25 text-[12.5px] font-medium text-secondary"
                aria-label={`التقييم ${formatNumber(product.rating.average)} من ٥`}>
                <span className="flex gap-0.5 text-primary" aria-hidden="true">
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
                  {formatNumber(product.rating.average)} من{" "}
                  {formatNumber(product.rating.count)} تقييم
                </span>
              </div>
            )}
          </div>

          <div>
            {product.price_breakdown ? (
              <p className="flex flex-wrap items-baseline gap-x-2.5">
                <span className="text-3xl leading-[1.15] font-black text-textprimary sm:text-4xl">
                  {formatNumber(product.price_breakdown.total)}
                </span>
                <span className="text-[15px] font-medium text-secondary">
                  ج.م
                </span>
                <span className="text-xs text-secondary">شامل المصنعية</span>
              </p>
            ) : (
              <p className="text-sm font-bold text-secondary">
                السعر غير متاح حالياً
              </p>
            )}
            {/* Karat and weight are in the price breakdown; chips only for what it doesn't show. */}
            {(!product.price_breakdown ||
              product.availability !== "available" ||
              product.lead_time_days !== null) && (
              <div className="mt-3 flex flex-wrap gap-2 text-xs text-secondary">
                {!product.price_breakdown && (
                  <>
                    <span className="rounded-full bg-bg px-3 py-1">
                      عيار {formatNumber(product.karat)}
                    </span>
                    <span className="rounded-full bg-bg px-3 py-1">
                      {formatNumber(product.gross_grams)} جرام
                    </span>
                  </>
                )}
                {product.availability !== "available" && (
                  <span className="rounded-full bg-bg px-3 py-1">
                    {availabilityLabels[product.availability]}
                  </span>
                )}
                {product.lead_time_days !== null && (
                  <span className="rounded-full bg-bg px-3 py-1">
                    مدة التجهيز {formatNumber(product.lead_time_days)} يوم
                  </span>
                )}
              </div>
            )}
          </div>

          <PriceBreakdown
            product={product}
            priceLockMinutes={priceLockMinutes}
          />

          {hasSizeOptions && (
            <fieldset disabled={mutationPending}>
              <legend className="mb-2.5 text-[13.5px] font-bold text-textprimary">
                المقاس
              </legend>
              <div
                className="flex flex-wrap gap-2.25"
                role="radiogroup"
                aria-label="المقاس">
                {product.size_options?.map((size) => {
                  const selected = selectedSize === size;

                  return (
                    <button
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      key={size}
                      onClick={() => setSelectedSize(size)}
                      className={`h-11.5 min-w-13 rounded-[13px] border px-3 text-[13.5px] font-bold transition disabled:cursor-not-allowed disabled:opacity-50 ${
                        selected
                          ? "border-textprimary bg-textprimary text-white"
                          : "border-border bg-white text-textprimary hover:border-primary"
                      }`}>
                      {Number.isNaN(Number(size))
                        ? size
                        : formatNumber(Number(size))}
                    </button>
                  );
                })}
              </div>
              {sizeIsRequired && (
                <p className="mt-2 text-[11px] text-secondary">
                  اختاري المقاس عشان تقدري تضيفي للسلة
                </p>
              )}
            </fieldset>
          )}

          <div
            className={`items-stretch gap-3 ${canSelectQuantity ? "flex" : "hidden sm:flex"}`}>
            <button
              type="button"
              disabled={addToCartDisabled}
              onClick={() => void handleAddToCart()}
              className="hidden h-14.5 flex-1 items-center justify-center gap-2.5 rounded-2xl bg-primary px-6 text-base font-bold text-white transition hover:bg-theme disabled:cursor-not-allowed disabled:bg-secondary sm:flex">
              <Image
                alt=""
                aria-hidden="true"
                src="/icons/shopping-cart.svg"
                width={20}
                height={20}
              />
              {mutationPending ? "جارٍ الإضافة..." : "أضف للسلة"}
            </button>
            <div
              className="flex shrink-0 items-center self-center rounded-2xl bg-bg p-1.5"
              role="group"
              aria-label="الكمية">
              <button
                type="button"
                aria-label="زيادة الكمية"
                disabled={
                  !canSelectQuantity ||
                  quantity >= product.max_qty ||
                  mutationPending
                }
                onClick={() =>
                  setQuantity((current) =>
                    Math.min(product.max_qty, current + 1),
                  )
                }
                className="flex size-8.5 items-center justify-center rounded-[11px] bg-white text-textprimary disabled:cursor-not-allowed disabled:opacity-40">
                <Plus aria-hidden="true" size={15} />
              </button>
              <span
                className="w-10 text-center text-[14.5px] font-bold"
                aria-live="polite">
                {formatNumber(quantity)}
              </span>
              <button
                type="button"
                aria-label="تقليل الكمية"
                disabled={
                  !canSelectQuantity || quantity <= 1 || mutationPending
                }
                onClick={() =>
                  setQuantity((current) => Math.max(1, current - 1))
                }
                className="flex size-8.5 items-center justify-center rounded-[11px] bg-white text-textprimary disabled:cursor-not-allowed disabled:opacity-40">
                <Minus aria-hidden="true" size={15} />
              </button>
            </div>
            {wishlistEnabled && product.slug && (
              <WishlistButton
                slug={product.slug}
                name={product.name}
                initialSaved={product.is_wishlisted}
                iconSize={20}
                className="size-14.5 shrink-0 rounded-2xl bg-bg transition hover:bg-primary/15 max-sm:hidden"
              />
            )}
          </div>
          {!canSelectQuantity && (
            <p className="text-[11px] text-secondary sm:-mt-3">
              القطعة دي متاحة بكمية واحدة بس
            </p>
          )}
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
            <ul className="grid auto-cols-fr grid-flow-col divide-x divide-x-reverse divide-border rounded-2xl bg-bg py-3.5">
              {trustItems.map((item) => {
                const Icon = trustIcons[item.icon];

                return (
                  <li
                    key={`${item.icon}-${item.title}`}
                    title={item.subtitle ?? undefined}
                    className="flex min-w-0 flex-col items-center justify-center gap-1.5 px-2 text-center text-[11.5px] font-bold text-textprimary sm:flex-row sm:gap-2">
                    <Icon
                      aria-hidden="true"
                      size={17}
                      strokeWidth={1.7}
                      className="shrink-0 text-theme"
                    />
                    <span className="min-w-0">{item.title}</span>
                  </li>
                );
              })}
            </ul>
          )}

          <div className="divide-y divide-border rounded-[20px] border border-border px-4 py-1 sm:px-4.5">
            <details className="group py-4 open:pb-3.5" open>
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[13.5px] font-bold text-textprimary [&::-webkit-details-marker]:hidden">
                تفاصيل القطعة
                <ChevronDown
                  aria-hidden="true"
                  size={16}
                  className="shrink-0 text-textprimary transition group-open:rotate-180"
                />
              </summary>
              <div className="pt-2.5">
                {product.description && (
                  <p className="text-[12.5px] leading-[1.75] text-secondary">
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
                {!product.description && product.attributes.length === 0 && (
                  <p className="text-[12.5px] leading-[1.75] text-secondary">
                    عيار {formatNumber(product.karat)} ·{" "}
                    {formatNumber(product.gross_grams)} جرام
                  </p>
                )}
              </div>
            </details>

            {informationSections.map((section) => {
              if (!section.page) return null;

              return (
                <details className="group py-4" key={section.key}>
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[13.5px] font-bold text-textprimary [&::-webkit-details-marker]:hidden">
                    {section.title}
                    <ChevronDown
                      aria-hidden="true"
                      size={16}
                      className="shrink-0 text-textprimary transition group-open:rotate-180"
                    />
                  </summary>
                  <div
                    className="space-y-3 pt-2.5 text-[12.5px] leading-[1.75] text-secondary [&_h2]:font-bold [&_h2]:text-textprimary [&_h3]:font-bold [&_h3]:text-textprimary [&_ul]:list-disc [&_ul]:ps-5 [&_ol]:list-decimal [&_ol]:ps-5 [&_a]:text-theme [&_a]:underline"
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
        <section className="mt-12 px-5 sm:mt-16 sm:px-0">
          <div className="mb-5 flex items-center justify-between gap-4">
            <h2 className="text-2xl font-black text-textprimary sm:text-[28px]">
              قطع مشابهة
            </h2>
            {product.category && (
              <Link
                href={`/products?category[]=${encodeURIComponent(product.category.slug)}`}
                className="text-sm font-bold text-theme transition hover:text-primary">
                عرض الكل
              </Link>
            )}
          </div>
          <div className="-mx-5 flex snap-x gap-3 overflow-x-auto px-5 pb-1 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-5 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-4">
            {product.similar.map((similarProduct) => (
              <div
                key={similarProduct.id}
                className="w-[52%] shrink-0 snap-start sm:w-auto">
                <StorefrontProductCard
                  product={mapSimilarProduct(similarProduct)}
                  showActions
                  wishlistEnabled={wishlistEnabled}
                  productHref={
                    similarProduct.slug
                      ? `/products/${encodeURIComponent(similarProduct.slug)}`
                      : null
                  }
                />
              </div>
            ))}
          </div>
        </section>
      )}
      <div className="fixed inset-x-0 bottom-0 z-30 flex items-center gap-4 border-t border-border bg-white px-5 py-3.5 shadow-[0_-8px_24px_rgba(42,33,26,0.08)] sm:hidden">
        <div className="shrink-0">
          <p className="text-xl leading-[1.2] font-black text-textprimary">
            {product.price_breakdown
              ? formatNumber(product.price_breakdown.total)
              : "—"}
            <span className="ms-1 text-[11px] font-medium text-secondary">
              ج.م
            </span>
          </p>
          <p className="text-[11px] text-secondary">
            {selectedSize
              ? `مقاس ${Number.isNaN(Number(selectedSize)) ? selectedSize : formatNumber(Number(selectedSize))}`
              : `عيار ${formatNumber(product.karat)}`}
          </p>
        </div>
        <button
          type="button"
          disabled={addToCartDisabled}
          onClick={() => void handleAddToCart()}
          className="flex h-14 min-w-0 flex-1 items-center justify-center gap-2.5 rounded-2xl bg-primary px-3 text-base font-bold text-white transition hover:bg-theme disabled:cursor-not-allowed disabled:bg-secondary">
          <Image
            alt=""
            aria-hidden="true"
            src="/icons/shopping-cart.svg"
            width={20}
            height={20}
          />
          {mutationPending ? "جارٍ الإضافة..." : "أضف للسلة"}
        </button>
      </div>
    </main>
  );
}
