import AxiosConfig from "@/config/axios";
import { getStorefrontApiClient } from "@/config/storefrontApiClient";
import type {
  Iproducts,
  StorefrontProductsParams,
} from "@/interfaces/services/products";
import type { StorefrontProductsResponse } from "@/interfaces/services/storefront";
import type { StorefrontSearchSuggestResponse } from "@/interfaces/services/storefront";

const axios = AxiosConfig();

export const getProducts = async (params: Iproducts) => {
  const cleanParams = Object.fromEntries(
    Object.entries(params).filter(
      ([, value]) => value !== undefined && value !== "" && value !== null,
    ),
  );
  const res = await axios.get(`/products`, {
    params: cleanParams,
  });
  return res.data;
};

export const getStorefrontProducts = async (
  params: StorefrontProductsParams,
): Promise<StorefrontProductsResponse> => {
  const res = await getStorefrontApiClient().get<StorefrontProductsResponse>(
    "products",
    { params },
  );
  return res.data;
};

export const getStorefrontSearchResults = async (
  query: string,
  params: StorefrontProductsParams,
  signal?: AbortSignal,
): Promise<StorefrontProductsResponse> => {
  const res = await getStorefrontApiClient().get<StorefrontProductsResponse>(
    "search",
    { params: { q: query, ...params }, signal },
  );
  return res.data;
};

export const getStorefrontSearchSuggestions = async (
  query: string,
  signal?: AbortSignal,
): Promise<StorefrontSearchSuggestResponse> => {
  const res = await getStorefrontApiClient().get<StorefrontSearchSuggestResponse>(
    "search/suggest",
    { params: { q: query }, signal },
  );
  return res.data;
};
