import { cache } from "react";
import { getStorefrontApiClient, StorefrontApiError } from "@/config/storefrontApiClient";

export interface GoldPriceItem {
  karat: 18 | 21 | 24;
  price_per_gram: number | null;
  label: string;
}

export interface GoldPrices {
  karats: GoldPriceItem[];
  updated_at: string | null;
  is_stale: boolean;
}

/** GET /gold-prices — board sell price per gram for 24/21/18 (WEB-API §10.1). One request per server render (`cache`). */
export const getGoldPrice = cache(async (): Promise<GoldPrices> => {
  const res = await getStorefrontApiClient().get<{ gold_prices: GoldPrices }>(
    "gold-prices",
  );
  if (!Array.isArray(res.data?.gold_prices?.karats)) {
    throw new StorefrontApiError({
      message: "تعذر قراءة أسعار الذهب.",
      status: res.status,
      code: "invalid_gold_prices_response",
    });
  }
  return res.data.gold_prices;
});
