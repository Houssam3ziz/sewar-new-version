import { unstable_cache } from "next/cache";
import {
  getStorefrontApiClient,
  StorefrontApiError,
} from "@/config/storefrontApiClient";
import type {
  StoreBranch,
  StoreConfig,
  StoreResponse,
} from "@/interfaces/services/webApi";

function isStoreResponse(value: unknown): value is StoreResponse {
  if (typeof value !== "object" || value === null) return false;

  const response = value as Partial<StoreResponse>;
  return (
    typeof response.server_time === "string" &&
    typeof response.store === "object" &&
    response.store !== null
  );
}

/** GET /store — `store` plus its sibling `stores[]` (branches with pickup notices). */
async function fetchStore(): Promise<{ store: StoreConfig; stores: StoreBranch[] }> {
  try {
    const response =
      await getStorefrontApiClient().get<StoreResponse>("store");

    if (!isStoreResponse(response.data)) {
      throw new StorefrontApiError({
        message: "Storefront API returned an invalid store response.",
        status: response.status,
        responseBody: response.data,
      });
    }

    return {
      store: response.data.store,
      stores: Array.isArray(response.data.stores) ? response.data.stores : [],
    };
  } catch (error) {
    if (error instanceof StorefrontApiError) throw error;

    throw new StorefrontApiError({
      message:
        error instanceof Error ? error.message : "Failed to fetch store config.",
    });
  }
}

const getCachedStore = unstable_cache(
  fetchStore,
  [
    "store-config-v2",
    process.env.NEXT_PUBLIC_BASE_URL ?? "",
    process.env.NEXT_PUBLIC_STORE_HANDLE ?? "",
  ],
  { revalidate: 300 },
);

export async function getStore(): Promise<StoreConfig> {
  return (await getCachedStore()).store;
}

export async function getStoreBranchesOrNull(): Promise<StoreBranch[] | null> {
  try {
    return (await getCachedStore()).stores;
  } catch (error) {
    console.error("Failed to load store branches:", error);
    return null;
  }
}

export async function getStoreOrNull(): Promise<StoreConfig | null> {
  try {
    return await getStore();
  } catch (error) {
    console.error("Failed to load store configuration:", error);
    return null;
  }
}
