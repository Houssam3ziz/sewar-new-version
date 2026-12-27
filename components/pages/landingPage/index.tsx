import BestSelling from "./BestSelling";
import Budget from "./Budget/Budget";
import ClassifiedShopping from "./ClassifiedShopping";
import DeductionAndLocation from "./DeductionAndLocation";
import FeaturedProducts from "./FeaturedProducts";
import HeroSection from "./HeroSection";
import KaratShopping from "./KaratShopping";
import NewArrivals from "./NewArrivals";
import Reviews from "./Reviews";
import Transparency from "./Transparency";
import TrustBar from "./TrustBar";
import type { StoreConfig } from "@/interfaces/services/webApi";
import { getTrustStripItems } from "@/constants/TrustBar";

export default function LandingPage({ store }: { store: StoreConfig | null }) {
  return (
    <div>
      <HeroSection />
      <TrustBar items={getTrustStripItems(store, { withDefault: true })} />
      <ClassifiedShopping />
      <KaratShopping />
      {store?.features?.budget_calculator && <Budget />}
      <BestSelling wishlistEnabled={store?.features?.wishlist ?? false} />
      <NewArrivals wishlistEnabled={store?.features?.wishlist ?? false} />
      <FeaturedProducts wishlistEnabled={store?.features?.wishlist ?? false} />
      <Transparency />
      <DeductionAndLocation store={store} />
      {store?.features?.reviews && <Reviews />}
    </div>
  );
}
