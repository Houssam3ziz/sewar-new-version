import Products from "@/components/pages/products";

export default async function ProductsPage({
  searchParams,
}: PageProps<"/products">) {
  const params = await searchParams;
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
    />
  );
}
