"use client";

import CardComp from "@/components/card";
import SectionHeading from "./SectionHeading";
import FilterTabs from "@/components/filterTabs";
import { filterCategoriesTabs } from "@/constants/filterTabs";
import { useState } from "react";
import { ICard } from "@/interfaces/cardInterface";

export default function BestSelling() {
  const [selectedTab, setSelectedTab] = useState("الكل");

  return (
    <div className="px-20">
      <SectionHeading
        title="الأكثر مبيعاً"
        dsec="أكتر القطع طلباً من عملائنا خلال ٣٠ يوم"
        btn={{ btntxt: "شوف الكل", link: "/" }}
      />
      <FilterTabs
        generalStyling="font-bold text-sm rounded-full cursor-pointer bg-bg px-4 py-2"
        parentStyling="flex duration-700 flex-wrap gap-4 pb-10"
        activeStyling="bg-primary text-white"
        setState={setSelectedTab}
        state={selectedTab}
        options={filterCategoriesTabs}
      />
      <div className="smallGrid grid gap-5">
        {Array.from({ length: 4 }).map((_, index: number) => (
          <div className="w-full" key={index}>
            <CardComp
              favIcon
              cartIcon
              {...cardConst}
              topSeller={index % 2 === 0}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

const cardConst: ICard = {
  image: "/sample.svg",
  title: "خاتم سوليتير كلاسيك",
  // topSeller: true,
  desc: {
    karat: "١٨",
    weight: "٣٫٢٠",
  },
  price: "١٨٬٩٨٨",
  link: "",
};
