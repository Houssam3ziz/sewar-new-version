import NavGuide from "@/components/NavGuide";
import ProductsLabel from "../products/ProductsLabel";
import { INavGuide } from "@/interfaces/navGuideInterface";
import Image from "next/image";
import Link from "next/link";
import EmptyCart from "./EmptyCart";
import { useState } from "react";
import GoldLabelPrice from "./GoldLabelPrice";
import ControllerSet from "./ControllerSet";
import CartUnit from "./CartUnit";

export default function Cart() {
  const [list, setList] = useState(true);
  const [count, setCount] = useState(0);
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
        {list ? (
          <div className="flex flex-col gap-5">
            <GoldLabelPrice />
            <CartUnit />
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
