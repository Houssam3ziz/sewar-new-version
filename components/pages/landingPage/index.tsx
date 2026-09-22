import BestSelling from "./BestSelling";
import Budget from "./Budget/Budget";
import ClassifiedShopping from "./ClassifiedShopping";
import DeductionAndLocation from "./DeductionAndLocation";
import EmailSub from "./EmailSub";
import HeroSection from "./HeroSection";
import KaratShopping from "./KaratShopping";
import NewArrivals from "./NewArrivals";
import Reviews from "./Reviews";
import Transparency from "./Transparency";
import TrustBar from "./TrustBar";

export default function LandingPage() {
  return (
    <div>
      <HeroSection />
      <TrustBar />
      <ClassifiedShopping />
      <KaratShopping />
      <Budget />
      <BestSelling />
      <NewArrivals />
      <Transparency />
      <DeductionAndLocation />
      <Reviews />
      <EmailSub />
    </div>
  );
}
