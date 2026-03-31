import catRings from "@/assets/cat-rings.jpg";
import catNecklaces from "@/assets/cat-necklaces.jpg";
import catBracelets from "@/assets/cat-bracelets.jpg";
import catEarrings from "@/assets/cat-earrings.jpg";

export type Category = "خواتم" | "قلائد" | "أساور" | "أقراط";
export type GoldKarat = "18K" | "21K" | "24K";

export interface Product {
  id: string;
  name: string;
  category: Category;
  karat: GoldKarat;
  weight: number; // grams
  laborPrice?: number; // Added: "prizes comes from product api" (Masna'eya)
  image: string;
  images?: string[]; // Multiple images for gallery
  isBestSeller?: boolean;
  isFeatured?: boolean;
}

export const categories: { name: Category; image: string; nameEn: string }[] = [
  { name: "خواتم", image: catRings, nameEn: "rings" },
  { name: "قلائد", image: catNecklaces, nameEn: "necklaces" },
  { name: "أساور", image: catBracelets, nameEn: "bracelets" },
  { name: "أقراط", image: catEarrings, nameEn: "earrings" },
];

// Fallback prices per gram (EGP) — used when API is unavailable
export const fallbackGoldPrices: Record<GoldKarat, number> = {
  "24K": 4800,
  "21K": 4200,
  "18K": 3600,
};

export const products: Product[] = [];

export function getProductPrice(product: Product, livePrices?: Record<GoldKarat, number>): number {
  const prices = livePrices ?? fallbackGoldPrices;
  const goldBasePrice = product.weight * prices[product.karat];
  return goldBasePrice + (product.laborPrice || 0);
}
