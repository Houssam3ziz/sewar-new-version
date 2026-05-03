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
        <meta name="keywords" content="ذهب, اسعار الذهب, مجوهرات, سوار للذهب, عيار 21, سبائك ذهب" />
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