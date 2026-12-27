"use client";

import { DrawerComp } from "@/components/drawer";
import dynamic from "next/dynamic";
import Image from "next/image";
import { useState } from "react";
import { useCartStore } from "@/config/zustand/store";
import useHydrated from "@/hooks/useHydrated";
const Cart = dynamic(() => import("@/components/pages/cart/index"), {
  ssr: false,
});

export default function SideCart() {
  const [open, setOpen] = useState(false);
  const isMounted = useHydrated();
  const itemCount = useCartStore((state) => state.cart?.item_count ?? 0);

  return (
    <div>
      <DrawerComp
        open={open}
        setOpen={setOpen}
        className="rounded-none! w-[min(100vw,420px)]!"
        trigger={
          <button
            type="button"
            aria-label={`السلة، ${isMounted ? itemCount : 0} قطعة`}
            className="relative flex h-10 w-10 cursor-pointer items-center justify-center self-center rounded-full bg-bg p-2 xl:h-11 xl:w-11 xl:rounded-[14px]">
            <Image alt="" aria-hidden="true" src="/icons/dark-cart.svg" width={22} height={22} />
            {isMounted && itemCount > 0 && (
              <span className="absolute -end-1 -top-1 flex min-h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-white">
                {itemCount}
              </span>
            )}
          </button>
        }>
        <Cart isDrawer setOpen={setOpen} />
      </DrawerComp>
    </div>
  );
}
