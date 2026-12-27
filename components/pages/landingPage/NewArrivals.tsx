import { Suspense } from "react";
import SectionHeading from "./SectionHeading";
import StorefrontProductCard from "./StorefrontProductCard";
import type { StorefrontProduct } from "@/interfaces/services/storefront";
import { getNewestStorefrontProducts } from "@/services/storefront";
import { Skeleton } from "@/components/ui/skeleton";

function NewArrivalsSkeleton() {
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-6 xl:grid-cols-4">
      {Array.from({ length: 4 }, (_, index) => (
        <Skeleton
          key={index}
          className="aspect-[302/452] w-full rounded-2xl"
        />
      ))}
    </div>
  );
}

async function NewArrivalsProducts({
  wishlistEnabled,
}: {
  wishlistEnabled: boolean;
}) {
  let products: StorefrontProduct[];
  try {
    products = await getNewestStorefrontProducts();
  } catch (error) {
    console.error("Failed to fetch newest products:", error);
    return (
      <p className="py-8 text-center text-sm text-red-500" role="alert">
        تعذر تحميل المنتجات الحديثة حالياً.
      </p>
    );
  }

  if (products.length === 0) {
    return (
      <p className="py-8 text-center text-sm text-secondary" role="status">
        لا توجد منتجات حديثة لعرضها حالياً.
      </p>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-6 xl:grid-cols-4">
      {products.slice(0, 4).map((product) => (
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
  );
}

export default function NewArrivals({
  wishlistEnabled,
}: {
  wishlistEnabled: boolean;
}) {
  return (
    <section className="px-4 sm:px-8 lg:px-20">
      <SectionHeading
        title="وصل حديثاً"
        dsec="أحدث ما نزل المعرض خلال الأسبوع"
        btn={{ btntxt: "شوف الكل", link: "/products?sort=newest" }}
      />
      <Suspense fallback={<NewArrivalsSkeleton />}>
        <NewArrivalsProducts wishlistEnabled={wishlistEnabled} />
      </Suspense>
    </section>
  );
}
