import { StorefrontApiError } from "@/config/storefrontApiClient";
import type {
  BudgetGoldPrices,
  BullionQuery,
  BullionResult,
  ShabkaQuery,
  ShabkaResult,
} from "@/interfaces/budget";
import type {
  StorefrontKarat,
  StorefrontProduct,
  StorefrontProductsResponse,
} from "@/interfaces/services/storefront";
import { getGoldPrice } from "@/services/goldPrice";
import { getStorefrontProducts } from "@/services/products";

const shapeError = () =>
  new StorefrontApiError({
    message: "البيانات اللي وصلت من السيرفر مش مظبوطة. جرّب تاني.",
  });

function assertProductsResponse(
  data: StorefrontProductsResponse,
): StorefrontProductsResponse {
  if (!data || !Array.isArray(data.products)) throw shapeError();
  return data;
}

const priced = (products: StorefrontProduct[]) =>
  products.filter(
    (product): product is StorefrontProduct & { price: number } =>
      typeof product.price === "number" && product.price > 0,
  );

/** GET /gold-prices (WEB-API §10.1) — live price per gram per karat. */
export async function getBudgetGoldPrices(): Promise<BudgetGoldPrices> {
  const data = await getGoldPrice();
  if (!data || !Array.isArray(data.karats)) throw shapeError();
  return {
    prices: data.karats
      .filter(
        (item): item is typeof item & { price_per_gram: number } =>
          typeof item.price_per_gram === "number" && item.price_per_gram > 0,
      )
      .map((item) => ({ karat: item.karat, pricePerGram: item.price_per_gram })),
    updatedAt: data.updated_at ?? null,
    isStale: Boolean(data.is_stale),
  };
}

/**
 * GET /products (WEB-API §10.2) with `price_max`, `karat[]`, optional
 * `category[]` and `weight_min` — products that fit an amount.
 */
async function getProductsUnder({
  priceMax,
  karats,
  categorySlug,
  categorySlugs,
  search,
  minWeight,
  sort,
  perPage,
}: {
  priceMax: number;
  /** Empty = any karat. */
  karats: StorefrontKarat[];
  categorySlug: string | null;
  categorySlugs?: string[];
  /** GET /products `q` (name search). */
  search?: string | null;
  minWeight?: number | null;
  sort: "price_desc" | "weight_desc";
  perPage: number;
}) {
  const categories = categorySlugs?.length ? categorySlugs : categorySlug ? [categorySlug] : [];
  const data = await getStorefrontProducts({
    price_max: Math.floor(priceMax),
    ...(karats.length > 0 ? { karat: karats } : {}),
    ...(categories.length ? { category: categories } : {}),
    ...(search ? { q: search } : {}),
    ...(minWeight ? { weight_min: minWeight } : {}),
    sort,
    page: 1,
    per_page: perPage,
  });
  return assertProductsResponse(data);
}

/**
 * Bullion tab — GET /products under the budget (most expensive first) and a
 * greedy combination of real bars: take the biggest bar that fits, then look
 * again with what's left (up to 5 bars).
 */
export async function getBullionSuggestions(
  query: BullionQuery,
): Promise<BullionResult> {
  const first = await getProductsUnder({
    priceMax: query.budget,
    karats: [query.karat],
    categorySlug: query.categorySlug,
    minWeight: query.minWeight,
    sort: "price_desc",
    perPage: 48,
  });
  const products = priced(first.products);
  const combination: StorefrontProduct[] = [];
  const used = new Set<number>();
  let remaining = query.budget;
  let candidates = products;

  for (let step = 0; step < 5; step += 1) {
    const next = candidates.find(
      (product) => !used.has(product.id) && (product.price ?? 0) <= remaining,
    );
    if (!next || next.price === null) break;
    combination.push(next);
    used.add(next.id);
    remaining -= next.price;
    if (remaining < 1 || step === 4) break;
    const more = await getProductsUnder({
      priceMax: remaining,
      karats: [query.karat],
      categorySlug: query.categorySlug,
      minWeight: query.minWeight,
      sort: "price_desc",
      perPage: combination.length + 1,
    });
    candidates = priced(more.products);
  }

  return {
    combination,
    // One card per distinct bar (same name and weight listed many times).
    products: products
      .filter(
        (product, index) =>
          products.findIndex(
            (other) =>
              other.name === product.name &&
              other.gross_grams === product.gross_grams,
          ) === index,
      )
      .slice(0, 8),
    total: first.meta?.total ?? products.length,
    pricesAt: first.prices_at ?? null,
  };
}

/**
 * Shabka tab — one GET /products per piece type with `category[]` and
 * `price_max` = that piece's share of the budget, top 3 in `priority` order.
 */
export async function getShabkaSuggestions(
  query: ShabkaQuery,
): Promise<ShabkaResult> {
  // Priority order: «خاتم أو دبلة», then «محبس», then the rest. Each piece gets its
  // weight's share of what's LEFT; what its best pick doesn't spend rolls down.
  const ordered = [...query.pieces].sort((a, b) => a.piece.priority - b.piece.priority);
  let remaining = query.budget;
  let weightLeft = ordered.reduce((sum, { piece }) => sum + piece.weight, 0);
  let pricesAt: string | null = null;
  const pieces: ShabkaResult["pieces"] = [];

  for (const { piece, karats: pieceKarats } of ordered) {
    const karats = pieceKarats?.length ? pieceKarats : query.karats;
    const share = weightLeft > 0 ? Math.floor((remaining * piece.weight) / weightLeft) : 0;
    weightLeft -= piece.weight;
    const ask = (searchKarats: StorefrontKarat[]) =>
      getProductsUnder({
        priceMax: share,
        karats: searchKarats,
        categorySlug: piece.categorySlug,
        categorySlugs: piece.categorySlugs,
        search: piece.searchTerm,
        sort: query.priority,
        perPage: piece.excludeTerms.length > 0 ? 8 : 3,
      });
    let response = await ask(karats);
    let products = excluding(priced(response.products), piece.excludeTerms);
    let anyKarat = false;
    if (products.length === 0 && share > 0) {
      // Nothing at the chosen karat (e.g. محابس are 18K): show the closest fit in any karat.
      response = await ask([]);
      products = excluding(priced(response.products), piece.excludeTerms);
      anyKarat = products.length > 0;
    }
    pricesAt ??= response.prices_at ?? null;
    products = products.slice(0, 3);
    remaining -= products[0]?.price ?? 0;
    pieces.push({ piece, share, products, total: response.meta?.total ?? 0, karats, anyKarat });
  }

  return { pieces, pricesAt };
}

function excluding<T extends { name: string }>(products: T[], terms: string[]): T[] {
  return terms.length === 0
    ? products
    : products.filter((product) => !terms.some((term) => product.name.includes(term)));
}
