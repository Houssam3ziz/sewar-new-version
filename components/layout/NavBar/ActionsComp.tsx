import SideCart from "@/components/layout/NavBar/SideCart";
import Image from "next/image";
import Link from "next/link";

export default function ActionsComp({
  wishlistEnabled,
}: {
  wishlistEnabled: boolean;
}) {
  return (
    <div className="flex gap-3">
      <SideCart />
      {wishlistEnabled && (
        <Link
          href="/"
          className="rounded-2xl bg-bg p-2 self-center flex justify-center w-12 h-12"
          aria-label="المفضلة">
          <Image alt="" src="/icons/fav.svg" width={22} height={22} />
        </Link>
      )}
      <Link
        href="/"
        className="rounded-2xl bg-bg p-2 self-center flex justify-center w-12 h-12">
        <Image alt="" src="/icons/user.svg" width={22} height={22} />
      </Link>
    </div>
  );
}
