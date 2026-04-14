import { useState, useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import { ShoppingBag, Menu, X, Heart, ChevronLeft } from "lucide-react";
import { useCartStore } from "@/store/cartStore";
import { useFavoritesStore } from "@/store/favoritesStore";
import { motion, AnimatePresence } from "framer-motion";
import logo from "@/assets/logo-nav.png";
import { categories } from "@/data/products";

const navLinks = [
  { label: "الرئيسية", path: "/" },
  { label: "المنتجات", path: "/products", hasDropdown: true },
  { label: "من نحن", path: "/about" },
];

// Exclude أساور from dropdown (similar to brand name سِوَار)
const DROPDOWN_CATEGORIES = categories.filter((c) => c.nameEn !== "bracelets");

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const hoverTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const location = useLocation();
  const { items, toggleCart } = useCartStore();
  const { itemIds } = useFavoritesStore();
  const itemCount = items.reduce((s, i) => s + i.quantity, 0);
  const favoriteCount = itemIds.length;

  const openDropdown = () => {
    if (hoverTimeout.current) clearTimeout(hoverTimeout.current);
    setDropdownOpen(true);
  };

  const closeDropdown = () => {
    hoverTimeout.current = setTimeout(() => setDropdownOpen(false), 150);
  };

  const visibleCategories = DROPDOWN_CATEGORIES;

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
                  className={`text-sm font-medium transition-colors hover:text-primary flex items-center gap-1 ${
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
                      className="absolute top-full right-0 mt-2 w-64 rounded-2xl border border-border bg-background/95 backdrop-blur-xl shadow-2xl shadow-black/20 overflow-hidden"
                      onMouseEnter={openDropdown}
                      onMouseLeave={closeDropdown}
                    >
                      {/* Header */}
                      <div className="px-4 pt-4 pb-2 border-b border-border/50">
                        <p className="text-xs text-muted-foreground font-medium tracking-wider">تصفح حسب الفئة</p>
                      </div>

                      {/* Categories List */}
                      <div className="py-2">
                        {visibleCategories.map((cat) => (
                          <Link
                            key={cat.nameEn}
                            to={`/products?category=${cat.nameEn}`}
                            onClick={() => setDropdownOpen(false)}
                            className="flex items-center justify-between px-4 py-2.5 text-sm text-foreground/80 hover:text-primary hover:bg-primary/5 transition-all duration-150 group"
                          >
                            <span className="font-medium">{cat.name}</span>
                            <ChevronLeft className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity -translate-x-1 group-hover:translate-x-0 duration-150" />
                          </Link>
                        ))}
                      </div>

                      {/* Footer: للمزيد button */}
                      <div className="px-4 pb-4 flex justify-end">
                        <Link
                          to="/products"
                          onClick={() => setDropdownOpen(false)}
                          className="text-xs font-semibold text-primary hover:text-primary/80 transition-colors flex items-center gap-1 group"
                        >
                          <span>للمزيد</span>
                          <ChevronLeft className="w-3 h-3 transition-transform group-hover:-translate-x-0.5" />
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
                className={`text-sm font-medium transition-colors hover:text-primary ${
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
                          key={cat.nameEn}
                          to={`/products?category=${cat.nameEn}`}
                          onClick={() => setMobileOpen(false)}
                          className="flex items-center justify-between py-2 text-sm text-foreground/70 hover:text-primary transition-colors group"
                        >
                          <span>{cat.name}</span>
                          <ChevronLeft className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity" />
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
