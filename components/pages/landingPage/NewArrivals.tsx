import SectionHeading from "./SectionHeading";
import StorefrontProductCard from "./StorefrontProductCard";
import type { StorefrontProduct } from "@/interfaces/services/storefront";
import { getNewestStorefrontProducts } from "@/services/storefront";

export default async function NewArrivals() {
  let products: StorefrontProduct[] = [];

  try {
    products = await getNewestStorefrontProducts();
  } catch (error) {
    console.error("Failed to fetch newest products:", error);
  }

  return (
    <div className="px-20">
      <SectionHeading
        title="وصل حديثاً"
        dsec="أحدث ما نزل المعرض خلال الأسبوع"
        btn={{ btntxt: "شوف الكل", link: "/products" }}
      />
      {products.length === 0 ? (
        <div className="py-8 text-center text-sm text-secondary">
          لا توجد منتجات حديثة لعرضها حالياً.
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-6 lg:grid-cols-4">
          {products.map((product) => (
            <StorefrontProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
