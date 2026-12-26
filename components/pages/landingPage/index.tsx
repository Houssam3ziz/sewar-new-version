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
import type { StoreConfig } from "@/interfaces/services/webApi";

export default function LandingPage({ store }: { store: StoreConfig | null }) {
  console.log(store?.features);
  return (
    <div>
      <HeroSection />
      <TrustBar items={store?.trust_items ?? []} />
      <ClassifiedShopping />
      <KaratShopping />
      {store?.features?.budget_calculator && <Budget />}
      <BestSelling wishlistEnabled={store?.features?.wishlist ?? false} />
      <NewArrivals wishlistEnabled={store?.features?.wishlist ?? false} />
      <Transparency />
      <DeductionAndLocation store={store} />
      {store?.features?.reviews && <Reviews />}
      <EmailSub />
    </div>
  );
}
