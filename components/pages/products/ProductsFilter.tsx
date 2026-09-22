"use client";

import Image from "next/image";
import { useState } from "react";
import CheckCategory from "./CheckCategory";
import { Ifilter } from "@/interfaces/FilteInterface";
import KaratFilter from "./KaratFilter";
import WeightAndPrice from "./WeightAndPrice";
import Specs from "./Specs";

export default function ProductsFilter() {
  const [filter, setFilter] = useState<Ifilter>({
    catgories: [] as string[],
    karat: "",
    weight: [3, 20],
    price: [1000, 50000],
    specs: {
      instatntDelivery: false,
      discount: true,
      stones: false,
    },
  });

  const handleReset = () => {
    setFilter({
      catgories: [] as string[],
      karat: "",
      weight: [3, 20],
      price: [1000, 50000],
      specs: {
        instatntDelivery: false,
        discount: true,
        stones: false,
      },
    });
  };

  return (
    <div className="border border-border rounded-2xl p-4.5 shadow flex flex-col gap-5">
      <div className="flex justify-between items-center border-b-2 border-b-border pb-3">
        <div className="flex items-center gap-2">
          <Image alt="filter" src="/icons/filter.svg" width={20} height={20} />
          <h3 className="font-black text-[16px] text-textprimary">الفلاتر</h3>
        </div>
        <p
          onClick={handleReset}
          className="text-theme text-xs font-bold cursor-pointer">
          مسح الكل
        </p>
      </div>
      <CheckCategory filter={filter} setFilter={setFilter} />
      <KaratFilter filter={filter} setFilter={setFilter} />
      <WeightAndPrice filter={filter} setFilter={setFilter} />
      <Specs filter={filter} setFilter={setFilter} />
    </div>
  );
}
