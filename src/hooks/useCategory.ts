import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";

export const useCategory = (slug: string | undefined) => {
  return useQuery({
    queryKey: ["category", slug],
    queryFn: async () => {
      if (!slug) throw new Error("No slug provided");
      const category = await api.categories.getOne(slug);
      if (category.is_hidden) {
        throw new Error("Category is hidden");
      }
      return category;
    },
    enabled: !!slug,
  });
};
