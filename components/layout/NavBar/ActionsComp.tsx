import SideCart from "@/components/layout/NavBar/SideCart";
import Image from "next/image";
import Link from "next/link";

export default function ActionsComp() {
  return (
    <div className="flex gap-3">
      <SideCart />
      <Link
        href="/"
        passHref
        className="rounded-2xl bg-bg p-2 self-center flex justify-center w-12 h-12">
        <Image alt="" src="/icons/fav.svg" width={22} height={22} />
      </Link>
      <Link
        href="/"
        passHref
        className="rounded-2xl bg-bg p-2 self-center flex justify-center w-12 h-12">
        <Image alt="" src="/icons/user.svg" width={22} height={22} />
      </Link>
    </div>
  );
}
