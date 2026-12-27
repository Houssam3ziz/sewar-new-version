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
  StorefrontHomeResponse,
  StorefrontKaratCard,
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

export async function getStorefrontCategories() {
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
}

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
export async function getStorefrontPages(): Promise<{ slug: string; title: string }[]> {
  try {
    const data = await fetchStorefront<{ pages?: unknown }>("pages");
    if (!Array.isArray(data?.pages)) return [];
    return data.pages.filter(
      (page): page is { slug: string; title: string } =>
        typeof page === "object" &&
        page !== null &&
        typeof (page as { slug?: unknown }).slug === "string" &&
        typeof (page as { title?: unknown }).title === "string",
    );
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

export async function getStorefrontKaratCards() {
  const response = await fetchStorefront<StorefrontHomeResponse>("home");
  const sections = response?.sections;
  if (!Array.isArray(sections)) return null;

  const section = sections.find((item) => item.type === "karats");
  if (!section) return null;

  const cards = section.config.karats;

  return {
    title: section.title,
    karats: Array.isArray(cards) ? cards.filter(isStorefrontKaratCard) : [],
  };
}
