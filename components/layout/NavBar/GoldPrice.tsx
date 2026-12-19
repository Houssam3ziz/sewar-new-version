import { covertToArabicNumber } from "@/utils/formatters";
import GoldTagRefresh from "./GoldTagRefresh";
import { getGoldPrice, type GoldPrices } from "@/services/goldPrice";

// 1. Data-fetching helper handles network & HTTP errors safely
async function getGoldPrices(): Promise<GoldPrices | null> {
  try {
    return await getGoldPrice();
  } catch (error) {
    console.error("Failed to fetch gold prices for navbar:", error);
    return null;
  }
}

// 2. Server Component focuses purely on rendering valid JSX
export default async function GoldPrice() {
  const goldPrices = await getGoldPrices();

  // Graceful fallback UI when API fails (or return null to hide completely)
  if (!goldPrices) {
    return (
      <div className="flex justify-between items-center px-23 py-4 text-sm text-secondary">
        <p>تعذر تحميل أسعار الذهب حالياً</p>
        <GoldTagRefresh />
      </div>
    );
  }

  const goldList = goldPrices.karats;

  return (
    <div className="flex justify-between items-center px-23 py-4">
      <div className="flex gap-10">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-success" />
          <h3 className="text-theme font-bold text-[12.5px]">
            أسعار الذهب اليوم
          </h3>
        </div>
        <div className="flex gap-6">
          {goldList.map((gold, index) => (
            <div className="flex gap-2 items-center" key={index}>
              <p className="text-sm font-medium text-secondary">{gold.label}</p>
              <p className="text font-bold">
                {gold.price_per_gram === null
                  ? "—"
                  : covertToArabicNumber(gold.price_per_gram)}
              </p>
            </div>
          ))}
        </div>
      </div>
      <GoldTagRefresh initialTime={goldPrices.updated_at} />
    </div>
  );
}
