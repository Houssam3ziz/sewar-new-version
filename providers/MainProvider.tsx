"use client";

import React from "react";
import TanStackProvider from "./TanStackProvider";
import CartStateSync from "@/components/cart/CartStateSync";

export default function MainProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <TanStackProvider>
        <CartStateSync />
        {children}
      </TanStackProvider>
    </>
  );
}
