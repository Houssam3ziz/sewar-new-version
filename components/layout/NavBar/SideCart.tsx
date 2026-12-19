"use client";

import { DrawerComp } from "@/components/drawer";
import dynamic from "next/dynamic";
import Image from "next/image";
import { useState } from "react";
const Cart = dynamic(() => import("@/components/pages/cart/index"), {
  ssr: false,
});

export default function SideCart() {
  const [open, setOpen] = useState(false);
  return (
    <div suppressHydrationWarning>
      <DrawerComp
        open={open}
        setOpen={setOpen}
        className="rounded-none! w-[min(100vw,420px)]!"
        trigger={
          <div
            onClick={() => setOpen(true)}
            className="rounded-2xl cursor-pointer bg-bg p-2 self-center flex justify-center w-12 h-12">
            <Image alt="" src="/icons/dark-cart.svg" width={22} height={22} />
          </div>
        }>
        <Cart isDrawer setOpen={setOpen} />
      </DrawerComp>
    </div>
  );
}
