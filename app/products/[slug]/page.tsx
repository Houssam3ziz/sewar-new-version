import Image from "next/image";
import { notFound } from "next/navigation";
import { StorefrontApiError } from "@/config/storefrontApiClient";
import { getStorefrontProductDetail } from "@/services/storefront";
import { covertToArabicNumber } from "@/utils/formatters";

const availabilityLabels = {
  available: "متاح",
  made_to_order: "يُصنع حسب الطلب",
  backorder: "متاح بالطلب",
  reserved: "محجوز",
  sold_out: "نفد من المخزون",
};

export default async function ProductDetailPage({
  params,
}: PageProps<"/products/[slug]">) {
  const { slug } = await params;
  let product;

  try {
    product = await getStorefrontProductDetail(slug);
  } catch (error) {
    if (error instanceof StorefrontApiError && error.status === 404) {
      notFound();
    }

    throw error;
  }

  const primaryImage =
    product.gallery.find((image) => image.is_primary) ?? product.gallery[0];

  return (
    <main className="mx-auto grid w-full max-w-7xl grid-cols-1 gap-8 px-4 py-10 sm:px-8 lg:grid-cols-2 lg:px-20">
      <div className="relative aspect-square overflow-hidden rounded-2xl bg-bg">
        {primaryImage ? (
          <Image
            src={primaryImage.url}
            alt={primaryImage.alt}
            fill
            unoptimized
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-contain"
            priority
          />
        ) : (
          <div
            className="absolute inset-0 flex items-center justify-center text-sm text-secondary"
            role="img"
            aria-label={`صورة ${product.name} غير متاحة`}>
            صورة المنتج غير متاحة
          </div>
        )}
      </div>

      <div className="flex flex-col gap-5">
        {product.category && (
          <p className="text-sm text-secondary">{product.category.name}</p>
        )}
        <h1 className="text-3xl font-black text-textprimary">{product.name}</h1>
        {product.description && (
          <p className="text-sm leading-7 text-secondary">
            {product.description}
          </p>
        )}

        <div className="flex flex-wrap gap-2">
          <span className="rounded-full bg-bg px-3 py-2 text-sm text-secondary">
            عيار {covertToArabicNumber(product.karat)}
          </span>
          <span className="rounded-full bg-bg px-3 py-2 text-sm text-secondary">
            {covertToArabicNumber(product.gross_grams)} جم
          </span>
          <span className="rounded-full bg-bg px-3 py-2 text-sm text-secondary">
            {availabilityLabels[product.availability]}
          </span>
        </div>

        {product.price_breakdown ? (
          <p className="text-2xl font-black text-textprimary">
            {covertToArabicNumber(product.price_breakdown.total)}{" "}
            <span className="text-sm font-medium">ج.م</span>
          </p>
        ) : (
          <p className="text-sm font-bold text-secondary">
            السعر غير متاح حالياً
          </p>
        )}

        {product.badges.includes("making_discount") &&
          product.price_breakdown &&
          product.price_breakdown.making.discount_pct > 0 && (
            <p className="text-sm font-bold text-theme">
              خصم{" "}
              {covertToArabicNumber(
                product.price_breakdown.making.discount_pct,
              )}
              ٪ على المصنعية
            </p>
          )}

        {product.attributes.length > 0 && (
          <dl className="grid grid-cols-1 gap-3 border-t border-border pt-5">
            {product.attributes.map((attribute) => (
              <div
                className="flex justify-between gap-4 text-sm"
                key={attribute.key}>
                <dt className="text-secondary">{attribute.label}</dt>
                <dd className="font-bold text-textprimary">
                  {attribute.value}
                </dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    </main>
  );
}
