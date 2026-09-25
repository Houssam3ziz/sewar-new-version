"use client";

import NavGuide from "@/components/NavGuide";
import ProductsLabel from "../products/ProductsLabel";
import { INavGuide } from "@/interfaces/navGuideInterface";
import Image from "next/image";
import Link from "next/link";
import EmptyCart from "./EmptyCart";
import GoldLabelPrice from "./GoldLabelPrice";
import CartUnit from "./CartUnit";
import OrderSummary from "./OrderSummary";
import { sideCartInterface } from "@/interfaces/sideCartInterface";

export default function Cart({ isDrawer = false, setOpen }: sideCartInterface) {
  return (
    <div className="flex flex-col gap-3 overflow-auto">
      <div className={` ${isDrawer ? "px-5 pb-2 pt-5" : "px-20 py-8.5 bg-bg"}`}>
        {!isDrawer && <NavGuide {...route} />}
        <ProductsLabel label={isDrawer ? "السلة" : "سلة التسوق"} count={3}>
          {isDrawer ? (
            <div
              onClick={() => (setOpen ? setOpen(false) : {})}
              className="w-7.5 h-7.5 cursor-pointer flex items-center justify-center rounded-full bg-bg">
              <Image
                alt="colse cart"
                src="/icons/close.svg"
                width={10}
                height={10}
              />
            </div>
          ) : (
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
          )}
        </ProductsLabel>
      </div>
      <div className={`${isDrawer ? "" : "px-20 my-10"}`}>
        <GoldLabelPrice isDrawer={isDrawer} />
        {1 ? (
          <div
            className={`${isDrawer ? "flex flex-col" : " grid grid-cols-10 gap-8 mt-5"}`}>
            <div className="col-span-7">
              <CartUnit isDrawer={isDrawer} />
            </div>
            <div
              className={`border shadow border-b rounded-2xl py-5 px-4 flex flex-col gap-4 col-span-3 ${isDrawer && "mt-10"}`}>
              <OrderSummary setOpen={setOpen} isDrawer={isDrawer} />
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
