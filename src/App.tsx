import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import CartSidebar from "@/components/CartSidebar";
import ScrollToTop from "@/components/ScrollToTop";
import ScrollToTopButton from "@/components/ScrollToTopButton";
import TopBanner from "@/components/TopBanner";
import GoogleAnalytics from "@/components/GoogleAnalytics";
import Index from "./pages/Index";
import Products from "./pages/Products";
import About from "./pages/About";
import Checkout from "./pages/Checkout";
import ProductDetails from "./pages/ProductDetails";
import Favorites from "./pages/Favorites";
import NotFound from "./pages/NotFound";
import ComingSoonSection from "@/components/ComingSoonSection";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <GoogleAnalytics />
        <ScrollToTop />
        <ScrollToTopButton />
        <TopBanner />
        <Navbar />
        <CartSidebar />
        <main>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/products" element={<ComingSoonSection />} />
            <Route path="/product/:id" element={<ComingSoonSection />} />
            <Route path="/about" element={<About />} />
            <Route path="/checkout" element={<ComingSoonSection />} />
            <Route path="/favorites" element={<ComingSoonSection />} />
            <Route path="*" element={<ComingSoonSection />} />
          </Routes>
        </main>
        <Footer />
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
