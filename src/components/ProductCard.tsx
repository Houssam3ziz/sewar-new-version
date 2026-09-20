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
      className="group bg-card rounded-lg overflow-hidden border border-border hover:border-primary/40 transition-all duration-300 hover:shadow-lg will-change-transform h-full flex flex-col"
    >
      <Link to={`/product/${product.id}`} className="block relative aspect-[4/5] overflow-hidden">
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          width={400}
          height={500}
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

      <div className="p-4 flex flex-col flex-1">
        <div className="space-y-1 mb-4 flex-1">
          <div className="flex items-center justify-between text-[11px] text-muted-foreground font-medium mb-1">
            <span>{product.category}</span>
            <span>{product.weight} جرام</span>
          </div>
          <Link to={`/product/${product.id}`} className="block">
            <h3 className="font-heading text-foreground text-base leading-snug hover:text-primary transition-colors line-clamp-2 min-h-[2.5rem]">{product.name}</h3>
          </Link>
        </div>
        
        <div className="pt-2 border-t border-border/40">
          <div className="flex flex-col">
            {originalPrice && (
              <span className="text-[11px] text-muted-foreground/60 line-through font-numbers">
                {originalPrice.toLocaleString("en-US")} ج.م
              </span>
            )}
            <div className="flex items-center justify-between gap-2">
              <span className="font-heading text-lg text-primary font-bold font-numbers whitespace-nowrap">
                {price.toLocaleString("en-US")} ج.م
              </span>
              <button
                onClick={() => {
                  addItem(product);
                  logEvent("Ecommerce", "Add to Cart", product.name);
                }}
                className="gold-gradient p-2 rounded-lg text-cream hover:opacity-90 transition-opacity shadow-md shrink-0"
                aria-label="أضف إلى السلة"
              >
                <ShoppingBag className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
