import { motion } from "framer-motion";
import ProductCard from "./ProductCard";
import ProductSkeleton from "./ProductSkeleton";
import { useProducts } from "@/hooks/useProducts";
import { mapBackendProductToUI } from "@/lib/api";
import { Loader2 } from "lucide-react";

export default function FeaturedProducts() {
  const { data, isLoading } = useProducts();
  const featured = data
    ?.filter((p) => p.is_featured)
    .map(mapBackendProductToUI) || [];

  if (isLoading || featured.length === 0) {
    return null;
  }

  return (
    <section id="featured" className="py-20 px-4">
      <div className="container mx-auto">
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="font-heading text-3xl md:text-4xl text-center mb-12 text-foreground"
        >
      <span className="gold-text">أحدث المنتجات</span>
        </motion.h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {featured.map((p, i) => (
            <ProductCard key={p.id} product={p} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
