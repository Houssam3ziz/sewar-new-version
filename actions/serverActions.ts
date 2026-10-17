"use server";

import { updateTag } from "next/cache";

export async function revalidateGoldPrice() {
  updateTag("gold");
  return {
    updatedAt: new Date().toISOString(),
  };
}
