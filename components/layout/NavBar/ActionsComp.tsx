import AccountLink from "./AccountLink";
import WishlistLink from "./WishlistLink";

export default function ActionsComp({
  wishlistEnabled,
}: {
  wishlistEnabled: boolean;
}) {
  return (
    <div className="hidden gap-3 xl:order-4 xl:flex">
      {wishlistEnabled && <WishlistLink />}
      <AccountLink />
    </div>
  );
}
