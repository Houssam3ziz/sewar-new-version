import { unstable_cache } from "next/cache";
import { cache } from "react";
import {
  getStorefrontApiClient,
  StorefrontApiError,
} from "@/config/storefrontApiClient";
import { getStorefrontProducts } from "@/services/products";
import type {
  FeaturedProductsSection,
  HomeSection,
  ProductDetail,
  StorefrontPage,
} from "@/interfaces/services/webApi";
import type {
  StorefrontCategoriesResponse,
  StorefrontKaratCard,
  CatalogFacetsSummary,
  HomeCta,
  HomeFormulaSample,
  HomeHero,
  HomeLink,
  HomePromo,
  StorefrontKarat,
} from "@/interfaces/services/storefront";

async function fetchStorefront<T>(path: string): Promise<T | null> {
  try {
    const response = await getStorefrontApiClient().get<T>(path);
    return response.data;
  } catch (error) {
    if (error instanceof StorefrontApiError && error.status === 404) {
      console.warn(`Storefront endpoint "${path}" was not found.`);
      return null;
    }

    throw error;
  }
}

/** GET /categories — wrapped in React `cache()` so the footer and pages share one request per render. */
export const getStorefrontCategories = cache(async () => {
  try {
    const response =
      await getStorefrontApiClient().get<StorefrontCategoriesResponse>(
        "categories",
      );
    return Array.isArray(response.data.categories)
      ? response.data.categories
      : [];
  } catch (error) {
    if (error instanceof StorefrontApiError && error.status === 404) {
      console.warn('Storefront endpoint "categories" was not found.');
      return [];
    }

    throw error;
  }
});

export async function getNewestStorefrontProducts() {
  const response = await getStorefrontProducts({
    sort: "newest",
    page: 1,
    per_page: 4,
  });
  return response.products;
}

export async function getStorefrontProductDetail(
  slug: string,
): Promise<ProductDetail> {
  const response = await getStorefrontApiClient().get<{
    product: ProductDetail;
    server_time: string;
  }>(`products/${encodeURIComponent(slug)}`);

  return response.data.product;
}

/** GET /pages — published CMS pages `{slug, title}` (WEB-API §10.1). Empty on any failure: links just hide. */
async function fetchStorefrontPages(): Promise<{ slug: string; title: string }[]> {
  const data = await fetchStorefront<{ pages?: unknown }>("pages");
  if (!Array.isArray(data?.pages)) return [];
  return data.pages.filter(
      (page): page is { slug: string; title: string } =>
        typeof page === "object" &&
        page !== null &&
        typeof (page as { slug?: unknown }).slug === "string" &&
        typeof (page as { title?: unknown }).title === "string",
    );
}

/** Cached like GET /store (services/store.ts); failures aren't cached. */
const getCachedStorefrontPages = unstable_cache(
  fetchStorefrontPages,
  [
    "storefront-pages",
    process.env.NEXT_PUBLIC_BASE_URL ?? "",
    process.env.NEXT_PUBLIC_STORE_HANDLE ?? "",
  ],
  { revalidate: 300 },
);

/** The root layout reads it on every page; empty on failure so the links just hide. */
export async function getStorefrontPages(): Promise<{ slug: string; title: string }[]> {
  try {
    return await getCachedStorefrontPages();
  } catch (error) {
    console.error("Failed to load storefront pages:", error);
    return [];
  }
}

export async function getStorefrontPage(
  slug: string,
): Promise<StorefrontPage | null> {
  try {
    const response = await getStorefrontApiClient().get<{
      page: StorefrontPage;
      server_time: string;
    }>(`pages/${encodeURIComponent(slug)}`);

    return response.data.page;
  } catch (error) {
    if (error instanceof StorefrontApiError && error.status === 404) {
      console.warn(`Storefront page "${slug}" was not found.`);
      return null;
    }

    throw error;
  }
}

function isStorefrontKaratCard(value: unknown): value is StorefrontKaratCard {
  if (typeof value !== "object" || value === null) return false;

  const card = value as Partial<StorefrontKaratCard>;
  return (
    (card.karat === 18 || card.karat === 21 || card.karat === 24) &&
    typeof card.product_count === "number" &&
    (card.price_per_gram === null || typeof card.price_per_gram === "number") &&
    (card.tagline === undefined ||
      card.tagline === null ||
      typeof card.tagline === "string") &&
    (card.highlight === undefined ||
      card.highlight === null ||
      typeof card.highlight === "string")
  );
}

function isHomeSection(value: unknown): value is HomeSection {
  if (typeof value !== "object" || value === null) return false;

  const section = value as Partial<HomeSection>;
  return (
    typeof section.type === "string" &&
    typeof section.id === "number" &&
    typeof section.config === "object" &&
    section.config !== null
  );
}

/** GET /home — the home sections in the store's order (WEB-API § GET /home); `[]` when the endpoint is missing. */
export async function getHomeSections(): Promise<HomeSection[]> {
  const response = await fetchStorefront<{ sections: unknown }>("home");
  if (!response) return [];

  if (!Array.isArray(response.sections)) {
    throw new StorefrontApiError({
      message: "الصفحة الرئيسية رجعت بيانات مش مفهومة.",
      responseBody: response,
    });
  }

  return response.sections.filter(isHomeSection);
}

