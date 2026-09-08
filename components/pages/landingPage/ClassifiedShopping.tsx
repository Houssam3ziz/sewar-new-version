import CardComp from "@/components/card";
import SectionHeading from "./SectionHeading";

export default function ClassifiedShopping() {
  return (
    <div className="px-20">
      <SectionHeading
        title="تسوق حسب التصنيف"
        dsec="كل قطعة موزونة ومدموغة — اختار النوع اللي يناسبك"
        btn={{ link: "/", btntxt: "كل التصنيفات" }}
      />
      <div className="grid gap-5 smallGrid">
        {classifications.map((classi, index: number) => (
          <div className="w-full" key={index}>
            <CardComp
              title={classi.title}
              count={classi.count}
              image={classi.image}
              link={classi.link}
              classification
            />
          </div>
        ))}
      </div>
    </div>
  );
}

const classifications = [
  {
    title: "خواتم",
    count: "١٢٤ قطعة",
    image: "/placeholders/rings.svg",
    link: "",
  },
  {
    title: "غوايش",
    count: "١٢٤ قطعة",
    image: "/placeholders/bangles.svg",
    link: "",
  },
  {
    title: "أساور",
    count: "١٢٤ قطعة",
    image: "/placeholders/bracelets.svg",
    link: "",
  },
  {
    title: "سلاسل",
    count: "١٢٤ قطعة",
    image: "/placeholders/earrings.svg",
    link: "",
  },
  {
    title: "حلق",
    count: "١٢٤ قطعة",
    image: "/placeholders/chain.svg",
    link: "",
  },
  {
    title: "أطقم",
    count: "١٢٤ قطعة",
    image: "/placeholders/collection.svg",
    link: "",
  },
];
