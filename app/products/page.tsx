import Products from "@/components/pages/products";
import { Skeleton } from "@/components/ui/skeleton";
import { getStoreOrNull } from "@/services/store";
import { Suspense } from "react";

export default async function ProductsPage({
}: PageProps<"/products">) {
  const store = await getStoreOrNull();

  return (
    <Suspense
      fallback={
        <div className="grid grid-cols-2 gap-5 px-20 py-8 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="min-h-87 w-full" />
          ))}
        </div>
      }>
      <Products wishlistEnabled={store?.features?.wishlist ?? false} />
    </Suspense>
  );
}
