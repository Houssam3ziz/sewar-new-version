import LandingPage from "@/components/pages/landingPage";
import { getStoreOrNull } from "@/services/store";

export default async function Home() {
  const store = await getStoreOrNull();
  return <LandingPage store={store} />;
}
