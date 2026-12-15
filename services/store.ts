import {
  getStorefrontApiClient,
  StorefrontApiError,
} from "@/config/storefrontApiClient";
import type { StoreConfig, StoreResponse } from "@/interfaces/services/webApi";

function isStoreResponse(value: unknown): value is StoreResponse {
  if (typeof value !== "object" || value === null) return false;

  const response = value as Partial<StoreResponse>;
  return (
    typeof response.server_time === "string" &&
    typeof response.store === "object" &&
    response.store !== null
  );
}

export async function getStore(): Promise<StoreConfig> {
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

    return response.data.store;
  } catch (error) {
    if (error instanceof StorefrontApiError) throw error;

    throw new StorefrontApiError({
      message:
        error instanceof Error ? error.message : "Failed to fetch store config.",
    });
  }
}
