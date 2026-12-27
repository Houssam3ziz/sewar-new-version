import { getStorefrontApiClient } from "@/config/storefrontApiClient";

export const getCategories = async () => {
  const res = await getStorefrontApiClient().get("categories");
  return res.data;
};
