import AxiosConfig from "@/config/axios";

const axios = AxiosConfig();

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

export const getGoldPrice = async (): Promise<GoldPrices> => {
  const res = await axios.get<{ gold_prices: GoldPrices }>("/gold-prices");
  return res.data.gold_prices;
};
