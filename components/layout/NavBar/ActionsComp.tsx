import Image from "next/image";
import Link from "next/link";
import AccountLink from "./AccountLink";

export default function ActionsComp({
  wishlistEnabled,
}: {
  wishlistEnabled: boolean;
}) {
  return (
    <div className="hidden gap-3 xl:order-4 xl:flex">
      {wishlistEnabled && (
        <Link
          href="/"
          className="rounded-2xl bg-bg p-2 self-center flex justify-center w-12 h-12"
          aria-label="المفضلة">
          <Image alt="" src="/icons/fav.svg" width={22} height={22} />
        </Link>
      )}
      <AccountLink />
    </div>
  );
}
