import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";

export const useProduct = (id: string | undefined) => {
  return useQuery({
    queryKey: ["product", id],
    queryFn: () => (id ? api.products.getOne(id) : Promise.reject("No ID provided")),
    enabled: !!id,
    staleTime: 1000 * 60 * 10, // 10 minutes
    gcTime: 1000 * 60 * 30, // 30 minutes
  });
};
