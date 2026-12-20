import SectionHeading from "./SectionHeading";
import KaratsCard from "./KaratsCard";
import type { StorefrontKaratCard } from "@/interfaces/services/storefront";
import { getStorefrontKaratCards } from "@/services/storefront";

const displayOrder = [24, 21, 18];

export default async function KaratShopping() {
  let karats: StorefrontKaratCard[] = [];

  try {
    karats = await getStorefrontKaratCards();
  } catch (error) {
    console.error("Failed to fetch karat cards:", error);
  }

  return (
    <div className="px-5 sm:px-8 lg:px-20">
      <SectionHeading
        title="تسوّق بالعيار"
        dsec="كل عيار وليه استخدامه — اختار اللي يناسبك وشوف القطع المتاحة"
      />
      {karats.length === 0 ? (
        <div className="py-8 text-center text-sm text-secondary">
          بيانات العيارات غير متاحة حالياً.
        </div>
      ) : (
        <div className="grid w-full grid-cols-1 gap-3 sm:gap-5 md:grid-cols-3">
          {[...karats]
            .sort(
              (first, second) =>
                displayOrder.indexOf(first.karat) -
                displayOrder.indexOf(second.karat),
            )
            .map((karat) => (
              <KaratsCard
                key={karat.karat}
                karat={karat.karat}
                count={karat.product_count}
                desc={karat.tagline ?? ""}
                price={karat.price_per_gram}
                indemand={karat.tagline?.includes("الأكثر طلباً") ?? false}
                link="/products"
              />
            ))}
        </div>
      )}
    </div>
  );
}
