import Image from "next/image";
import CheckCategory from "./CheckCategory";
import KaratFilter from "./KaratFilter";
import Specs, { type ProductFlag } from "./Specs";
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
  flags,
  setFlag,
  onReset,
}: IproductsFilter & {
  flags: Record<ProductFlag, boolean>;
  setFlag: (flag: ProductFlag, value: boolean) => void;
}) {
  return (
    <div className="flex flex-col gap-4 rounded-[20px] border border-border bg-white p-4.5 shadow-[0_4px_16px_0_rgba(41,33,26,0.05)]">
      <div className="flex items-center justify-between border-b border-border pb-4">
        <div className="flex items-center gap-2">
          <Image alt="" src="/icons/filter.svg" width={18} height={18} />
          <h3 className="text-base font-black text-textprimary">الفلاتر</h3>
        </div>
        <button
          type="button"
          onClick={onReset}
          className="cursor-pointer text-xs font-bold text-theme">
          مسح الكل
        </button>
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
      <Specs flags={flags} setFlag={setFlag} />
    </div>
  );
}
