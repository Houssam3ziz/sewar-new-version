import NavGuide from "@/components/NavGuide";
import ProductsLabel from "../products/ProductsLabel";
import { INavGuide } from "@/interfaces/navGuideInterface";
import Image from "next/image";
import Link from "next/link";
import EmptyCart from "./EmptyCart";
import { useState } from "react";
import GoldLabelPrice from "./GoldLabelPrice";
import CartUnit from "./CartUnit";
import OrderSummary from "./OrderSummary";

export default function Cart() {
  const [list, setList] = useState(true);

  return (
    <div className="flex flex-col  gap-3">
      <div className="bg-bg px-20 py-8.5">
        <NavGuide {...route} />
        <ProductsLabel label="كل المنتجات" count={3}>
          <Link href="/products" passHref className="flex items-end gap-1">
            <p className="text-theme text-sm font-bold">إكمال التسوق</p>
            <Image
              alt="back to shopping"
              src="/icons/chevron-right.svg"
              width={7}
              height={7}
              // className="object-contain"
            />
          </Link>
        </ProductsLabel>
      </div>
      <div className="my-10 px-20">
        <GoldLabelPrice />
        {list ? (
          <div className="grid grid-cols-10 gap-8 mt-5">
            <div className="col-span-7">
              <CartUnit />
            </div>
            <div className="border shadow border-b rounded-2xl py-5 px-4 flex flex-col gap-4 col-span-3">
              <OrderSummary />
            </div>
          </div>
        ) : (
          <EmptyCart />
        )}
      </div>
    </div>
  );
}

const route: INavGuide = {
  previousLinks: [{ label: "الرئيسية", link: "/" }],
  currentLink: { label: "سلة التسوق", link: "/cart" },
};
