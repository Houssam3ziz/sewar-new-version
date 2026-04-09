import { useQuery } from "@tanstack/react-query";
import type { GoldKarat } from "@/data/products";
import { api } from "@/lib/api";

interface BackendGoldItem {
  name: string;
  price_egp: number;
}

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
        const [goldResult, silverResult] = await Promise.all([
          api.goldPrices.getLive(),
          api.goldPrices.getLiveSilver()
        ]);
        
        if (!goldResult.success || !goldResult.data?.gold) {
          throw new Error("Invalid gold price data format");
        }

        const goldData: BackendGoldItem[] = goldResult.data.gold;
        const findPrice = (keyword: string) => {
          const item = goldData.find((i) => i.name.includes(keyword));
          return item ? Math.ceil(item.price_egp) : 0;
        };

        let silverPrice = 0;
        if (silverResult.success && silverResult.data?.silver) {
          silverPrice = Math.ceil(silverResult.data.silver.buy_price_egp);
        }

        const now = new Date();
        return {
          perGram: {
            "24K": findPrice("24"),
            "21K": findPrice("21"),
            "18K": findPrice("18"),
            "999": silverPrice || 0,
          },
          silverPerGram: {
            "999": silverPrice || 0,
          },
          goldCoinPrice: findPrice("جنيه"),
          lastUpdatedDate: now.toLocaleDateString("en-US"),
          lastUpdatedTime: now.toLocaleTimeString("en-US", { hour: '2-digit', minute: '2-digit' }),
          currency: "ج.م",
        };
      } catch (error) {
        console.error("Error fetching metal prices:", error);
        throw error;
      }
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
    gcTime: 1000 * 60 * 60, // 1 hour
    retry: 3,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
  });
}

