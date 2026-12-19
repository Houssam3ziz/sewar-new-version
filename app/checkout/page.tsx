import Checkout from "@/components/pages/checkout";
import { getStoreOrNull } from "@/services/store";

export default async function CheckoutPage() {
  const store = await getStoreOrNull();
  return (
    <Checkout
      guestCheckoutEnabled={store?.features?.guest_checkout === true}
    />
  );
}
