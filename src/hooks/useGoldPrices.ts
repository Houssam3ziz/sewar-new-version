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
        const result = await api.goldPrices.getLive();
        
        if (!result.success || !result.data?.gold) {
          throw new Error("Invalid gold price data format");
        }

        const goldData: BackendGoldItem[] = result.data.gold;
        const findPrice = (keyword: string) => {
          const item = goldData.find((i) => i.name.includes(keyword));
          return item ? Math.round(item.price_egp) : 0;
        };

        const now = new Date();
        return {
          perGram: {
            "24K": findPrice("24"),
            "21K": findPrice("21"),
            "18K": findPrice("18"),
          },
          silverPerGram: {
            "999": 129.75,
            "925": 120.25,
            "800": 104,
          },
          goldCoinPrice: findPrice("الجنيه الذهب"),
          lastUpdatedDate: now.toLocaleDateString("en-US"),
          lastUpdatedTime: now.toLocaleTimeString("en-US", { hour: '2-digit', minute: '2-digit' }),
          currency: "ج.م",
        };
      } catch (error) {
        console.error("Error fetching gold prices:", error);
        const now = new Date();
        return {
          perGram: { "24K": 0, "21K": 0, "18K": 0 },
          silverPerGram: {
            "999": 129.75,
            "925": 120.25,
            "800": 104,
          },
          goldCoinPrice: 0,
          lastUpdatedDate: now.toLocaleDateString("en-US"),
          lastUpdatedTime: now.toLocaleTimeString("en-US", { hour: '2-digit', minute: '2-digit' }),
          currency: "ج.م",
        };
      }
    },
    staleTime: 1000 * 60 * 30, // 30 min
    refetchInterval: 1000 * 60 * 30,
  });
}
