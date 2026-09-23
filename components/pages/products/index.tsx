"use client";

import NavGuide from "@/components/NavGuide";
import { INavGuide } from "@/interfaces/navGuideInterface";
import { useState } from "react";
import FilterTabs from "@/components/filterTabs";
import { filterCategoriesTabs } from "@/constants/filterTabs";
import ProductsFilter from "@/components/pages/products/ProductsFilter";
import OrderingAndNumbering from "@/components/pages/products/OrderingAndNumbering";
import CardComp from "@/components/card";
import { ICard } from "@/interfaces/cardInterface";
import { ArabicPagination } from "@/components/pagination";
import ProductsLabel from "./ProductsLabel";

export default function Products() {
  const [selectedCategory, setCategory] = useState("الكل");
  const [sortBy, setSortBy] = useState<string | null>(null);
  const [page, setPage] = useState(5);
  return (
    <div>
      <div className="bg-bg flex flex-col gap-3 px-20 py-8.5">
        <NavGuide {...route} />
        <ProductsLabel label="كل المنتجات" count={248}>
          <p className="text-secondary">
            الأسعار بتتحدّث مع سعر الذهب لحظة بلحظة
          </p>
        </ProductsLabel>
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
      <div className="px-20 py-8.5 relative grid grid-cols-4 gap-10">
        <div className="col-span-1">
          <ProductsFilter />
        </div>
        <div className="col-span-3 flex flex-col gap-5">
          <OrderingAndNumbering sortBy={sortBy} setSortBy={setSortBy} />
          <div className="mediumGrid gap-5">
            {Array.from({ length: 12 }).map((_, index: number) => (
              <div className="w-full" key={index}>
                <CardComp
                  favIcon
                  newArrival={index % 2 !== 0}
                  cartIconTypeTwo
                  {...cardConst}
                  topSeller={index % 2 === 0}
                />
              </div>
            ))}
          </div>
          <ArabicPagination
            currentPage={page}
            totalPages={25}
            onPageChange={(val) => setPage(val)}
          />
        </div>
      </div>
    </div>
  );
}

const route: INavGuide = {
  previousLinks: [{ label: "الرئيسية", link: "/" }],
  currentLink: { label: "كل المنتجات", link: "/products" },
};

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
