import { useState, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { products, categories, type Category, type GoldKarat, getProductPrice } from "@/data/products";
import ProductCard from "@/components/ProductCard";

type SortOption = "default" | "price-asc" | "price-desc" | "popular";

export default function ProductsPage() {
  const [searchParams] = useSearchParams();
  const initialCat = searchParams.get("category") as Category | null;

  const [selectedCategory, setSelectedCategory] = useState<Category | "all">(initialCat || "all");
  const [selectedKarat, setSelectedKarat] = useState<GoldKarat | "all">("all");
  const [sortBy, setSortBy] = useState<SortOption>("default");

  const filtered = useMemo(() => {
    let result = [...products];
    if (selectedCategory !== "all") result = result.filter((p) => p.category === selectedCategory);
    if (selectedKarat !== "all") result = result.filter((p) => p.karat === selectedKarat);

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
  }, [selectedCategory, selectedKarat, sortBy]);

  const FilterButton = ({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) => (
    <button
      onClick={onClick}
      className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
        active ? "gold-gradient text-cream" : "bg-card border border-border text-foreground hover:border-primary/40"
      }`}
    >
      {children}
    </button>
  );

  return (
    <div className="pt-24 pb-20 px-4 min-h-screen">
      <div className="container mx-auto">
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="font-heading text-4xl md:text-5xl text-center mb-12 text-foreground"
        >
          جميع <span className="gold-text">المنتجات</span>
        </motion.h1>

        <div className="flex flex-wrap gap-3 mb-6 justify-center">
          <FilterButton active={selectedCategory === "all"} onClick={() => setSelectedCategory("all")}>الكل</FilterButton>
          {categories.map((c) => (
            <FilterButton key={c.nameEn} active={selectedCategory === c.name} onClick={() => setSelectedCategory(c.name)}>
              {c.name}
            </FilterButton>
          ))}
        </div>

        <div className="flex flex-wrap gap-3 mb-8 justify-center">
          <FilterButton active={selectedKarat === "all"} onClick={() => setSelectedKarat("all")}>جميع العيارات</FilterButton>
          {(["24K", "21K", "18K"] as GoldKarat[]).map((k) => (
            <FilterButton key={k} active={selectedKarat === k} onClick={() => setSelectedKarat(k)}>{k}</FilterButton>
          ))}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            className="px-4 py-2 rounded-lg text-sm border border-border bg-card text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
          >
            <option value="default">ترتيب افتراضي</option>
            <option value="price-asc">السعر: الأقل أولاً</option>
            <option value="price-desc">السعر: الأعلى أولاً</option>
            <option value="popular">الأكثر شعبية</option>
          </select>
        </div>

        {filtered.length === 0 ? (
          <p className="text-center text-muted-foreground py-20">لا توجد منتجات تطابق البحث</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filtered.map((p, i) => (
              <ProductCard key={p.id} product={p} index={i} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
