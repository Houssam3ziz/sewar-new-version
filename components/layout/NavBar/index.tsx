import Image from "next/image";
import { Fragment } from "react/jsx-runtime";
import SearchComp from "./SearchComp";
import Links from "./Links";
import ActionsComp from "./ActionsComp";
import GoldPrice from "./GoldPrice";
import type { StoreConfig } from "@/interfaces/services/webApi";
import SideCart from "./SideCart";
import Link from "next/link";

export default function NavBar({ store }: { store: StoreConfig | null }) {
  return (
    <Fragment>
      {store?.announcement && (
        <div className="bg-bDeep px-3 py-2 text-xs font-medium sm:py-3.5 sm:text-[13px]">
          <p className="line-clamp-1 text-center text-white">
            {store.announcement}
          </p>
        </div>
      )}
      <div className="sticky top-0 z-30 w-full border-b border-b-border bg-white">
        <div className="mx-auto justify-between w-full max-w-[1440px]  items-center gap-2 px-4 py-2 sm:px-8 flex xl:min-h-23 xl:gap-2.5 xl:px-20 xl:py-1">
          <Links wishlistEnabled={store?.features?.wishlist ?? false} />
          <Link
            href="/"
            className="col-start-2 row-start-1 justify-self-center xl:order-1 xl:shrink-0">
            <Image
              quality={100}
              alt={store?.name || "سوار"}
              src={store?.logo?.light || store?.logo?.dark || "/logo.svg"}
              width={250}
              height={250}
              unoptimized
              priority
              loading="eager"
              className="h-10 w-14 object-contain xl:h-[83px] xl:w-[118px]"
            />
          </Link>

          <div className="col-start-3 row-start-1 justify-end flex min-w-0 items-center gap-2 xl:order-3 xl:flex-1 xl:flex-row-reverse xl:justify-start xl:gap-7">
            <SideCart />
            <SearchComp />
          </div>
          <ActionsComp wishlistEnabled={store?.features?.wishlist ?? false} />
        </div>
      </div>
      <GoldPrice />
    </Fragment>
  );
}
