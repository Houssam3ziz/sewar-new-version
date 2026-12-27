import type { Metadata } from "next";
import Categories from "@/components/pages/categories";
import type { StorefrontCategory } from "@/interfaces/services/storefront";
import { getStorefrontCategories } from "@/services/storefront";

export const metadata: Metadata = {
  title: "التصنيفات",
};

export default async function CategoriesPage() {
  let categories: StorefrontCategory[] = [];
  let hasError = false;

  try {
    categories = await getStorefrontCategories();
  } catch (error) {
    console.error("Failed to fetch categories:", error);
    hasError = true;
  }

  return <Categories categories={categories} hasError={hasError} />;
}
