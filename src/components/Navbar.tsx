import { useState, useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import { ShoppingBag, Menu, X, Heart, ChevronLeft } from "lucide-react";
import { useCartStore } from "@/store/cartStore";
import { useFavoritesStore } from "@/store/favoritesStore";
import { motion, AnimatePresence } from "framer-motion";
import logo from "@/assets/logo-nav.png";
import { useCategories } from "@/hooks/useCategories";

const navLinks = [
  { label: "الرئيسية", path: "/" },
  { label: "المنتجات", path: "/products", hasDropdown: true },
  { label: "من نحن", path: "/about" },
];



export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const hoverTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const currentCategory = searchParams.get("category");
  const { items, toggleCart } = useCartStore();
  const { itemIds } = useFavoritesStore();
  const itemCount = items.reduce((s, i) => s + i.quantity, 0);
  const favoriteCount = itemIds.length;
  const { data: categoriesData } = useCategories();

  // Get first 6 categories for dropdown/mobile menus
  const visibleCategories = categoriesData?.slice(0, 6) || [];

  const openDropdown = () => {
    if (hoverTimeout.current) clearTimeout(hoverTimeout.current);
    setDropdownOpen(true);
  };

  const closeDropdown = () => {
    hoverTimeout.current = setTimeout(() => setDropdownOpen(false), 150);
  };



  return (
    <nav className="sticky top-0 right-0 left-0 z-50 bg-background/80 backdrop-blur-md border-b border-border">
      <div className="container mx-auto flex items-center justify-between h-16 px-4">
        <Link to="/" className="flex items-center shrink-0">
          <img src={logo} alt="سِوَار" className="h-10 md:h-14 w-auto drop-shadow-md" style={{ filter: 'brightness(0.7) contrast(1.3)' }} />
        </Link>

        <div className="hidden md:flex items-center gap-8">
          {navLinks.map((l) =>
            l.hasDropdown ? (
              <div
                key={l.path}
                className="relative"
                onMouseEnter={openDropdown}
                onMouseLeave={closeDropdown}
              >
                <Link
                  to={l.path}
                  className={`text-md font-medium transition-colors hover:text-primary flex items-center gap-1 ${
                    location.pathname === l.path ? "text-primary" : "text-foreground/70"
                  }`}
                >
                  {l.label}
                  <motion.span
                    animate={{ rotate: dropdownOpen ? -90 : 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <ChevronLeft className="w-3.5 h-3.5 opacity-60" />
                  </motion.span>
                </Link>

                        <AnimatePresence>
                  {dropdownOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.97 }}
                      transition={{ duration: 0.18, ease: "easeOut" }}
                      className="absolute top-full right-0 mt-2 w-80 md:w-[400px] rounded-3xl border border-border bg-background/95 backdrop-blur-xl shadow-2xl shadow-black/20 overflow-hidden"
                      onMouseEnter={openDropdown}
                      onMouseLeave={closeDropdown}
                    >
                      {/* Header */}
                      <div className="px-5 pt-4 pb-2 border-b border-border/40">
                        <p className="text-[10px] text-muted-foreground font-semibold tracking-widest uppercase">تصفح حسب الفئة</p>
                      </div>

                      {/* Categories Grid */}
                      <div className="p-3 grid grid-cols-2 md:grid-cols-3 gap-3">
                        {visibleCategories.map((cat) => (
                          <Link
                            key={cat.slug}
                            to={`/products?category=${cat.slug}`}
                            onClick={() => setDropdownOpen(false)}
                            className="group flex flex-col items-center gap-2.5 rounded-2xl p-2 transition-all hover:bg-primary/5 active:scale-95"
                          >
                            <div className="aspect-square w-full overflow-hidden rounded-xl bg-muted ring-1 ring-border/20 group-hover:ring-primary/20 transition-all">
                              <img
                                src={cat.image}
                                alt={cat.name}
                                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                              />
                            </div>
                            <span className={`text-[13px] font-bold transition-colors ${
                              currentCategory === cat.slug ? "text-primary" : "text-foreground/80 group-hover:text-primary"
                            }`}>
                              {cat.name}
                            </span>
                          </Link>
                        ))}
                      </div>

                      {/* Footer: للمزيد button */}
                      <div className="px-5 py-3.5 bg-muted/30 border-t border-border/40 flex justify-end">
                        <Link
                          to="/products"
                          onClick={() => setDropdownOpen(false)}
                          className="text-[11px] font-bold text-primary hover:text-primary/80 transition-all flex items-center gap-2 group"
                        >
                          <span className="uppercase tracking-wider">عرض كل المجموعات</span>
                          <div className="w-5 h-5 rounded-full bg-primary/10 flex items-center justify-center transition-transform group-hover:-translate-x-1">
                            <ChevronLeft className="w-3 h-3" />
                          </div>
                        </Link>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <Link
                key={l.path}
                to={l.path}
                className={`text-md font-medium transition-colors hover:text-primary ${
                  location.pathname === l.path ? "text-primary" : "text-foreground/70"
                }`}
              >
                {l.label}
              </Link>
            )
          )}
        </div>

        <div className="flex items-center gap-4">
          <Link to="/favorites" className="relative p-2 text-foreground/70 hover:text-primary transition-colors">
            <Heart className={`w-5 h-5 ${favoriteCount > 0 ? "fill-primary text-primary" : ""}`} />
            {favoriteCount > 0 && (
              <span className="absolute -top-0.5 -left-0.5 w-5 h-5 rounded-full bg-primary text-primary-foreground text-xs flex items-center justify-center font-bold">
                {favoriteCount}
              </span>
            )}
          </Link>
          <button onClick={toggleCart} className="relative p-2 text-foreground/70 hover:text-primary transition-colors">
            <ShoppingBag className="w-5 h-5" />
            {itemCount > 0 && (
              <span className="absolute -top-0.5 -left-0.5 w-5 h-5 rounded-full bg-primary text-primary-foreground text-xs flex items-center justify-center font-bold">
                {itemCount}
              </span>
            )}
          </button>
          <button className="md:hidden p-2" onClick={() => setMobileOpen(!mobileOpen)}>
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="md:hidden overflow-hidden bg-background border-b border-border"
          >
            <div className="flex flex-col gap-4 p-6">
              {navLinks.map((l) => (
                <div key={l.path}>
                  <Link
                    to={l.path}
                    onClick={() => setMobileOpen(false)}
                    className={`text-lg font-medium ${
                      location.pathname === l.path ? "text-primary" : "text-foreground/70"
                    }`}
                  >
                    {l.label}
                  </Link>
                  {/* Mobile: show categories under products */}
                  {l.hasDropdown && (
                    <div className="mt-2 flex flex-col pr-4 border-r border-border/50">
                      {visibleCategories.map((cat) => (
                        <Link
                          key={cat.slug}
                          to={`/products?category=${cat.slug}`}
                          onClick={() => setMobileOpen(false)}
                          className={`flex items-center justify-between py-2 text-sm transition-colors group ${
                            currentCategory === cat.slug ? "text-primary" : "text-foreground/70 hover:text-primary"
                          }`}
                        >
                          <span>{cat.name}</span>
                          <ChevronLeft className={`w-3.5 h-3.5 transition-opacity ${
                            currentCategory === cat.slug ? "opacity-100 text-primary" : "opacity-0 group-hover:opacity-100"
                          }`} />
                        </Link>
                      ))}
                      <Link
                        to="/products"
                        onClick={() => setMobileOpen(false)}
                        className="text-xs font-semibold text-primary flex items-center gap-1 mt-1 pt-2 border-t border-border/30"
                      >
                        <span>للمزيد</span>
                        <ChevronLeft className="w-3 h-3" />
                      </Link>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
