import SectionHeading from "./SectionHeading";
import KaratsCard from "./KaratsCard";

export default function KaratShopping() {
  return (
    <div className="px-20">
      <SectionHeading
        title="تسوّق بالعيار"
        dsec="كل عيار وليه استخدامه — اختار اللي يناسبك وشوف القطع المتاحة"
      />
      <div className="grid gap-5 largeGrid w-full">
        {karats.map((karat, index: number) => (
          <div className="w-full" key={index}>
            <KaratsCard
              karat={karat.karat}
              count={karat.count}
              desc={karat.desc}
              price={karat.price}
              indemand={karat.indemand}
              link={karat.link}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

const karats = [
  {
    karat: "١٨",
    count: "١٩٤ قطعة",
    price: "٦٬٦٣٧",
    desc: "تصميمات دقيقة وألماظ",
    link: "",
  },
  {
    karat: "٢١",
    count: "١٩٤ قطعة",
    price: "٦٬٦٣٧",
    desc: "الأكثر طلباً في مصر",
    indemand: true,
    link: "",
  },
  {
    karat: "٢٤",
    count: "١٩٤ قطعة",
    price: "٦٬٦٣٧",
    desc: "سبائك وجنيهات — للاستثمار",
    link: "",
  },
];
