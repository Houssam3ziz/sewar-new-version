import { covertToArabicNumber } from "@/utils/formatters";
import { getLiveGoldPrices } from "@/services/server/goldPrices";

export default async function PriceCards() {
  const goldPrices = await getLiveGoldPrices();

  // Hide the cards rather than break the hero when prices are unavailable.
  if (!goldPrices?.length) return null;

  return (
    <div className="flex gap-8">
      {goldPrices.map((gold) => (
        <div
          className="border w-56.5 px-5 py-4 border-primary/35 rounded-xl backdrop-blur-[2px] shadow-[0_4px_20px_rgba(18,15,13,0.28)] flex flex-col"
          key={`${gold.karat}-${gold.name}`}
        >
          <h5 className="text-light-primary text-[15px] font-bold">
            {gold.name}
          </h5>
          <p className="text-3xl font-bold text-white">
            {covertToArabicNumber(gold.price_egp)}{" "}
            <span className="text-white/62 text-[12px] font-medium">ج.م</span>
          </p>
        </div>
      ))}
    </div>
  );
}
