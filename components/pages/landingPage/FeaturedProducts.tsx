import { Suspense } from "react";
import SectionHeading from "./SectionHeading";
import StorefrontProductCard from "./StorefrontProductCard";
import type { FeaturedProductsSection } from "@/interfaces/services/webApi";
import {
  getFeaturedProductsSections,
  getHomeSectionsOnce,
} from "@/services/storefront";
import { Skeleton } from "@/components/ui/skeleton";

function FeaturedProductsSkeleton() {
  return (
    <section className="px-4 sm:px-8 lg:px-20">
      <div className="pb-5 pt-12 sm:pb-7 sm:pt-18">
        <Skeleton className="h-8 w-48 rounded-lg sm:h-10" />
      </div>
      <div className="grid grid-cols-2 gap-3 sm:gap-6 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <Skeleton
            key={index}
            className="aspect-[302/452] w-full rounded-2xl"
          />
        ))}
      </div>
    </section>
  );
}

function FeaturedProductsRail({
  section,
  wishlistEnabled,
}: {
  section: FeaturedProductsSection;
  wishlistEnabled: boolean;
}) {
  return (
    <section className="px-4 sm:px-8 lg:px-20">
      <SectionHeading
        title={section.title?.trim() || "منتجات مختارة"}
        dsec={section.config.subtitle ?? ""}
      />
      <div className="grid grid-cols-2 gap-3 sm:gap-6 xl:grid-cols-4">
        {section.config.products.map((product) => (
          <StorefrontProductCard
            key={product.id}
            product={product}
            productHref={
              product.slug ? `/products/${encodeURIComponent(product.slug)}` : null
            }
            showActions
            wishlistEnabled={wishlistEnabled}
            priceNote="بسعر الذهب اليوم"
          />
        ))}
      </div>
    </section>
  );
}

async function FeaturedProductsSections({
  wishlistEnabled,
}: {
  wishlistEnabled: boolean;
}) {
  let sections: FeaturedProductsSection[];
  try {
    sections = getFeaturedProductsSections(await getHomeSectionsOnce());
  } catch (error) {
    // Optional rail: hide it instead of showing an error on the home page.
    console.error("Failed to fetch featured products:", error);
    return null;
  }

  return sections.map((section) => (
    <FeaturedProductsRail
      key={section.id}
      section={section}
      wishlistEnabled={wishlistEnabled}
    />
  ));
}

export default function FeaturedProducts({
  wishlistEnabled,
}: {
  wishlistEnabled: boolean;
}) {
  return (
    <Suspense fallback={<FeaturedProductsSkeleton />}>
      <FeaturedProductsSections wishlistEnabled={wishlistEnabled} />
    </Suspense>
  );
}
