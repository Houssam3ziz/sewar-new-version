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
    <div className="grid w-full grid-cols-3 gap-2 sm:flex sm:w-auto sm:gap-8">
      {goldList.map((gold, index) => (
        <div
          className="flex min-w-0 flex-col rounded-xl border border-primary/35 px-2 py-2 backdrop-blur-[2px] shadow-[0_4px_20px_rgba(18,15,13,0.28)] sm:w-56.5 sm:px-5 sm:py-4"
          key={index}>
          <h5 className="text-[10px] font-bold text-light-primary sm:text-[15px]">
            {gold.label}
          </h5>
          <p className="text-base font-bold text-white sm:text-3xl">
            {gold.price_per_gram === null
              ? "—"
              : covertToArabicNumber(gold.price_per_gram)}{" "}
            <span className="text-[9px] font-medium text-white/62 sm:text-[12px]">
              ج.م
            </span>
          </p>
        </div>
      ))}
    </div>
  );
}
