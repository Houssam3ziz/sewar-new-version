import Checkout from "@/components/pages/checkout";
import { getStoreBranchesOrNull, getStoreOrNull } from "@/services/store";

export default async function CheckoutPage() {
  const [store, branches] = await Promise.all([
    getStoreOrNull(),
    getStoreBranchesOrNull(),
  ]);
  const pickupNotices = (branches ?? []).flatMap((branch) =>
    (branch.pickup_notices ?? []).map((notice) => ({
      ...notice,
      store_id: branch.id,
    })),
  );
  return (
    <Checkout
      guestCheckoutEnabled={store?.features?.guest_checkout === true}
      couponsEnabled={store?.features?.coupons === true}
      policies={store?.policies ?? []}
      pickupNotices={pickupNotices}
    />
  );
}
