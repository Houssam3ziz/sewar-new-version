import HeroSection from "@/components/HeroSection";
import BestSellers from "@/components/BestSellers";
import CategoriesSection from "@/components/CategoriesSection";
import FeaturedProducts from "@/components/FeaturedProducts";
import ContactSection from "@/components/ContactSection";

const Index = () => {
  return (
    <>
      <HeroSection />
      <FeaturedProducts />
      <BestSellers />
      <CategoriesSection />
      <ContactSection />
    </>
  );
};

export default Index;
