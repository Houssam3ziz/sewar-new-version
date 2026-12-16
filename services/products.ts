import AxiosConfig from "@/config/axios";
import { getStorefrontApiClient } from "@/config/storefrontApiClient";
import type {
  Iproducts,
  StorefrontProductsParams,
} from "@/interfaces/services/products";
import type { StorefrontProductsResponse } from "@/interfaces/services/storefront";

const axios = AxiosConfig();

export const getProducts = async (params: Iproducts) => {
  const cleanParams = Object.fromEntries(
    Object.entries(params).filter(
      ([_, value]) => value !== undefined && value !== "" && value !== null,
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
