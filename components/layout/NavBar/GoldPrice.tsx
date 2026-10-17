import { covertToArabicNumber } from "@/utils/formatters";
import GoldTagRefresh from "./GoldTagRefresh";

export default async function GoldPrice() {
  const data = await fetch("https://sewaradmin.cloud/api/gold-prices/live/", {
    next: { tags: ["gold"] },
  });
  if (!data.ok) throw new Error();
  const goldPrices = await data.json();
  return (
    <div className="flex justify-between items-center px-23 py-4">
      <div className="flex gap-10">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-[#3F8F5F]" />
          <h3 className="text-theme font-bold text-[12.5px]">
            أسعار الذهب اليوم
          </h3>
        </div>
        <div className="flex gap-6">
          {goldPrices.data.gold.map(
            (
              gold: { name: string; price_egp: number; karat: number },
              index: number,
            ) => (
              <div className="flex gap-2 items-center" key={index}>
                <p className="text-sm font-medium text-secondary">
                  {gold.name}
                </p>
                <p className="text font-bold">
                  {covertToArabicNumber(gold.price_egp)}
                </p>
              </div>
            ),
          )}
        </div>
      </div>
      <GoldTagRefresh />
    </div>
  );
}
