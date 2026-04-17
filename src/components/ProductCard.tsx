import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ShoppingBag, Heart } from "lucide-react";
import type { Product } from "@/data/products";
import { getProductPrice } from "@/data/products";
import { useCartStore } from "@/store/cartStore";
import { useGoldPrices } from "@/hooks/useGoldPrices";
import { useFavoritesStore } from "@/store/favoritesStore";
import { logEvent } from "@/lib/analytics";

interface Props {
  product: Product;
  index?: number;
}

export default function ProductCard({ product, index = 0 }: Props) {
  const addItem = useCartStore((s) => s.addItem);
  const { toggleFavorite, itemIds } = useFavoritesStore();
  const isFavorite = itemIds.includes(product.id);
  const { data: prices } = useGoldPrices();
  const price = getProductPrice(product, prices?.perGram);
  const isOffer = product.isOnOffer && (product.discountPercentage || product.discountPrice);
  const originalPrice = isOffer ? getProductPrice({ ...product, isOnOffer: false, discountPrice: undefined }, prices?.perGram) : null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      className="group bg-card rounded-lg overflow-hidden border border-border hover:border-primary/40 transition-all duration-300 hover:shadow-lg will-change-transform"
    >
      <Link to={`/product/${product.id}`} className="block relative aspect-square overflow-hidden">
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          width={400}
          height={400}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute top-3 right-3 flex flex-col gap-2 items-end">
          <span className="bg-primary/90 text-primary-foreground text-xs px-2 py-1 rounded shadow-sm">
            {product.karat === '999' ? 'فضة 999' : `عيار ${product.karat.replace('K', '')}`}
          </span>
          {isOffer && (
            <span className="bg-red-500 text-white text-[10px] font-bold px-2 py-1 rounded shadow-sm animate-pulse">
              {product.discountPercentage ? `خصم ${product.discountPercentage}%` : "عرض خاص"}
            </span>
          )}
        </div>
        <button
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            toggleFavorite(product.id);
            logEvent("Interaction", "Toggle Favorite", product.name);
          }}
          className={`absolute top-3 left-3 p-2 rounded-full backdrop-blur-md border transition-all ${
            isFavorite 
              ? "bg-primary border-primary text-primary-foreground scale-110 shadow-lg" 
              : "bg-white/80 border-white/20 text-brown/70 hover:bg-white hover:text-primary hover:scale-110 shadow-md"
          }`}
          aria-label={isFavorite ? "إزالة من المفضلة" : "إضافة إلى المفضلة"}
        >
          <Heart className={`w-4 h-4 ${isFavorite ? "fill-current" : ""}`} />
        </button>
        {product.isLimitedStock && (
          <span className="absolute bottom-4 left-0 z-10 bg-orange-600 text-white font-bold px-2.5 py-1 rounded-r-lg text-[10px] shadow-lg backdrop-blur-md">
            كمية محدودة
          </span>
        )}
      </Link>

      <div className="p-4 space-y-2">
        <Link to={`/product/${product.id}`}>
          <h3 className="font-heading text-foreground text-lg leading-tight hover:text-primary transition-colors line-clamp-1">{product.name}</h3>
        </Link>
        <div className="flex items-center justify-between text-xs text-muted-foreground font-medium">
          <span>{product.weight} جرام</span>
          <span>{product.category}</span>
        </div>
        <div className="pt-2 flex flex-col gap-0.5">
          {originalPrice && (
            <span className="text-xs text-muted-foreground/60 line-through font-numbers">
              {originalPrice.toLocaleString("en-US")} ج.م
            </span>
          )}
          <div className="flex items-center justify-between">
            <span className="font-heading text-xl text-primary font-bold font-numbers">
              {price.toLocaleString("en-US")} ج.م
            </span>
            <button
              onClick={() => {
                addItem(product);
                logEvent("Ecommerce", "Add to Cart", product.name);
              }}
              className="gold-gradient p-2.5 rounded-xl text-cream hover:opacity-90 transition-opacity shadow-md"
              aria-label="أضف إلى السلة"
            >
              <ShoppingBag className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
