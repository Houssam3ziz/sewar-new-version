import { useQuery } from "@tanstack/react-query";
import { api, ProductQueryParams } from "@/lib/api";

export const useProducts = (params?: ProductQueryParams) => {
  return useQuery({
    queryKey: ["products", params],
    queryFn: () => api.products.getAll(params),
  });
};
