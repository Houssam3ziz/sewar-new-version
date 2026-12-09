import { cache } from "react";
import { fetchJsonSafe } from "@/lib/api/fetchJsonSafe";
import { ICategory } from "@/interfaces/services/category";

const CATEGORIES_REVALIDATE_SECONDS = 3_600;

/** Store categories, or an empty list when the API is unavailable. */
export const getCategories = cache(async (): Promise<ICategory[]> => {
  const categories = await fetchJsonSafe<ICategory[]>("/categories", {
    next: { revalidate: CATEGORIES_REVALIDATE_SECONDS },
  });

  return Array.isArray(categories) ? categories : [];
});
