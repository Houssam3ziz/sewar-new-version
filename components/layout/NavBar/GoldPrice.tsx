import { covertToArabicNumber } from "@/utils/formatters";
import { getLiveGoldPrices } from "@/services/server/goldPrices";
import GoldTagRefresh from "./GoldTagRefresh";

export default async function GoldPrice() {
  const goldPrices = await getLiveGoldPrices();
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
          {goldPrices ? (
            goldPrices.map((gold) => (
              <div
                className="flex gap-2 items-center"
                key={`${gold.karat}-${gold.name}`}
              >
                <p className="text-sm font-medium text-secondary">
                  {gold.name}
                </p>
                <p className="text font-bold">
                  {covertToArabicNumber(gold.price_egp)}
                </p>
              </div>
            ))
          ) : (
            <p className="text-sm font-medium text-secondary">
              الأسعار غير متاحة حالياً
            </p>
          )}
        </div>
      </div>
      <GoldTagRefresh initialTime={new Date().toISOString()} />
    </div>
  );
}
