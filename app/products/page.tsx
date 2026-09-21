"use client";

import NavGuide from "@/components/NavGuide";
import { INavGuide } from "@/interfaces/navGuideInterface";
import { useState } from "react";
import ProdeuctsLabel from "../../components/pages/products/ProductsLabel";
import FilterTabs from "@/components/filterTabs";
import { filterCategoriesTabs } from "@/constants/filterTabs";

export default function Products() {
  const [selectedCategory, setCategory] = useState("الكل");
  return (
    <div className="">
      <div className="bg-bg flex flex-col gap-3 px-20 py-8.5">
        <NavGuide {...route} />
        <ProdeuctsLabel label="كل المنتجات" count={248} />
        <FilterTabs
          parentStyling="flex gap-3 items-center"
          generalStyling="text-[13px] cursor-pointer hover:shadow font-bold border border-border rounded-full px-4.5 py-2.5"
          activeStyling="bg-textprimary text-white"
          idleStyling="bg-white text-textprimary"
          setState={setCategory}
          state={selectedCategory}
          options={filterCategoriesTabs}
        />
      </div>
      <div className="px-20 py-8.5 grid grid-cols-4 gap-10">
        <div className="col-span-1 bg-red-600 p-20"></div>
        <div className="col-span-3 p-10 border-4 border-border"></div>
      </div>
    </div>
  );
}

const route: INavGuide = {
  previousLinks: [{ label: "الرئيسية", link: "/" }],
  currentLink: { label: "كل المنتجات", link: "/products" },
};
