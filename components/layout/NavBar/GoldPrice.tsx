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
      <div className="flex min-w-0 items-center justify-between gap-3 px-4 py-2 text-xs text-secondary sm:px-8 sm:py-3 lg:px-20 lg:text-sm">
        <p className="min-w-0 truncate">تعذر تحميل أسعار الذهب حالياً</p>
        <GoldTagRefresh />
      </div>
    );
  }

  const goldList = goldPrices.karats;

  return (
    <div className="flex min-w-0 items-center justify-between gap-3 bg-bg px-4 py-2.5 sm:bg-white sm:px-8 sm:py-4 lg:px-20">
      <div className="flex min-w-0 flex-1 items-center gap-3 overflow-hidden sm:gap-6 lg:gap-10">
        <div className="flex shrink-0 items-center gap-2">
          <div className="size-2 rounded-full bg-success" />
          <h3 className="whitespace-nowrap text-[11px] font-bold text-theme sm:text-[12.5px]">
            <span className="sm:hidden">اليوم</span>
            <span className="hidden sm:inline">أسعار الذهب اليوم</span>
          </h3>
        </div>
        <div className="flex min-w-0 items-center gap-4 whitespace-nowrap sm:gap-7">
          {goldList.map((gold, index) => (
            <div className="flex gap-2 items-center" key={index}>
              <p className="text-[10px] font-medium text-secondary sm:text-sm">
                {gold.label}
              </p>
              <p className="text-xs font-bold sm:text-sm">
                {gold.price_per_gram === null
                  ? "—"
                  : covertToArabicNumber(gold.price_per_gram)}
              </p>
            </div>
          ))}
        </div>
      </div>
      <div className="hidden shrink-0 sm:block">
        <GoldTagRefresh initialTime={goldPrices.updated_at} />
      </div>
    </div>
  );
}
