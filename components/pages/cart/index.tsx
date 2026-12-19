"use client";

import { useSyncExternalStore } from "react";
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
import { useCartStore } from "@/config/zustand/store";

export default function Cart({ isDrawer = false, setOpen }: sideCartInterface) {
  const items = useCartStore((state) => state.items);
  const hasHydrated = useSyncExternalStore(
    (onStoreChange) => useCartStore.persist.onFinishHydration(onStoreChange),
    () => useCartStore.persist.hasHydrated(),
    () => false,
  );

  if (!hasHydrated) {
    return (
      <div
        aria-busy="true"
        className={isDrawer ? "h-dvh" : "min-h-[440px]"}
      />
    );
  }

  const isEmpty = items.length === 0;

  if (isDrawer && isEmpty) {
    return (
      <div className="flex h-dvh flex-col bg-white">
        <header className="flex h-[79px] shrink-0 items-center justify-between border-b border-border px-5">
          <button
            type="button"
            aria-label="إغلاق السلة"
            onClick={() => setOpen?.(false)}
            className="flex size-[38px] items-center justify-center rounded-full bg-bg">
            <Image
              alt=""
              aria-hidden="true"
              src="/icons/close.svg"
              width={11}
              height={11}
            />
          </button>
          <h2 className="text-xl font-black text-textprimary">السلة</h2>
        </header>
        <EmptyCart isDrawer onNavigate={() => setOpen?.(false)} />
        <ul className="grid h-[79px] shrink-0 grid-cols-3 items-center border-t border-border bg-bg px-3 text-center">
          {drawerTrustItems.map((item) => (
            <li
              key={item.title}
              className="flex flex-col items-center gap-1 text-[10px] text-secondary">
              <Image
                src={item.icon}
                alt=""
                aria-hidden="true"
                width={18}
                height={18}
              />
              <span>{item.title}</span>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3 overflow-auto">
      <div
        className={`${
          isDrawer ? "px-5 pb-2 pt-5" : "bg-bg px-4 py-8 sm:px-8 lg:px-20"
        }`}>
        {!isDrawer && <NavGuide {...route} />}
        <ProductsLabel
          label={isDrawer ? "السلة" : "سلة التسوق"}
          count={items.length}>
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
      <div
        className={`${
          isDrawer ? "px-0" : "my-6 px-4 sm:my-8 sm:px-8 lg:px-20"
        }`}>
        {isEmpty ? (
          <EmptyCart />
        ) : (
          <>
            <GoldLabelPrice isDrawer={isDrawer} />
            <div
              className={`${
                isDrawer
                  ? "flex flex-col"
                  : "grid grid-cols-10 gap-8 mt-5"
              }`}>
              <div className="col-span-7">
                <CartUnit isDrawer={isDrawer} />
              </div>
              <div
                className={`border border-b shadow rounded-2xl px-4 py-5 flex flex-col gap-4 col-span-3 ${
                  isDrawer ? "mt-10" : ""
                }`}>
                <OrderSummary setOpen={setOpen} isDrawer={isDrawer} />
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

const route: INavGuide = {
  previousLinks: [{ label: "الرئيسية", link: "/" }],
  currentLink: { label: "سلة التسوق", link: "/cart" },
};

const drawerTrustItems = [
  { title: "استبدال ١٤ يوم", icon: "/icons/refresh.svg" },
  { title: "شحن مؤمّن", icon: "/icons/truck-tick-gray.svg" },
  { title: "دمغة رسمية", icon: "/icons/verify-gray.svg" },
];
