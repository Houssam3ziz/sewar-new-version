import { covertToArabicNumber } from "@/utils/formatters";
import { getGoldPrice, type GoldPriceItem } from "@/services/goldPrice";

export default async function PriceCards() {
  let goldList: GoldPriceItem[] = [];

  try {
    const goldPrices = await getGoldPrice();
    goldList = goldPrices.karats;
  } catch (error) {
    console.error("Failed to fetch gold prices:", error);
  }

  if (goldList.length === 0) {
    return (
      <div className="text-white/70 text-sm">
        تعذر تحميل أسعار الذهب حالياً.
      </div>
    );
  }

  return (
    <div className="flex gap-8">
      {goldList.map((gold, index) => (
        <div
          className="border w-56.5 px-5 py-4 border-primary/35 rounded-xl backdrop-blur-[2px] shadow-[0_4px_20px_rgba(18,15,13,0.28)] flex flex-col"
          key={index}>
          <h5 className="text-light-primary text-[15px] font-bold">
            {gold.label}
          </h5>
          <p className="text-3xl font-bold text-white">
            {gold.price_per_gram === null
              ? "—"
              : covertToArabicNumber(gold.price_per_gram)}{" "}
            <span className="text-white/62 text-[12px] font-medium">ج.م</span>
          </p>
        </div>
      ))}
    </div>
  );
}
