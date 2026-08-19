import { useProducts } from "@/hooks/useProducts";
import { mapBackendProductToUI } from "@/lib/api";
import ProductCarousel from "./ProductCarousel";

export default function FeaturedProducts() {
  const { data, isLoading } = useProducts({ is_featured: true });
  const featured = data
    ?.results.map(mapBackendProductToUI) || [];

  if (isLoading || featured.length === 0) {
    return null;
  }

  return (
    <ProductCarousel 
      id="featured"
      products={featured} 
      title={<><span className="gold-text">أحدث المنتجات</span></>} 
    />
  );
}
