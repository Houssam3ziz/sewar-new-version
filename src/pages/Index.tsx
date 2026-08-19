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
        <meta name="keywords" content="ذهب, اسعار الذهب, مجوهرات, سوار للذهب, عيار 21, عيار 18, سبائك ذهب, جنيه ذهب, خواتم ذهب, دبله ذهب, محبس ذهب, توينز ذهب, غوايش ذهب, اساور ذهب, انسيالات ذهب, سلاسل ذهب, كوليهات ذهب, اطقم ذهب,  دهب, اسعار الذهب اليوم فى مصر, هدايا ذهب, شبكة عروسة" />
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