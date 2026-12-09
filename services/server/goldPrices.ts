import { cache } from "react";
import { fetchJsonSafe } from "@/lib/api/fetchJsonSafe";
import {
  IGoldPrice,
  ILiveGoldPricesResponse,
} from "@/interfaces/services/goldPrice";

export const GOLD_PRICES_TAG = "gold";

/** Refresh prices every 5 minutes, and self-heal if a previous fetch failed. */
const GOLD_PRICES_REVALIDATE_SECONDS = 300;

/**
 * Live gold prices, or `null` when the API is unavailable.
 * Wrapped in `cache()` so the navbar and hero share one request per render.
 */
export const getLiveGoldPrices = cache(
  async (): Promise<IGoldPrice[] | null> => {
    const response = await fetchJsonSafe<ILiveGoldPricesResponse>(
      "/gold-prices/live/",
      {
        next: {
          tags: [GOLD_PRICES_TAG],
          revalidate: GOLD_PRICES_REVALIDATE_SECONDS,
        },
      },
    );

    const gold = response?.data?.gold;
    return Array.isArray(gold) ? gold : null;
  },
);
