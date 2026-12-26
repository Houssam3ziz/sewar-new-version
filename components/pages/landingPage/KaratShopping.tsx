import SectionHeading from "./SectionHeading";
import KaratsCard from "./KaratsCard";
import { getStorefrontKaratCards } from "@/services/storefront";

// RTL: first card sits on the right (design: ١٨ · ٢١ · ٢٤).
const displayOrder = [18, 21, 24];

export default async function KaratShopping() {
  let section: Awaited<ReturnType<typeof getStorefrontKaratCards>> = null;

  try {
    section = await getStorefrontKaratCards();
  } catch (error) {
    console.error("Failed to fetch karat cards:", error);
  }

  if (!section) return null;

  return (
    <div className="px-5 sm:px-8 lg:px-20">
      <SectionHeading
        title={section.title ?? ""}
        dsec="كل عيار وليه استخدامه — اختار اللي يناسبك وشوف القطع المتاحة"
      />
      {section.karats.length === 0 ? (
        <div className="py-8 text-center text-sm text-secondary">
          بيانات العيارات غير متاحة حالياً.
        </div>
      ) : (
        <div className="grid w-full grid-cols-1 gap-3 sm:gap-5 md:grid-cols-3">
          {[...section.karats]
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
                tagline={karat.tagline ?? ""}
                highlight={karat.highlight ?? null}
                price={karat.price_per_gram}
                link={`/products?karat[]=${karat.karat}`}
              />
            ))}
        </div>
      )}
    </div>
  );
}
