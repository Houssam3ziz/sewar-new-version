import { useProducts } from "@/hooks/useProducts";
import { mapBackendProductToUI } from "@/lib/api";
import ProductCarousel from "./ProductCarousel";

export default function BestSellers() {
  const { data, isLoading } = useProducts({ is_best_seller: true });
  const bestSellers = data
    ?.results.map(mapBackendProductToUI) || [];

  if (isLoading || bestSellers.length === 0) {
    return null;
  }

  return (
    <ProductCarousel 
      id="best-sellers"
      products={bestSellers} 
      title={<>الأكثر <span className="gold-text">مبيعاً</span></>} 
      className="bg-muted/50"
    />
  );
}
