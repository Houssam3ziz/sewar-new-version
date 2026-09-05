import CardComp from "@/components/card";
import { ICard } from "@/interfaces/cardInterface";

export default function Home() {
  return (
    <div className="flex flex-col flex-1 items-center justify-center ">
      <CardComp {...cardConst} />
    </div>
  );
}

const cardConst: ICard = {
  image: "/sample.svg",
  title: "خاتم سوليتير كلاسيك",
  topSeller: true,
  desc: {
    karat: "١٨",
    weight: "٣٫٢٠",
  },
  price: "١٨٬٩٨٨",
};
