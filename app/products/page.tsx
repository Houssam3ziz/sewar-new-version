import Products from "@/components/pages/products";
import { getStoreOrNull } from "@/services/store";

export default async function ProductsPage({
  searchParams,
}: PageProps<"/products">) {
  const params = await searchParams;
  const store = await getStoreOrNull();
  const selectedCategory = params["category[]"] ?? params.category;

  return (
    <Products
      key={
        Array.isArray(selectedCategory)
          ? selectedCategory[0]
          : selectedCategory
      }
      initialCategory={
        Array.isArray(selectedCategory)
          ? selectedCategory[0]
          : selectedCategory
      }
      wishlistEnabled={store?.features?.wishlist ?? false}
    />
  );
}
