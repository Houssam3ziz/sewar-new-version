import { isAxiosError } from "axios";
import AxiosConfig from "@/config/axios";
import {
  getStorefrontApiClient,
  StorefrontApiError,
} from "@/config/storefrontApiClient";
import { getStorefrontProducts } from "@/services/products";
import type { ProductDetail, StorefrontPage } from "@/interfaces/services/webApi";
import type {
  StorefrontCategoriesResponse,
  StorefrontHomeResponse,
  StorefrontKaratCard,
} from "@/interfaces/services/storefront";

const axios = AxiosConfig();

async function fetchStorefront<T>(path: string): Promise<T | null> {
  try {
    const response = await axios.get<T>(path, {
      headers: { Accept: "application/json" },
    });
    return response.data;
  } catch (error) {
    if (isAxiosError(error) && error.response?.status === 404) {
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
