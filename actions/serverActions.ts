"use server";

import { updateTag } from "next/cache";
import { GOLD_PRICES_TAG } from "@/services/server/goldPrices";

export async function revalidateGoldPrice() {
  updateTag(GOLD_PRICES_TAG);
  return {
    updatedAt: new Date().toISOString(),
  };
}