/** The `featured_products` sections of GET /home («منتجات مختارة», FRONTEND-CHANGES-2026-12-24), empty ones left out. */
export function getFeaturedProductsSections(
  sections: HomeSection[],
): FeaturedProductsSection[] {
  return sections.flatMap((section) => {
    if (section.type !== "featured_products") return [];

    const { products, subtitle } = section.config;
    const cards = Array.isArray(products)
      ? products.filter(
          (product): product is FeaturedProductsSection["config"]["products"][number] =>
            typeof product === "object" &&
            product !== null &&
            typeof (product as { id?: unknown }).id === "number",
        )
      : [];
    if (cards.length === 0) return [];

    return [
      {
        ...section,
        type: "featured_products" as const,
        config: {
          products: cards,
          ...(typeof subtitle === "string" && subtitle.trim()
            ? { subtitle }
            : {}),
        },
      },
    ];
  });
}

/** GET /home `karats` section (shares the cached GET /home), or null when the store has none. */
export async function getStorefrontKaratCards() {
  const sections = await getHomeSectionsOnce();
  const section = sections.find((item) => item.type === "karats");
  if (!section) return null;

  const cards = section.config.karats;

  return {
    title: section.title,
    karats: Array.isArray(cards) ? cards.filter(isStorefrontKaratCard) : [],
  };
}

/** GET /home once per server render: several home sections read it. */
export const getHomeSectionsOnce = cache(getHomeSections);

/** GET /home, or `[]` when it fails: optional home sections fall back to their static/derived design. */
async function readHomeSections(): Promise<HomeSection[]> {
  try {
    return await getHomeSectionsOnce();
  } catch (error) {
    console.error("Failed to fetch home sections:", error);
    return [];
  }
}

function text(value: unknown): string | null {
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

function finiteNumber(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function readHomeLink(value: unknown): HomeLink | null {
  if (typeof value !== "object" || value === null) return null;
  const link = value as { type?: unknown; target?: unknown; query?: unknown };
  if (link.type === "listing") {
    return {
      type: "listing",
      query:
        typeof link.query === "object" && link.query !== null && !Array.isArray(link.query)
          ? (link.query as Record<string, unknown>)
          : {},
    };
  }
  if (
    (link.type === "category" || link.type === "product" || link.type === "page" || link.type === "url") &&
    text(link.target)
  ) {
    return { type: link.type, target: text(link.target)! };
  }
  return null;
}

function readCta(value: unknown): HomeCta | null {
  if (typeof value !== "object" || value === null) return null;
  const cta = value as { label?: unknown; link?: unknown };
  const label = text(cta.label);
  return label ? { label, link: readHomeLink(cta.link) } : null;
}

/** GET /home `hero` section (WEB-API §10.1 GET /home), or null when the store has none. */
export async function getHomeHero(): Promise<HomeHero | null> {
  const section = (await readHomeSections()).find((item) => item.type === "hero");
  if (!section) return null;

  const config = section.config;
  const rawVideo = config.video as { url?: unknown; mime?: unknown; poster?: unknown } | undefined;
  const video =
    config.background === "video" && rawVideo && text(rawVideo.url)
      ? { url: text(rawVideo.url)!, mime: text(rawVideo.mime) ?? "video/mp4", poster: text(rawVideo.poster) }
      : null;

  return {
    headline: text(config.headline) ?? text(section.title),
    subtitle: text(config.subtitle),
    image: text(config.image),
    video,
    showKaratPrices: config.show_karat_prices !== false,
    ctas: Array.isArray(config.ctas)
      ? config.ctas.map(readCta).filter((cta): cta is HomeCta => cta !== null)
      : [],
  };
}

/** GET /home `promo` section (badge, title, body, cta), or null when the store has none. */
export async function getHomePromo(): Promise<HomePromo | null> {
  const section = (await readHomeSections()).find((item) => item.type === "promo");
  const title = section ? text(section.config.title) ?? text(section.title) : null;
  if (!section || !title) return null;

  return {
    badge: text(section.config.badge),
    title,
    body: text(section.config.body),
    cta: readCta(section.config.cta),
  };
}

/** GET /home `formula` section's sample piece, or null when the store has none. */
export async function getHomeFormulaSample(): Promise<HomeFormulaSample | null> {
  const section = (await readHomeSections()).find((item) => item.type === "formula");
  const sample = section?.config.sample as Record<string, unknown> | undefined;
  if (!sample) return null;

  const karat = sample.karat;
  const grams = finiteNumber(sample.grams);
  if ((karat !== 18 && karat !== 21 && karat !== 24) || grams === null) return null;

  return {
    karat,
    grams,
    price_per_gram: finiteNumber(sample.price_per_gram),
    making_per_gram: finiteNumber(sample.making_per_gram),
  };
}

/** GET /products?per_page=1 — catalog-wide facets (WEB-API §10.2): karat counts and the making-discount count. */
export const getCatalogFacetsSummary = cache(async (): Promise<CatalogFacetsSummary> => {
  const response = await getStorefrontProducts({ page: 1, per_page: 1 });
  const facets = response?.facets;
  if (!facets || !Array.isArray(facets.karats)) {
    throw new StorefrontApiError({
      message: "بيانات المنتجات رجعت بشكل مش مفهوم.",
      responseBody: response,
    });
  }

  const karatCounts: Partial<Record<StorefrontKarat, number>> = {};
  for (const item of facets.karats) {
    if ((item.karat === 18 || item.karat === 21 || item.karat === 24) && typeof item.count === "number") {
      karatCounts[item.karat] = item.count;
    }
  }

  return {
    karatCounts,
    makingDiscountCount: finiteNumber(facets.flags?.has_making_discount) ?? 0,
  };
});
