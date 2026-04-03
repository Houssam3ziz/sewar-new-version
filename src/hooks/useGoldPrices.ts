import { useQuery } from "@tanstack/react-query";
import type { GoldKarat } from "@/data/products";

const TROY_OUNCE_GRAMS = 31.1035;
const KARAT_PURITY: Record<GoldKarat, number> = {
  "24K": 1,
  "21K": 21 / 24,
  "18K": 18 / 24,
};

const SILVER_PURITY = {
  "999": 1,
  "925": 0.925,
  "800": 0.8,
};

// Fallback EGP rate if exchange API fails
const FALLBACK_USD_TO_EGP = 50.5;

async function fetchMetalPriceUSD(symbol: "XAU" | "XAG"): Promise<number> {
  const apiKey = import.meta.env.VITE_GOLD_API_KEY;
  const res = await fetch(`https://www.goldapi.io/api/${symbol}/USD`, {
    headers: {
      "x-access-token": apiKey,
      "Content-Type": "application/json",
    },
  });
  if (!res.ok) throw new Error(`Failed to fetch ${symbol} price from goldapi.io`);
  const data: { price: number } = await res.json();
  // `price` is the price per troy ounce
  return data.price;
}

async function fetchUSDtoEGP(): Promise<number> {
  try {
    const res = await fetch("https://open.er-api.com/v6/latest/USD");
    if (!res.ok) throw new Error("Exchange rate fetch failed");
    const data = await res.json();
    return data.rates?.EGP ?? FALLBACK_USD_TO_EGP;
  } catch {
    return FALLBACK_USD_TO_EGP;
  }
}

export interface GoldPrices {
  perGram: Record<GoldKarat, number>;
  silverPerGram: Record<string, number>;
  lastUpdatedDate: string;
  lastUpdatedTime: string;
  currency: string;
}

export function useGoldPrices() {
  return useQuery<GoldPrices>({
    queryKey: ["metal-prices-egp"],
    queryFn: async () => {
      const [goldOunceUSD, silverOunceUSD, usdToEgp] = await Promise.all([
        fetchMetalPriceUSD("XAU"),
        fetchMetalPriceUSD("XAG"),
        fetchUSDtoEGP(),
      ]);

      const goldGram24K = (goldOunceUSD / TROY_OUNCE_GRAMS) * usdToEgp;
      const silverGram999 = (silverOunceUSD / TROY_OUNCE_GRAMS) * usdToEgp;

      const perGram: Record<GoldKarat, number> = {
        "24K": Math.round(goldGram24K),
        "21K": Math.round(goldGram24K * KARAT_PURITY["21K"]),
        "18K": Math.round(goldGram24K * KARAT_PURITY["18K"]),
      };

      const silverPerGram: Record<string, number> = {
        "999": Math.round(silverGram999),
        "925": Math.round(silverGram999 * SILVER_PURITY["925"]),
        "800": Math.round(silverGram999 * SILVER_PURITY["800"]),
      };

      const now = new Date();
      return {
        perGram,
        silverPerGram,
        lastUpdatedDate: now.toLocaleDateString("en-US"),
        lastUpdatedTime: now.toLocaleTimeString("en-US", { hour: '2-digit', minute: '2-digit' }),
        currency: "ج.م",
      };
    },
    staleTime: 1000 * 60 * 30, // 30 min
    refetchInterval: 1000 * 60 * 30,
  });
}
