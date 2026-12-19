import Image from "next/image";
import { useState } from "react";
import CheckCategory from "./CheckCategory";
import { Ifilter } from "@/interfaces/FilteInterface";
import KaratFilter from "./KaratFilter";
import Specs from "./Specs";
import { IproductsFilter } from "@/interfaces/productsFilter";
import SliderFilter from "./SliderFilter";

export default function ProductsFilter({
  karat,
  weight,
  price,
  setKarat,
  setWeight,
  setPrice,
  categories,
  selectedCategories,
  setCategories,
  onReset,
}: IproductsFilter) {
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
    onReset?.();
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
      <CheckCategory
        categories={categories}
        selectedCategories={selectedCategories}
        onChange={setCategories}
      />
      <KaratFilter filter={karat} setFilter={setKarat} />
      <SliderFilter
        key={`weight-${weight[0]}-${weight[1]}`}
        filter={weight}
        setFilter={setWeight}
        step={1}
        max={50}
        label="الوزن (جرام)"
      />
      <SliderFilter
        key={`price-${price[0]}-${price[1]}`}
        filter={price}
        setFilter={setPrice}
        step={500}
        max={200000}
        label="السعر (ج.م)"
      />
      <Specs filter={filter} setFilter={setFilter} />
    </div>
  );
}
