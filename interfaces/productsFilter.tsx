import type { StorefrontCategory } from "@/interfaces/services/storefront";

export interface IproductsFilter {
  karat: string;
  setKarat: (value: string) => void;
  weight: number[];
  setWeight: React.Dispatch<React.SetStateAction<number[]>>;
  price: number[];
  setPrice: React.Dispatch<React.SetStateAction<number[]>>;
  categories: StorefrontCategory[];
  selectedCategories: string[];
  setCategories: (categories: string[]) => void;
  onReset?: () => void;
}
