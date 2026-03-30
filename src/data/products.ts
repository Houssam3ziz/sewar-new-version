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

export const products: Product[] = [
  { id: "1", name: "خاتم سوليتير كلاسيكي", category: "خواتم", karat: "18K", weight: 3.5, image: catRings, images: [catRings, catBracelets, catEarrings], isBestSeller: true },
  { id: "2", name: "قلادة الأميرة", category: "قلائد", karat: "21K", weight: 8.2, image: catNecklaces, images: [catNecklaces, catRings, catBracelets], isBestSeller: true },
  { id: "3", name: "سوار الأناقة", category: "أساور", karat: "21K", weight: 12, image: catBracelets, images: [catBracelets, catEarrings, catNecklaces], isBestSeller: true },
  { id: "4", name: "أقراط القطرة الذهبية", category: "أقراط", karat: "18K", weight: 4.8, image: catEarrings, images: [catEarrings, catNecklaces, catRings], isBestSeller: true },
  { id: "5", name: "خاتم الوعد", category: "خواتم", karat: "21K", weight: 4.0, image: catRings, isFeatured: true },
  { id: "6", name: "قلادة الهلال", category: "قلائد", karat: "24K", weight: 6.5, image: catNecklaces, isFeatured: true },
  { id: "7", name: "سوار التويست", category: "أساور", karat: "18K", weight: 15, image: catBracelets, isFeatured: true },
  { id: "8", name: "أقراط الحلقة", category: "أقراط", karat: "21K", weight: 3.2, image: catEarrings, isFeatured: true },
  { id: "9", name: "خاتم الزهرة", category: "خواتم", karat: "24K", weight: 5.0, image: catRings },
  { id: "10", name: "قلادة الورد", category: "قلائد", karat: "18K", weight: 10, image: catNecklaces },
  { id: "11", name: "سوار الخرز الذهبي", category: "أساور", karat: "24K", weight: 18, image: catBracelets },
  { id: "12", name: "أقراط النجمة", category: "أقراط", karat: "24K", weight: 2.5, image: catEarrings },
];

export function getProductPrice(product: Product, livePrices?: Record<GoldKarat, number>): number {
  const prices = livePrices ?? fallbackGoldPrices;
  return product.weight * prices[product.karat];
}
