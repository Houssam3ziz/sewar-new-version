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
        // 24k = onsa / 31.1034 * usd
        // 21k = 24k * 0.875 (21/24)
        // 18k = 24k * 0.75 (18/24)
        // Silver 999 = onsa_silver / 31.1034 * usd
        // Markups: 18k (+30), 21k (+40), 24k (+50), silver (+40)
        const raw24 = (onsa / 31.1034) * usd_price;
        const k24 = Math.ceil(raw24) ;
        const k21 = Math.ceil(raw24 * 0.875) ;
        const k18 = Math.ceil(raw24 * 0.75) ;
        const s999 = Math.ceil((onsa_silver / 31.55) * usd_price);

        const lastUpdated = new Date();
        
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

