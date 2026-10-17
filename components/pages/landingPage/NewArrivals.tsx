// import { ICard } from "@/interfaces/cardInterface";
import SectionHeading from "./SectionHeading";
// import CardComp from "@/components/card";

export default function NewArrivals() {
  return (
    <div className="px-20">
      <SectionHeading
        title="وصل حديثاً"
        dsec="أحدث ما نزل المعرض خلال الأسبوع"
        btn={{ btntxt: "شوف الكل", link: "/" }}
      />
      {/* <div className="smallGrid grid gap-7">
        {Array.from({ length: 4 }).map((_, index: number) => (
          <div className="w-full" key={index}>
            <CardComp
              favIcon
              cartIcon
              {...cardConst}
              newArrival={index % 2 === 0}
            />
          </div>
        ))}
      </div> */}
    </div>
  );
}

// const cardConst: ICard = {
//   image: "/sample.svg",
//   title: "خاتم سوليتير كلاسيك",
//   // topSeller: true,
//   desc: {
//     karat: "١٨",
//     weight: "٣٫٢٠",
//   },
//   price: "١٨٬٩٨٨",
//   link: "",
// };
