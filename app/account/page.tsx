import AccountOverview from "@/components/pages/account";
import { getStoreOrNull } from "@/services/store";

export default async function AccountPage() {
  const store = await getStoreOrNull();
  return <AccountOverview wishlistEnabled={store?.features?.wishlist ?? false} />;
}
