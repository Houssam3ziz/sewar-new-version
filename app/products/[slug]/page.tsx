import { notFound } from "next/navigation";
import { StorefrontApiError } from "@/config/storefrontApiClient";
import ProductDetailView from "@/components/pages/productDetail/ProductDetailView";
import { getStorefrontPage, getStorefrontProductDetail } from "@/services/storefront";
import { getStoreOrNull } from "@/services/store";
import { getTrustStripItems } from "@/constants/TrustBar";

export default async function ProductDetailPage({
  params,
}: PageProps<"/products/[slug]">) {
  const { slug } = await params;
  const [product, store] = await Promise.all([
    getStorefrontProductDetail(slug).catch((error: unknown) => {
      if (error instanceof StorefrontApiError && error.status === 404) {
        notFound();
      }

      throw error;
    }),
    getStoreOrNull(),
  ]);
  const informationSections = await Promise.all(
    product.info_sections.map(async (section) => ({
      ...section,
      page: await getStorefrontPage(section.page_slug),
    })),
  );

  return (
    <ProductDetailView
      product={product}
      trustItems={getTrustStripItems(store)}
      wishlistEnabled={store?.features?.wishlist ?? false}
      priceLockMinutes={store?.price_lock_minutes ?? null}
      informationSections={informationSections}
    />
  );
}
