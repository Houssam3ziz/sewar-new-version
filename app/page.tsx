import CardComp from "@/components/card";
import { ICard } from "@/interfaces/cardInterface";

export default function Home() {
  return (
    <div className="flex flex-col flex-1 items-center justify-center ">
      {/* <p className="font-extrabold text-4xl font-cairo text-theme">ثيم</p>
      <p className="font-extrabold text-4xl  text-secondary"> ثانوي</p>
      <p className="font-extrabold text-4xl  text-primary"> ذهبي</p>
      <p className="font-extrabold text-4xl  text-bg">الخلفية</p> */}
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
