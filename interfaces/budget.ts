import type {
  StorefrontKarat,
  StorefrontProduct,
} from "@/interfaces/services/storefront";

/** «شبكة وخطوبة» or «سبائك واستثمار» tab of the budget calculator. */
export type BudgetMode = "shabka" | "bullion";

/** Piece types the shabka tab can include (matched to GET /categories by name). */
export type ShabkaPieceKey = "ring" | "mahbas" | "bracelet" | "chain" | "set" | "earring";

/** «العيار»: one karat for every piece, or «متنوع» (each piece its own). */
export type ShabkaKaratMode = StorefrontKarat | "mixed";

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
  /** 1 = filled first; unspent budget rolls down to the next piece. */
  priority: number;
  /** No dedicated category: search this word across every non-bullion category. */
  searchTerm?: string;
  /** Names containing these are left out (e.g. محبس out of «خاتم أو دبلة»). */
  excludeTerms?: string[];
  defaultSelected: boolean;
}

/** A shabka piece type that has a matching category in this store. */
export interface IBudgetPieceCategory {
  key: ShabkaPieceKey;
  label: string;
  plural: string;
  weight: number;
  priority: number;
  defaultSelected: boolean;
  /** The piece's own category, or the first of `categorySlugs` for links. */
  categorySlug: string;
  categoryName: string;
  /** Categories searched (never the bullion one). */
  categorySlugs: string[];
  searchTerm: string | null;
  excludeTerms: string[];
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
  /** Distinct karats across the pieces (one unless «متنوع»). */
  karats: StorefrontKarat[];
  priority: ShabkaPriority;
  /** `karat` set = that piece only in that karat; null/absent = any of `karats`. The form always sets it. */
  /** `karats` set = that piece only in those karats; absent/empty = any of the query's `karats`. */
  pieces: { piece: IBudgetPieceCategory; share: number; karats?: StorefrontKarat[] }[];
}

export interface ShabkaPieceResult {
  piece: IBudgetPieceCategory;
  share: number;
  /** Best fits under the share, in `priority` order. */
  products: StorefrontProduct[];
  total: number;
  /** Karats searched for this piece. */
  karats: StorefrontKarat[];
  /** Nothing at the chosen karat(s), so these are from any karat. */
  anyKarat?: boolean;
}

export interface ShabkaResult {
  pieces: ShabkaPieceResult[];
  pricesAt: string | null;
}

export interface BudgetBundlePiece {
  label: string;
  product: StorefrontProduct;
}
