import {
  bullionCategoryKeywords,
  maxBudgetAmount,
  minBudgetAmount,
  shabkaPieceTypes,
} from "@/constants/budget";
import type {
  BudgetGoldPrice,
  BudgetMode,
  IBudgetCategories,
  IBudgetPieceCategory,
} from "@/interfaces/budget";
import type {
  StorefrontCategory,
  StorefrontKarat,
  StorefrontProduct,
} from "@/interfaces/services/storefront";
import { covertToArabicNumber } from "@/utils/formatters";

const arabicDigits = "٠١٢٣٤٥٦٧٨٩";
const persianDigits = "۰۱۲۳۴۵۶۷۸۹";

/** Keeps only digits (Arabic, Persian or Latin) as a Latin digit string. */
export function normalizeAmountInput(raw: string): string {
  return raw
    .replace(/[٠-٩]/g, (digit) => String(arabicDigits.indexOf(digit)))
    .replace(/[۰-۹]/g, (digit) => String(persianDigits.indexOf(digit)))
    .replace(/\D/g, "")
    .replace(/^0+(?=\d)/, "")
    .slice(0, 9);
}

/** Error message for an amount, or null when it's usable. */
export function validateBudget(amount: number | null): string | null {
  if (amount === null || !Number.isFinite(amount) || amount <= 0) {
    return "اكتب ميزانيتك بالجنيه.";
  }
  if (amount < minBudgetAmount) {
    return `أقل ميزانية ${covertToArabicNumber(minBudgetAmount)} ج.م.`;
  }
  if (amount > maxBudgetAmount) {
    return `أعلى ميزانية ${covertToArabicNumber(maxBudgetAmount)} ج.م.`;
  }
  return null;
}

export function parseBudgetMode(value: unknown): BudgetMode | null {
  return value === "shabka" || value === "bullion" ? value : null;
}

export function parseBudgetAmount(value: unknown): number | null {
  if (typeof value !== "string") return null;
  const digits = normalizeAmountInput(value);
  return digits ? Number(digits) : null;
}

/** Whole pounds in Arabic digits («١٩٥٬١١٧»). */
export const formatPounds = (amount: number) =>
  covertToArabicNumber(Math.round(amount));

/** Grams with one decimal at most («٢٧٫٥»). */
export const formatGrams = (grams: number) =>
  covertToArabicNumber(Math.round(grams * 10) / 10);

const flatten = (categories: StorefrontCategory[]): StorefrontCategory[] =>
  categories.flatMap((category) => [
    category,
    ...flatten(category.children ?? []),
  ]);

/** Whole slug tokens only, so "ring" never matches "earrings" (plural "-s" allowed). */
function slugHasToken(slug: string, keyword: string) {
  const word = keyword.toLowerCase();
  return slug
    .toLowerCase()
    .split(/[-_]/)
    .some((token) => token === word || token === `${word}s`);
}

function findCategory(categories: StorefrontCategory[], keywords: string[]) {
  return (
    categories.find((category) =>
      keywords.some(
        (keyword) =>
          category.name.includes(keyword) || slugHasToken(category.slug, keyword),
      ),
    ) ?? null
  );
}

/** Matches the bullion category and each shabka piece type to GET /categories. */
export function resolveBudgetCategories(
  categories: StorefrontCategory[],
): IBudgetCategories {
  const all = flatten(categories);
  const bullion = findCategory(all, bullionCategoryKeywords);
  // Shabka never draws from the bullion category.
  const jewellery = all.filter((item) => item.slug !== bullion?.slug);
  const pieces: IBudgetPieceCategory[] = [];
  for (const type of [...shabkaPieceTypes].sort((a, b) => a.priority - b.priority)) {
    const category = findCategory(jewellery, type.keywords);
    const own = category && !pieces.some((p) => !p.searchTerm && p.categorySlug === category.slug);
    let slugs: string[];
    let searchTerm: string | null = null;
    if (own) {
      slugs = [category.slug];
    } else if (type.searchTerm && jewellery.length > 0) {
      // e.g. محبس: no category of its own, found by name in any jewellery category.
      slugs = jewellery.map((item) => item.slug);
      searchTerm = type.searchTerm;
    } else {
      continue;
    }
    const first = own ? category : jewellery[0];
    pieces.push({
      key: type.key,
      label: type.label,
      plural: type.plural,
      weight: type.weight,
      priority: type.priority,
      defaultSelected: type.defaultSelected,
      categorySlug: first.slug,
      categoryName: own ? category.name : type.plural,
      categorySlugs: slugs,
      searchTerm,
      excludeTerms: type.excludeTerms ?? [],
    });
  }
  return {
    bullion: bullion ? { slug: bullion.slug, name: bullion.name } : null,
    pieces,
  };
}

/**
 * First estimate of each piece's share, in priority order (the search then
 * rolls unspent money down, see services/budget.ts getShabkaSuggestions).
 */
export function splitBudget(
  budget: number,
  pieces: IBudgetPieceCategory[],
): { piece: IBudgetPieceCategory; share: number }[] {
  const ordered = [...pieces].sort((a, b) => a.priority - b.priority);
  const totalWeight = ordered.reduce((sum, piece) => sum + piece.weight, 0);
  if (totalWeight <= 0) return [];
  return ordered.map((piece) => ({
    piece,
    share: Math.floor((budget * piece.weight) / totalWeight),
  }));
}

export function pricePerGramFor(
  prices: BudgetGoldPrice[],
  karat: StorefrontKarat,
): number | null {
  return prices.find((item) => item.karat === karat)?.pricePerGram ?? null;
}

/** Gold value of a product at today's price (net grams × price per gram). */
export function goldValueOf(
  product: StorefrontProduct,
  prices: BudgetGoldPrice[],
): number | null {
  const perGram = pricePerGramFor(prices, product.karat);
  return perGram === null ? null : product.net_grams * perGram;
}

/** `/products` listing link with the same filters («شوف كل النتايج»). */
export function productsHref({
  priceMax,
  karats,
  categorySlug,
  search,
}: {
  priceMax: number;
  /** Empty = any karat. */
  karats: StorefrontKarat[];
  categorySlug: string | null;
  search?: string | null;
}) {
  const params = new URLSearchParams();
  if (search) params.set("q", search);
  params.set("price_max", String(Math.floor(priceMax)));
  for (const karat of karats) params.append("karat[]", String(karat));
  if (categorySlug) params.append("category[]", categorySlug);
  return `/products?${params.toString()}`;
}

export function budgetHref(mode: BudgetMode, amount: number) {
  return `/budget?mode=${mode}&amount=${Math.floor(amount)}`;
}

/** «قطعة واحدة / قطعتين / ٣ قطع / ١١ قطعة». */
export function piecesCount(count: number) {
  if (count === 1) return "قطعة واحدة";
  if (count === 2) return "قطعتين";
  return `${covertToArabicNumber(count)} ${count <= 10 ? "قطع" : "قطعة"}`;
}
