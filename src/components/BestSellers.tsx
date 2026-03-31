import { motion } from "framer-motion";
import ProductCard from "./ProductCard";
import { useProducts } from "@/hooks/useProducts";
import { mapBackendProductToUI } from "@/lib/api";
import { Loader2 } from "lucide-react";

export default function BestSellers() {
  const { data, isLoading } = useProducts();
  const bestSellers = data
    ?.filter((p) => p.is_best_seller)
    .map(mapBackendProductToUI) || [];

  if (isLoading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="w-10 h-10 animate-spin text-gold" />
      </div>
    );
  }

  return (
    <section id="best-sellers" className="py-20 px-4 bg-muted">
      <div className="container mx-auto">
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="font-heading text-3xl md:text-4xl text-center mb-12 text-foreground"
        >
          الأكثر <span className="gold-text">مبيعاً</span>
        </motion.h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {bestSellers.map((p, i) => (
            <ProductCard key={p.id} product={p} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
