import { Helmet } from "react-helmet-async";
import HeroSection from "@/components/HeroSection";
import BestSellers from "@/components/BestSellers";
import CategoriesSection from "@/components/CategoriesSection";
import FeaturedProducts from "@/components/FeaturedProducts";
import ContactSection from "@/components/ContactSection";

const Index = () => {
  return (
    <>
      <Helmet>
        <title>مجوهرات سوار للذهب | Sewar Gold</title>
        <meta name="description" content="مجوهرات سوار للذهب - اكتشف أرقى تشكيلات الذهب والمجوهرات والسبائك بأفضل الأسعار" />
      </Helmet>
      <HeroSection />
      <FeaturedProducts />
      <BestSellers />
      <CategoriesSection />
      <ContactSection />
    </>
  );
};

export default Index;