import { useState, useMemo, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { type Category, type GoldKarat, getProductPrice } from "@/data/products";
import ProductCard from "@/components/ProductCard";
import ProductSkeleton from "@/components/ProductSkeleton";
import { useProducts } from "@/hooks/useProducts";
import { useCategories } from "@/hooks/useCategories";
import { mapBackendProductToUI } from "@/lib/api";
import { Loader2, ChevronLeft, ChevronRight } from "lucide-react";
import { Helmet } from "react-helmet-async";

type SortOption = "default" | "price-asc" | "price-desc" | "popular";

const ITEMS_PER_PAGE = 12;

export default function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [sortBy, setSortBy] = useState<SortOption>("default");
  const [currentPage, setCurrentPage] = useState(1);

  const { data: categoriesData, isLoading: categoriesLoading } = useCategories();
  
  const selectedCategorySlug = searchParams.get("category") || "all";
  const selectedKaratValue = searchParams.get("karat") || "all";

  const selectedCategoryName = useMemo(() => {
    if (selectedCategorySlug === "all" || !categoriesData) return "all";
    const cat = categoriesData.find(c => c.slug === selectedCategorySlug);
    return cat ? cat.name : "all";
  }, [selectedCategorySlug, categoriesData]);

  const { data, isLoading: productsLoading } = useProducts({
    page: currentPage,
    page_size: 12,
    categories__slug: selectedCategorySlug === "all" ? undefined : selectedCategorySlug,
    karat: selectedKaratValue === "all" ? undefined : selectedKaratValue.replace("K", ""),
  });
  
  const isLoading = productsLoading || categoriesLoading;

  const updateFilters = (type: 'category' | 'karat', value: string) => {
    const newParams = new URLSearchParams(searchParams);
    if (value === "all") {
      newParams.delete(type);
    } else {
      newParams.set(type, value);
    }
    setSearchParams(newParams);
    setCurrentPage(1);
  };

  // Reset to page 1 when sort changes
  useEffect(() => {
    setCurrentPage(1);
  }, [sortBy]);

  const products = useMemo(() => {
    return data?.results.map(mapBackendProductToUI) || [];
  }, [data]);

  const sortedProducts = useMemo(() => {
    const result = [...products];

    switch (sortBy) {
      case "price-asc":
        result.sort((a, b) => getProductPrice(a) - getProductPrice(b));
        break;
      case "price-desc":
        result.sort((a, b) => getProductPrice(b) - getProductPrice(a));
        break;
      case "popular":
        result.sort((a, b) => (b.isBestSeller ? 1 : 0) - (a.isBestSeller ? 1 : 0));
        break;
    }
    return result;
  }, [products, sortBy]);

  // We need to know the backend page size. If count is 142 and it's paginated, 
  // we can estimate it or just use the results length if we assume it's a full page.
  // Most DRF APIs use 10, 12, 20 etc.
  // Given the previous code used 12, let's hope the backend also uses 12 or we can pass it.
  const BACKEND_PAGE_SIZE = 12; 
  const totalPages = data ? Math.ceil(data.count / BACKEND_PAGE_SIZE) : 0;
  
  const paginatedProducts = sortedProducts; // Already paginated by backend

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const FilterButton = ({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) => (
    <button
      onClick={onClick}
      className={`px-5 py-1.5 rounded-full text-sm font-medium font-body transition-all duration-300 ${
        active 
          ? "gold-gradient text-white shadow-[0_4px_15px_rgba(212,175,55,0.25)] border-transparent" 
          : "bg-white/80 border border-gold/20 text-foreground/80 hover:border-gold/50 hover:bg-gold/5 hover:text-gold"
      }`}
    >
      {children}
    </button>
  );

  if (isLoading) {
    return (
      <div className="pt-24 pb-20 px-4 min-h-screen bg-background relative">
        <div className="container mx-auto">
          <div className="h-16 w-64 bg-muted animate-pulse rounded-2xl mx-auto mb-16" />
          <div className="flex flex-col items-center gap-8 mb-12">
            <div className="h-12 w-96 bg-muted animate-pulse rounded-full" />
            <div className="h-10 w-80 bg-muted animate-pulse rounded-full" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[...Array(8)].map((_, i) => (
              <ProductSkeleton key={i} index={i} />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-24 pb-20 px-4 min-h-screen bg-background relative" dir="rtl">
      <Helmet>
        <title>{selectedCategoryName === "all" ? "جميع المنتجات" : `مجموعة ${selectedCategoryName}`} | مجوهرات سوار للذهب</title>
        <meta name="description" content={`تصفح وتسوق أفضل ${selectedCategoryName === "all" ? "المنتجات الذهبية والمجوهرات" : selectedCategoryName} من سوار للذهب.`} />
      </Helmet>

      {/* Optimized background artifact for better performance */}
      <div className="absolute top-0 right-0 w-full h-[400px] bg-gold/5 blur-[64px] rounded-full pointer-events-none -translate-y-1/2"></div>
      
      <div className="container mx-auto relative z-10">
        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="font-heading text-4xl md:text-5xl lg:text-6xl text-center mb-16 text-foreground tracking-tight"
        >
          {selectedCategoryName === "all" ? (
            <>جميع <span className="gold-text">المنتجات</span></>
          ) : (
            <>مجموعة <span className="gold-text">{selectedCategoryName}</span></>
          )}
        </motion.h1>

        <div className="flex flex-col items-center gap-4 mb-12">
          {/* Main Categories Pills */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="flex flex-wrap gap-2 justify-center bg-white/30 p-1.5 md:p-2 rounded-[2rem] border border-gold/10 shadow-sm backdrop-blur-md"
          >
            <FilterButton active={selectedCategorySlug === "all"} onClick={() => updateFilters('category', "all")}>الكل</FilterButton>
            {categoriesData?.map((c) => (
              <FilterButton key={c.id} active={selectedCategorySlug === c.slug} onClick={() => updateFilters('category', c.slug)}>
                {c.name}
              </FilterButton>
            ))}
          </motion.div>

          {/* Secondary Filters: Karats and Sort */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="flex flex-wrap items-center gap-3 justify-center w-full max-w-4xl"
          >
            <div className="flex flex-wrap items-center gap-1.5 bg-white/30 p-1.5 md:p-2 rounded-[2rem] border border-gold/10 shadow-sm backdrop-blur-md flex-1 md:flex-none justify-center">
              <FilterButton active={selectedKaratValue === "all"} onClick={() => updateFilters('karat', "all")}>جميع العيارات</FilterButton>
              {(["24K", "21K", "18K", "999"] as GoldKarat[]).map((k) => (
                <FilterButton key={k} active={selectedKaratValue === k} onClick={() => updateFilters('karat', k)}>
                  {k === "999" ? "فضة 999" : `عيار ${k.replace("K", "")}`}
                </FilterButton>
              ))}
            </div>

            {/* Custom Select Dropdown */}
            <div className="relative group w-full sm:w-auto min-w-[200px]">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="w-full appearance-none px-5 py-2.5 rounded-full text-sm font-medium font-body border border-gold/20 bg-white shadow-sm text-foreground focus:outline-none focus:border-gold focus:ring-1 focus:ring-gold/50 transition-all cursor-pointer hover:border-gold/50"
              >
                <option value="default">ترتيب افتراضي</option>
                <option value="price-asc">السعر: الأقل أولاً</option>
                <option value="price-desc">السعر: الأعلى أولاً</option>
                <option value="popular">الأكثر شعبية</option>
              </select>
              <div className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none text-gold/60 group-hover:text-gold transition-colors">
                <svg width="12" height="8" viewBox="0 0 12 8" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M1 1.5L6 6.5L11 1.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
            </div>
          </motion.div>
        </div>

        {paginatedProducts.length === 0 ? (
          <p className="text-center text-muted-foreground py-20">لا توجد منتجات تطابق البحث</p>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 min-h-[500px]">
              <AnimatePresence mode="popLayout">
                {paginatedProducts.map((p, i) => (
                  <ProductCard key={p.id} product={p} index={i % ITEMS_PER_PAGE} />
                ))}
              </AnimatePresence>
            </div>

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="mt-16 flex justify-center items-center gap-2" dir="ltr">
                <button
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="p-2 rounded-full border border-gold/20 hover:bg-gold/10 disabled:opacity-30 disabled:hover:bg-transparent transition-all"
                  aria-label="Previous Page"
                >
                  <ChevronLeft className="w-5 h-5 text-gold" />
                </button>

                <div className="flex items-center gap-1.5">
                  {[...Array(totalPages)].map((_, i) => (
                    <button
                      key={i + 1}
                      onClick={() => handlePageChange(i + 1)}
                      className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                        currentPage === i + 1
                          ? "gold-gradient text-white shadow-lg"
                          : "bg-white/50 border border-gold/10 hover:border-gold/40 text-foreground"
                      }`}
                    >
                      {i + 1}
                    </button>
                  ))}
                </div>

                <button
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className="p-2 rounded-full border border-gold/20 hover:bg-gold/10 disabled:opacity-30 disabled:hover:bg-transparent transition-all"
                  aria-label="Next Page"
                >
                  <ChevronRight className="w-5 h-5 text-gold" />
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
