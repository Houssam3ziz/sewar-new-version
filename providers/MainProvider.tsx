"use client";

import React from "react";
import TanStackProvider from "./TanStackProvider";

export default function MainProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <TanStackProvider>{children}</TanStackProvider>
    </>
  );
}
