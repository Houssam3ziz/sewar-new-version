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
  const pieces: IBudgetPieceCategory[] = [];
  for (const type of shabkaPieceTypes) {
    const category = findCategory(
      all.filter((item) => item.slug !== bullion?.slug),
      type.keywords,
    );
    if (!category || pieces.some((p) => p.categorySlug === category.slug)) {
      continue;
    }
    pieces.push({
      key: type.key,
      label: type.label,
      plural: type.plural,
      weight: type.weight,
      defaultSelected: type.defaultSelected,
      categorySlug: category.slug,
      categoryName: category.name,
    });
  }
  return {
    bullion: bullion ? { slug: bullion.slug, name: bullion.name } : null,
    pieces,
  };
}

/** Splits the budget over the selected pieces by their fixed weight. */
export function splitBudget(
  budget: number,
  pieces: IBudgetPieceCategory[],
): { piece: IBudgetPieceCategory; share: number }[] {
  const totalWeight = pieces.reduce((sum, piece) => sum + piece.weight, 0);
  if (totalWeight <= 0) return [];
  return pieces.map((piece) => ({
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
  karat,
  categorySlug,
}: {
  priceMax: number;
  karat: StorefrontKarat;
  categorySlug: string | null;
}) {
  const params = new URLSearchParams();
  params.set("price_max", String(Math.floor(priceMax)));
  params.append("karat[]", String(karat));
  if (categorySlug) params.append("category[]", categorySlug);
  return `/products?${params.toString()}`;
}

export function budgetHref(mode: BudgetMode, amount: number) {
  return `/budget?mode=${mode}&amount=${Math.floor(amount)}`;
}
