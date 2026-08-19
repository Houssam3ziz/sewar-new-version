import { useState, useEffect, useRef, useMemo } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowRight, ShoppingBag, ShieldCheck, Truck, RefreshCcw, ZoomIn, Heart, Loader2 } from "lucide-react";
import { getProductPrice } from "@/data/products";
import { useCartStore } from "@/store/cartStore";
import { useGoldPrices } from "@/hooks/useGoldPrices";
import { useFavoritesStore } from "@/store/favoritesStore";
import { useProduct } from "@/hooks/useProduct";
import { mapBackendProductToUI } from "@/lib/api";
import { motion, AnimatePresence } from "framer-motion";
import { Helmet } from "react-helmet-async";
import NotFound from "./NotFound";

const ZOOM = 2;

export default function ProductDetails() {
  const { id } = useParams();
  const { data, isLoading } = useProduct(id);
  const product = useMemo(() => data ? mapBackendProductToUI(data) : null, [data]);

  const [selectedImage, setSelectedImage] = useState<string>("");
  const [isZooming, setIsZooming] = useState(false);
  const [lensPos, setLensPos] = useState({ x: 0, y: 0 });
  const [selectedWeight, setSelectedWeight] = useState<number | null>(null);
  const imgRef = useRef<HTMLDivElement>(null);
  const addItem = useCartStore((s) => s.addItem);
  const { toggleFavorite, itemIds } = useFavoritesStore();
  const isFavorite = itemIds.includes(product?.id || "");
  const { data: prices } = useGoldPrices();

  useEffect(() => {
    if (product) {
      setSelectedImage(product.image);
      setSelectedWeight(null); // reset on product change
    }
  }, [product]);

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <Loader2 className="w-12 h-12 animate-spin text-gold" />
      </div>
    );
  }

  if (!product) {
    return <NotFound />;
  }

  const gallery = product.images && product.images.length > 0 ? product.images : [product.image];
  // Use selected weight variant or fall back to product's base weight
  const activeWeight = selectedWeight ?? product.weight;
  const activeProduct = { ...product, weight: activeWeight };
  const price = getProductPrice(activeProduct, prices?.perGram);
  const isOffer = product.isOnOffer && (product.discountPercentage || product.discountPrice);
  const originalPrice = isOffer ? getProductPrice({ ...activeProduct, isOnOffer: false, discountPrice: undefined }, prices?.perGram) : null;
  
  // Only show variants if they differ from base weight or if multiple exist
  const uniqueAdditionalWeights = (product.additionalWeights || []).filter(w => w.weight !== product.weight);
  const hasWeightVariants = uniqueAdditionalWeights.length > 0;

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = imgRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setLensPos({ x: Math.max(0, Math.min(100, x)), y: Math.max(0, Math.min(100, y)) });
  };

  return (
    <div className="min-h-screen pt-24 pb-16 px-4 md:px-8 max-w-7xl mx-auto" dir="rtl">
      <Helmet>
        <title>{product.name} | مجوهرات سوار للذهب</title>
        <meta name="description" content={`اشتري ${product.name} بوزن ${product.weight} جرام من سوار للذهب بأفضل سعر`} />
        <meta property="og:title" content={`${product.name} | مجوهرات سوار للذهب`} />
        <meta property="og:description" content={`اشتري ${product.name} بوزن ${product.weight} جرام من سوار للذهب بأفضل سعر`} />
        <meta property="og:image" content={product.image} />
        <meta name="twitter:title" content={`${product.name} | مجوهرات سوار للذهب`} />
        <meta name="twitter:description" content={`اشتري ${product.name} بوزن ${product.weight} جرام من سوار للذهب بأفضل سعر`} />
        <meta name="twitter:image" content={product.image} />
      </Helmet>
      
      <Link 
        to="/products"
        className="inline-flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors mb-8"
      >
        <ArrowRight className="w-4 h-4 rotate-180" />
        العودة للمنتجات
      </Link>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-12 lg:gap-16">
        {/* Image Section */}
        <div className="flex gap-4">
          {/* Vertical Thumbnails */}
          {gallery.length > 1 && (
            <div className="flex flex-col gap-3 overflow-y-auto max-h-[500px] md:max-h-[600px] scrollbar-none">
              {gallery.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedImage(img)}
                  className={`w-16 h-16 md:w-20 md:h-20 rounded-xl overflow-hidden border-2 transition-all shrink-0 ${
                    selectedImage === img
                      ? "border-primary shadow-lg scale-105"
                      : "border-border opacity-60 hover:opacity-100 hover:border-primary/50"
                  }`}
                >
                  <img
                    src={img}
                    alt={`${product.name} ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}

          {/* Main Large Image with Zoom */}
          <motion.div
            ref={imgRef}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
            className="relative flex-1 aspect-square md:aspect-[4/5] rounded-2xl overflow-hidden bg-card border border-border shadow-xl cursor-zoom-in select-none"
            onMouseEnter={() => setIsZooming(true)}
            onMouseLeave={() => setIsZooming(false)}
            onMouseMove={handleMouseMove}
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={selectedImage}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="w-full h-full"
                style={{
                  transform: `scale(${isZooming ? ZOOM : 1})`,
                  transformOrigin: `${lensPos.x}% ${lensPos.y}%`,
                  transition: "transform 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94)",
                  willChange: "transform",
                }}
              >
                <img
                  src={selectedImage}
                  alt={product.name}
                  className="w-full h-full object-cover pointer-events-none"
                />
              </motion.div>
            </AnimatePresence>

            {/* Zoom hint badge — hidden while zooming */}
            {!isZooming && (
              <span className="absolute bottom-4 left-4 flex items-center gap-1.5 bg-black/40 text-white text-xs px-3 py-1.5 rounded-full backdrop-blur-sm">
                <ZoomIn className="w-3.5 h-3.5" />
                تكبير
              </span>
            )}

            <span className="absolute top-4 right-4 flex flex-col gap-2 items-end z-20">
              <span className="bg-primary text-primary-foreground px-4 py-1.5 rounded-full text-sm shadow-lg backdrop-blur-md">
                {product.karat === '999' ? 'فضة 999' : `عيار ${product.karat.replace('K', '')}`}
              </span>
              {isOffer && (
                <span className="bg-red-600 text-white font-bold px-4 py-1.5 rounded-full text-xs shadow-xl animate-pulse">
                  {product.discountPercentage ? `خصم ${product.discountPercentage}%` : "عرض خاص"}
                </span>
              )}
            </span>
            {product.isLimitedStock && (
              <span className="absolute top-6 left-0 z-30 bg-orange-600 text-white font-bold px-4 py-1.5 rounded-r-full text-xs shadow-xl backdrop-blur-md">
                كمية محدودة
              </span>
            )}
          </motion.div>
        </div>

        {/* Details Section */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="flex flex-col justify-center gap-8"
        >
          <div className="space-y-4">
            <h1 className="text-4xl md:text-5xl font-heading text-foreground">
              {product.name}
            </h1>
            <div className="flex items-center gap-4">
              <p className="text-3xl font-heading text-primary font-bold font-numbers">
                {price.toLocaleString("en-US")} ج.م
              </p>
              {originalPrice && (
                <p className="text-xl text-muted-foreground line-through font-numbers opacity-50">
                  {originalPrice.toLocaleString("en-US")} ج.م
                </p>
              )}
            </div>
          </div>

            <div className="space-y-8">
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-card border border-border hover:border-primary/40 transition-colors">
                  <span className="block text-sm text-muted-foreground mb-1">الوزن التقريبي</span>
                  <span className="text-lg font-numbers">{activeWeight} جرام</span>
                </div>
                <div className="p-4 rounded-xl bg-card border border-border hover:border-primary/40 transition-colors">
                  <span className="block text-sm text-muted-foreground mb-1">العيار</span>
                  <span className="text-lg font-numbers">{product.karat === '999' ? 'فضة 999' : `عيار ${product.karat.replace('K', '')}`}</span>
                </div>
                <div className="p-4 rounded-xl bg-card border border-border hover:border-primary/40 transition-colors">
                  <span className="block text-sm text-muted-foreground mb-1">التصنيف</span>
                  <span className="text-lg">{product.category}</span>
                </div>
                <div className="p-4 rounded-xl bg-card border border-border hover:border-primary/40 transition-colors">
                  <span className="block text-sm text-muted-foreground mb-1">كود المنتج</span>
                  <span className="text-lg font-numbers">SW-{product.id.padStart(4, '0')}</span>
                </div>
                {product.stockQuantity > 0 && (
                  <div className="p-4 rounded-xl bg-card border border-border hover:border-primary/40 transition-colors col-span-2">
                    <span className="block text-sm text-muted-foreground mb-1">الكمية المتاحة</span>
                    <span className="text-lg font-numbers text-primary font-bold">{product.stockQuantity} قطعة</span>
                  </div>
                )}
              </div>

              {/* Weight Variants Selector */}
              {hasWeightVariants && (
                <div className="space-y-4 pt-4 border-t border-border/50">
                  <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground mb-1">
                    <span>اختر الوزن المتاح</span>
                    <div className="h-px flex-1 bg-border/30" />
                  </div>
                  <div className="flex flex-wrap gap-2.5">
                    {/* Base weight option */}
                    <button
                      onClick={() => setSelectedWeight(null)}
                      className={`px-5 py-2.5 rounded-xl border-2 text-sm font-numbers transition-all duration-300 ${
                        selectedWeight === null
                          ? 'border-primary bg-primary/10 text-primary font-bold shadow-[0_4px_12px_rgba(212,175,55,0.15)]'
                          : 'border-border bg-card text-foreground hover:border-primary/50 hover:bg-muted/50'
                      }`}
                    >
                      {product.weight} جرام
                    </button>
                    {uniqueAdditionalWeights.map((w) => (
                      <button
                        key={w.id}
                        onClick={() => setSelectedWeight(w.weight)}
                        className={`px-5 py-2.5 rounded-xl border-2 text-sm font-numbers transition-all duration-300 ${
                          selectedWeight === w.weight
                            ? 'border-primary bg-primary/10 text-primary font-bold shadow-[0_4px_12px_rgba(212,175,55,0.15)]'
                            : 'border-border bg-card text-foreground hover:border-primary/50 hover:bg-muted/50'
                        }`}
                      >
                        {w.weight} جرام
                        {w.description ? ` · ${w.description}` : ''}
                      </button>
                    ))}
                  </div>
                </div>
              )}

            <div className="flex gap-4">
                <button
                  onClick={() => addItem(activeProduct)}
                  className="flex-1 gold-gradient text-cream py-4 rounded-xl flex items-center justify-center gap-3 hover:opacity-90 transition-all text-lg shadow-lg hover:shadow-xl hover:-translate-y-1"
                >
                  <ShoppingBag className="w-6 h-6" />
                  أضف إلى السلة
                </button>
              <button
                onClick={() => toggleFavorite(product.id)}
                className={`w-14 h-14 md:w-16 md:h-16 rounded-xl flex items-center justify-center transition-all border-2 shrink-0 ${
                  isFavorite 
                    ? "bg-primary/10 border-primary text-primary" 
                    : "bg-card border-border text-muted-foreground hover:border-primary/50"
                }`}
              >
                <Heart className={`w-5 h-5 md:w-6 md:h-6 ${isFavorite ? "fill-primary" : ""}`} />
              </button>
            </div>
            
            <div className="pt-8 border-t border-border grid grid-cols-1 md:grid-cols-3 gap-6 text-sm text-muted-foreground">
              <div className="flex flex-col items-center gap-3 text-center p-4 hover:bg-card rounded-xl transition-colors">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="font-heading text-foreground mb-1">ضمان الجودة</h4>
                  <p className="text-xs">مجوهرات أصلية 100%</p>
                </div>
              </div>
              <div className="flex flex-col items-center gap-3 text-center p-4 hover:bg-card rounded-xl transition-colors">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                  <Truck className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="font-heading text-foreground mb-1">توصيل آمن</h4>
                  <p className="text-xs">توصيل مؤمن لجميع المحافظات</p>
                </div>
              </div>
              <div className="flex flex-col items-center gap-3 text-center p-4 hover:bg-card rounded-xl transition-colors">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                  <RefreshCcw className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="font-heading text-foreground mb-1">استبدال سهل</h4>
                  <p className="text-xs">سياسة استبدال مرنة</p>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
