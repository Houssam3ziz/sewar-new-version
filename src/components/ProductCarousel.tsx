import { useRef, useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Product } from "@/data/products";
import ProductCard from "./ProductCard";

interface ProductCarouselProps {
  products: Product[];
  title: React.ReactNode;
  id?: string;
  className?: string;
}

export default function ProductCarousel({ products, title, id, className = "" }: ProductCarouselProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const [isPaused, setIsPaused] = useState(false);

  const checkScroll = () => {
    if (scrollRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
      setCanScrollLeft(Math.abs(scrollLeft) < scrollWidth - clientWidth - 10);
      setCanScrollRight(Math.abs(scrollLeft) > 10);
    }
  };

  useEffect(() => {
    checkScroll();
    window.addEventListener("resize", checkScroll);
    return () => window.removeEventListener("resize", checkScroll);
  }, [products]);

  // Autoplay logic
  useEffect(() => {
    if (isPaused || products.length === 0) return;

    const interval = setInterval(() => {
      if (scrollRef.current) {
        const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
        const isAtEnd = Math.abs(scrollLeft) >= scrollWidth - clientWidth - 10;
        
        if (isAtEnd) {
          scrollRef.current.scrollTo({ left: 0, behavior: "smooth" });
        } else {
          scroll("left");
        }
      }
    }, 4000);

    return () => clearInterval(interval);
  }, [isPaused, products.length]);

  const scroll = (direction: "left" | "right") => {
    if (scrollRef.current) {
      const { clientWidth } = scrollRef.current;
      const scrollAmount = direction === "left" ? -clientWidth / 1.2 : clientWidth / 1.2;
      scrollRef.current.scrollBy({ left: scrollAmount, behavior: "smooth" });
    }
  };

  return (
    <section id={id} className={`py-20 relative overflow-hidden ${className}`}>
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-center mb-12">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="font-heading text-3xl md:text-4xl text-foreground text-center"
          >
            {title}
          </motion.h2>
        </div>

        <div 
          className="relative group/carousel"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
        >
          {/* Navigation Buttons */}
          <button
            onClick={() => scroll("right")}
            className={`absolute right-2 md:-right-4 top-1/2 -translate-y-1/2 z-20 w-12 h-12 flex items-center justify-center rounded-full bg-white text-foreground shadow-[0_4px_20px_rgba(0,0,0,0.15)] transition-all hover:bg-gold hover:text-white transform md:hover:scale-110 active:scale-95 ${
              canScrollRight ? "opacity-100" : "opacity-40 cursor-not-allowed"
            }`}
            aria-label="Previous Products"
          >
            <ChevronRight className="w-6 h-6" />
          </button>

          <button
            onClick={() => scroll("left")}
            className={`absolute left-2 md:-left-4 top-1/2 -translate-y-1/2 z-20 w-12 h-12 flex items-center justify-center rounded-full bg-white text-foreground shadow-[0_4px_20px_rgba(0,0,0,0.15)] transition-all hover:bg-gold hover:text-white transform md:hover:scale-110 active:scale-95 ${
              canScrollLeft ? "opacity-100" : "opacity-40 cursor-not-allowed"
            }`}
            aria-label="Next Products"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>

          {/* Scroll Container */}
          <div
            ref={scrollRef}
            onScroll={checkScroll}
            className="flex gap-6 items-stretch overflow-x-auto snap-x snap-mandatory scrollbar-none pb-8"
            style={{ 
              scrollbarWidth: 'none', 
              msOverflowStyle: 'none',
              paddingLeft: '1rem',
              paddingRight: '1rem'
            }}
          >
            {products.map((p, i) => (
              <div key={p.id} className="min-w-[280px] sm:min-w-[320px] lg:min-w-[350px] snap-center flex flex-col">
                <ProductCard product={p} index={i} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
