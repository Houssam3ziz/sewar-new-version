"use client";

import React from "react";
import TanStackProvider from "./TanStackProvider";
import CartStateSync from "@/components/cart/CartStateSync";
import AuthStateSync from "@/components/auth/AuthStateSync";

export default function MainProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <TanStackProvider>
        <AuthStateSync />
        <CartStateSync />
        {children}
      </TanStackProvider>
    </>
  );
}
