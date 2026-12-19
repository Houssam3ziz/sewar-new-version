"use client";

import { useEffect } from "react";
import { refreshCartState } from "@/hooks/cartState";

export default function CartStateSync() {
  useEffect(() => {
    void refreshCartState();
  }, []);

  return null;
}
