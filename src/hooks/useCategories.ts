import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";

export const useCategories = () => {
  return useQuery({
    queryKey: ["categories"],
    queryFn: () => api.categories.getAll(),
    select: (data) => data.filter((cat) => !cat.is_hidden),
  });
};
