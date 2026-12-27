import type {
  StorefrontKarat,
  StorefrontProduct,
} from "@/interfaces/services/storefront";

/** «شبكة وخطوبة» or «سبائك واستثمار» tab of the budget calculator. */
export type BudgetMode = "shabka" | "bullion";

/** Piece types the shabka tab can include (matched to GET /categories by name). */
export type ShabkaPieceKey = "bracelet" | "ring" | "chain" | "set" | "earring";

/** «الأولوية عندك» → GET /products `sort`. */
export type ShabkaPriority = "price_desc" | "weight_desc";

export interface IBudgetModeOption {
  value: BudgetMode;
  label: string;
  shortLabel: string;
  activeIcon: string;
  idleIcon: string;
}

export interface IBudgetPreset {
  amount: number;
  label: string;
}

export interface IShabkaPieceType {
  key: ShabkaPieceKey;
  /** Checkbox label («غويشة»). */
  label: string;
  /** Plural used in «شوف كل الغوايش». */
  plural: string;
  /** Words matched against category names/slugs. */
  keywords: string[];
  /** Fixed share weight; shares are normalised over the selected pieces. */
  weight: number;
  defaultSelected: boolean;
}

/** A shabka piece type that has a matching category in this store. */
export interface IBudgetPieceCategory {
  key: ShabkaPieceKey;
  label: string;
  plural: string;
  weight: number;
  defaultSelected: boolean;
  categorySlug: string;
  categoryName: string;
}

/** Category slugs resolved on the server from GET /categories. */
export interface IBudgetCategories {
  bullion: { slug: string; name: string } | null;
  pieces: IBudgetPieceCategory[];
}

export interface BudgetGoldPrice {
  karat: StorefrontKarat;
  pricePerGram: number;
}

export interface BudgetGoldPrices {
  prices: BudgetGoldPrice[];
  updatedAt: string | null;
  isStale: boolean;
}

export interface BullionQuery {
  budget: number;
  karat: StorefrontKarat;
  categorySlug: string | null;
  /** «أصغر سبيكة تقبلها» → `weight_min` (grams). */
  minWeight: number | null;
}

export interface BullionResult {
  /** Greedy set of real bars that fits the budget (largest first). */
  combination: StorefrontProduct[];
  /** Bars under the budget, most expensive first (grid). */
  products: StorefrontProduct[];
  total: number;
  pricesAt: string | null;
}

export interface ShabkaQuery {
  budget: number;
  karat: StorefrontKarat;
  priority: ShabkaPriority;
  pieces: { piece: IBudgetPieceCategory; share: number }[];
}

export interface ShabkaPieceResult {
  piece: IBudgetPieceCategory;
  share: number;
  /** Best fits under the share, in `priority` order. */
  products: StorefrontProduct[];
  total: number;
}

export interface ShabkaResult {
  pieces: ShabkaPieceResult[];
  pricesAt: string | null;
}

export interface BudgetBundlePiece {
  label: string;
  product: StorefrontProduct;
}
