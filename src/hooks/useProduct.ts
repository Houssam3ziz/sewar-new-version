import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";

export const useProduct = (id: string | undefined) => {
  return useQuery({
    queryKey: ["product", id],
    queryFn: () => (id ? api.products.getOne(id) : Promise.reject("No ID provided")),
    enabled: !!id,
  });
};
