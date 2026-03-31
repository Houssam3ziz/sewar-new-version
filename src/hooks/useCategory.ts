import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";

export const useCategory = (slug: string | undefined) => {
  return useQuery({
    queryKey: ["category", slug],
    queryFn: () => (slug ? api.categories.getOne(slug) : Promise.reject("No slug provided")),
    enabled: !!slug,
  });
};
