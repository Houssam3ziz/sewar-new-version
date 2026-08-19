import { useFavoritesStore } from "@/store/favoritesStore";
import { getProductPrice } from "@/data/products";
import ProductCard from "@/components/ProductCard";
import ProductSkeleton from "@/components/ProductSkeleton";
import { motion, AnimatePresence } from "framer-motion";
import { Heart, Loader2 } from "lucide-react";
import { Link } from "react-router-dom";
import { useProducts } from "@/hooks/useProducts";
import { useMemo } from "react";
import { mapBackendProductToUI } from "@/lib/api";
import { Helmet } from "react-helmet-async";

export default function Favorites() {
  const { itemIds } = useFavoritesStore();
  const { data: productsData, isLoading } = useProducts(
    { page_size: 1000 }, 
    { enabled: itemIds.length > 0 }
  );
  
  const favoriteProducts = useMemo(() => {
    if (!productsData) return [];
    // Filter on client side because backend might not support id__in
    return productsData.results
      .filter(p => itemIds.includes(p.id.toString()))
      .map(mapBackendProductToUI);
  }, [productsData, itemIds]);

  if (isLoading) {
    return (
      <div className="min-h-screen pt-24 pb-20 px-4 md:px-8 relative bg-background">
        <div className="container mx-auto">
          <div className="h-16 w-64 bg-muted animate-pulse rounded-2xl mx-auto mb-16" />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {[...Array(4)].map((_, i) => (
              <ProductSkeleton key={i} index={i} />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-24 pb-20 px-4 md:px-8 relative overflow-hidden bg-background" dir="rtl">
      <Helmet>
        <title>المفضلة | مجوهرات سوار للذهب</title>
        <meta name="robots" content="noindex,nofollow" />
      </Helmet>

      {/* Decorative Background Elements */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/5 blur-[120px] rounded-full pointer-events-none -translate-y-1/2"></div>
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-primary/5 blur-[100px] rounded-full pointer-events-none translate-y-1/2"></div>

      <div className="container mx-auto relative z-10">
        <div className="flex flex-col items-center mb-12 text-center">
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", damping: 15 }}
            className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4 border border-primary/20 backdrop-blur-sm"
          >
            <Heart className="w-8 h-8 text-primary fill-primary/20" />
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl md:text-5xl lg:text-6xl font-heading mb-4 tracking-tight"
          >
            <span className="gold-text">قائمة</span> المفضلة
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-muted-foreground max-w-lg text-lg"
          >
            احتفظ بمجموعة مختارة من أرقى المجوهرات التي تعكس ذوقك الرفيع
          </motion.p>
        </div>

        {favoriteProducts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            <AnimatePresence>
              {favoriteProducts.map((product, idx) => (
                <motion.div
                  key={product.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ delay: idx * 0.1 }}
                  layout
                >
                  <ProductCard product={product} index={idx} />
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-2xl mx-auto text-center py-16 px-6 md:py-24 md:px-8 bg-white/40 backdrop-blur-xl rounded-[2rem] md:rounded-[2.5rem] border border-white/50 shadow-2xl relative overflow-hidden group"
          >
            {/* Subtle inner pattern/glow */}
            <div className="absolute inset-0 bg-gold-gradient opacity-[0.03] group-hover:opacity-[0.05] transition-opacity"></div>
            
            <motion.div
              animate={{ 
                y: [0, -10, 0],
              }}
              transition={{ 
                duration: 4, 
                repeat: Infinity,
                ease: "easeInOut" 
              }}
              className="relative"
            >
              <Heart className="w-16 h-16 md:w-24 md:h-24 text-primary/20 mx-auto mb-6 md:mb-8" />
            </motion.div>
            
            <h2 className="text-xl md:text-2xl font-heading text-foreground mb-4">لا توجد منتجات محفوظة</h2>
            <p className="text-muted-foreground mb-8 md:mb-10 text-base md:text-lg leading-relaxed">
              ابدأ بإضافة قطعك المفضلة إلى هذه القائمة لتتمكن من العودة إليها لاحقاً واقتنائها في الوقت المناسب
            </p>
            
            <Link
              to="/products"
              className="gold-gradient text-cream px-8 md:px-12 py-3 md:py-4 rounded-xl font-bold hover:opacity-90 transition-all inline-block shadow-lg hover:shadow-xl hover:-translate-y-1 transform font-heading text-base md:text-lg"
            >
              اكتشف مجموعتنا الآن
            </Link>
          </motion.div>
        )}
      </div>
    </div>
  );
}
