import { covertToArabicNumber } from "@/utils/formatters";

export default async function PriceCards() {
  const data = await fetch("https://sewaradmin.cloud/api/gold-prices/live/", {
    next: { tags: ["gold"] },
  });
  if (!data.ok) throw new Error();
  const goldPrices = await data.json();

  return (
    <div className="flex gap-8">
      {goldPrices.data.gold.map(
        (
          gold: { name: string; price_egp: number; karat: number },
          index: number,
        ) => (
          <div
            className="border w-56.5 px-5 py-4 border-primary/35 rounded-xl backdrop-blur-[2px] shadow-[0_4px_20px_rgba(18,15,13,0.28)] flex flex-col"
            key={index}>
            <h5 className="text-light-primary text-[15px] font-bold">
              {gold.name}
            </h5>
            <p className="text-3xl font-bold text-white">
              {covertToArabicNumber(gold.price_egp)}{" "}
              <span className="text-white/62 text-[12px] font-medium">ج.م</span>
            </p>
          </div>
        ),
      )}
    </div>
  );
}
