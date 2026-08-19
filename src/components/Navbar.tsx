import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import logo from "@/assets/logo-nav.png";

const navLinks = [
  { label: "الرئيسية", path: "/" },
  { label: "تواصل معنا", path: "#contact", isScroll: true },
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  const handleScrollClick = (id: string) => {
    setMobileOpen(false);
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <nav className="sticky top-0 right-0 left-0 z-50 bg-background/80 backdrop-blur-md border-b border-border">
      <div className="container mx-auto flex items-center justify-between h-16 px-4">
        <Link to="/" className="flex items-center shrink-0">
          <img src={logo} alt="سِوَار" className="h-10 md:h-14 w-auto drop-shadow-md" style={{ filter: 'brightness(0.7) contrast(1.3)' }} />
        </Link>

        <div className="hidden md:flex items-center gap-8 font-body">
          {navLinks.map((l) =>
            l.isScroll ? (
              <a
                key={l.path}
                href={l.path}
                onClick={(e) => {
                  e.preventDefault();
                  handleScrollClick(l.path.replace("#", ""));
                }}
                className="text-md font-medium text-foreground/70 transition-colors hover:text-primary"
              >
                {l.label}
              </a>
            ) : (
              <Link
                key={l.path}
                to={l.path}
                className={`text-md font-medium transition-colors hover:text-primary ${
                  location.pathname === l.path && !location.hash ? "text-primary" : "text-foreground/70"
                }`}
              >
                {l.label}
              </Link>
            )
          )}
        </div>

        <div className="flex items-center gap-4">
          <button className="md:hidden p-2 text-foreground/70 hover:text-primary transition-colors" onClick={() => setMobileOpen(!mobileOpen)}>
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
            <div className="flex flex-col gap-4 p-6 font-body">
              {navLinks.map((l) => (
                <div key={l.path}>
                  {l.isScroll ? (
                    <a
                      href={l.path}
                      onClick={(e) => {
                        e.preventDefault();
                        handleScrollClick(l.path.replace("#", ""));
                      }}
                      className="text-lg font-medium text-foreground/70"
                    >
                      {l.label}
                    </a>
                  ) : (
                    <Link
                      to={l.path}
                      onClick={() => setMobileOpen(false)}
                      className={`text-lg font-medium ${
                        location.pathname === l.path ? "text-primary" : "text-foreground/70"
                      }`}
                    >
                      {l.label}
                    </Link>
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
