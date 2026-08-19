import { useQuery, UseQueryOptions } from "@tanstack/react-query";
import { api, ProductQueryParams, BackendProduct, PaginatedResponse } from "@/lib/api";

export const useProducts = (params?: ProductQueryParams, options?: Partial<UseQueryOptions<PaginatedResponse<BackendProduct>>>) => {
  return useQuery({
    queryKey: ["products", params],
    queryFn: () => api.products.getAll(params),
    staleTime: 1000 * 60 * 10, // 10 minutes
    gcTime: 1000 * 60 * 30, // 30 minutes
    ...options,
  });
};
