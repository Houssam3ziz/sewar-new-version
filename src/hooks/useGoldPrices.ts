import { useQuery } from "@tanstack/react-query";
import type { GoldKarat } from "@/data/products";
import { api } from "@/lib/api";

export interface GoldPrices {
  perGram: Record<GoldKarat, number>;
  silverPerGram: Record<string, number>;
  goldCoinPrice: number;
  lastUpdatedDate: string;
  lastUpdatedTime: string;
  currency: string;
}

export function useGoldPrices() {
  return useQuery<GoldPrices>({
    queryKey: ["metal-prices-egp"],
    queryFn: async () => {
      try {
        const [globalResult, saghaResult] = await Promise.all([
          api.goldPrices.getGlobalPrices(),
          api.goldPrices.getSaghaUSDPrice()
        ]);

        const { gold_ounce_usd: onsa, silver_ounce_usd: onsa_silver } = globalResult.data;
        const { sagha_usd_price: usd_price } = saghaResult.data;
        
        // Calculation logic:
        // 21k = onsa / 35.55 * usd
        // 18k = 21k * (6/7)
        // 24k = 21k * (24/21)
        // Silver 999s = onsa_silver / 31.55 * usd
        const raw21 = (onsa / 35.55) * usd_price;
        const k21 = Math.ceil(raw21);
        const k18 = Math.ceil(raw21 * (6 / 7));
        const k24 = Math.ceil(raw21 * (24 / 21));
        const s999 = Math.ceil((onsa_silver / 31.55) * usd_price);

        const globalDate = globalResult.data.timestamp ? new Date(globalResult.data.timestamp) : new Date(0);
        const saghaDate = saghaResult.data.timestamp ? new Date(saghaResult.data.timestamp) : new Date(0);
        const lastUpdated = globalDate > saghaDate ? globalDate : (saghaDate.getTime() > 0 ? saghaDate : new Date());
        
        return {
          perGram: {
            "24K": k24,
            "21K": k21,
            "18K": k18,
            "999": s999,
          },
          silverPerGram: {
            "999": s999,
          },
          goldCoinPrice: k21 * 8, // Standard Gold Coin is 8 grams of 21K
          lastUpdatedDate: lastUpdated.toLocaleDateString("en-US"),
          lastUpdatedTime: lastUpdated.toLocaleTimeString("en-US", { hour: '2-digit', minute: '2-digit' }),
          currency: "ج.م",
        };
      } catch (error) {
        console.error("Error fetching metal prices:", error);
        throw error;
      }
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
    gcTime: 1000 * 60 * 60, // 1 hour
    refetchInterval: 1000 * 60, // Auto-poll every 60 seconds
    retry: 3,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
  });
}

