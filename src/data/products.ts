import catRings from "@/assets/cat-rings.jpg";
import catNecklaces from "@/assets/cat-necklaces.jpg";
import catBracelets from "@/assets/cat-bracelets.jpg";
import catEarrings from "@/assets/cat-earrings.jpg";

export type Category = "خواتم" | "قلائد" | "أساور" | "أقراط";
export type GoldKarat = "18K" | "21K" | "24K" | "999";

export interface Product {
  id: string;
  name: string;
  category: Category;
  karat: GoldKarat;
  weight: number; // grams
  laborPrice?: number; // Added: "prices comes from product api" (Masna'eya)
  image: string;
  images?: string[]; // Multiple images for gallery
  isBestSeller?: boolean;
  isFeatured?: boolean;
  isOnOffer?: boolean;
  discountPercentage?: number;
  discountPrice?: number;
  isLimitedStock?: boolean;
  stockQuantity?: number;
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
  "999": 130, // Default silver price
};
export function getProductPrice(product: Product, livePrices?: Record<string, number>): number {
  const prices = livePrices ?? fallbackGoldPrices;
  const unitPrice = prices[product.karat] || 0;
  const goldBasePrice = product.weight * unitPrice;
  
  let discountedLaborPrice = product.laborPrice || 0;
  
  // Apply discount ONLY to the labor price (Masna'eya)
  if (product.isOnOffer && product.discountPercentage && product.laborPrice) {
    discountedLaborPrice = product.laborPrice * (1 - product.discountPercentage / 100);
  }

  // Final price is gold base + discounted labor price
  // This ensures the price is still dynamic with live gold rates
  return Math.round(goldBasePrice + discountedLaborPrice);
}
