import SectionHeading from "./SectionHeading";
import KaratsCard from "./KaratsCard";
import {
  getCatalogFacetsSummary,
  getStorefrontKaratCards,
} from "@/services/storefront";
import { getGoldPrice } from "@/services/goldPrice";
import type {
  StorefrontKarat,
  StorefrontKaratCard,
} from "@/interfaces/services/storefront";

// Desktop RTL: first card sits on the right (design: ١٨ · ٢١ · ٢٤).
// Mobile design stacks them ٢٤ · ٢١ · ١٨ top to bottom (flex-col-reverse).
const displayOrder: StorefrontKarat[] = [18, 21, 24];

/** What each karat is for (design copy) — used when GET /home has no `karats` section. */
const karatTaglines: Record<StorefrontKarat, string> = {
  24: "سبائك وجنيهات — للاستثمار",
  21: "العيار الأشهر للبس اليومي",
  18: "تصميمات دقيقة وألماظ",
};

const DEFAULT_TITLE = "تسوّق بالعيار";

/**
 * Cards from the GET /home `karats` section when the store has one; otherwise built
 * from GET /gold-prices (price per gram) + GET /products facets (piece counts).
 * Hidden when gold prices fail; a karat with no pieces is left out.
 */
async function loadKaratCards(): Promise<{
  title: string;
  karats: StorefrontKaratCard[];
} | null> {
  try {
    const section = await getStorefrontKaratCards();
    if (section && section.karats.length > 0) {
      return { title: section.title?.trim() || DEFAULT_TITLE, karats: section.karats };
    }
  } catch (error) {
    console.error("Failed to fetch the home karats section:", error);
  }

  try {
    const [goldPrices, facets] = await Promise.all([
      getGoldPrice(),
      getCatalogFacetsSummary(),
    ]);
    const cards = displayOrder.flatMap((karat): StorefrontKaratCard[] => {
      const count = facets.karatCounts[karat] ?? 0;
      if (count <= 0) return [];
      const price =
        goldPrices.karats.find((item) => item.karat === karat)?.price_per_gram ?? null;
      return [{ karat, product_count: count, price_per_gram: price, tagline: karatTaglines[karat] }];
    });
    if (cards.length === 0 || cards.every((card) => card.price_per_gram === null)) {
      return null;
    }

    // No highlight here: stock counts say nothing about demand («الأكثر طلباً» comes only from GET /home).
    return { title: DEFAULT_TITLE, karats: cards };
  } catch (error) {
    console.error("Failed to build karat cards:", error);
    return null;
  }
}

export default async function KaratShopping() {
  const section = await loadKaratCards();
  if (!section) return null;

  const columns = ["", "md:grid-cols-1", "md:grid-cols-2", "md:grid-cols-3"][
    section.karats.length
  ];

  return (
    <section className="px-4 sm:px-8 lg:px-20">
      <SectionHeading
        title={section.title}
        dsec="كل عيار وليه استخدامه — اختار اللي يناسبك وشوف القطع المتاحة"
      />
      <div className={`flex w-full flex-col-reverse gap-3 sm:gap-5 md:grid ${columns}`}>
        {[...section.karats]
          .sort(
            (first, second) =>
              displayOrder.indexOf(first.karat) - displayOrder.indexOf(second.karat),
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
    </section>
  );
}
