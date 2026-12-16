import Image from "next/image";
import { Fragment } from "react/jsx-runtime";
import SearchComp from "./SearchComp";
import Links from "./Links";
import ActionsComp from "./ActionsComp";
import GoldPrice from "./GoldPrice";
import type { StoreConfig } from "@/interfaces/services/webApi";

export default function NavBar({ store }: { store: StoreConfig | null }) {
  return (
    <Fragment>
      {store?.announcement && (
        <div className="bg-bDeep py-3 font-medium text-sm">
          <p className="text-center text-white">{store.announcement}</p>
        </div>
      )}
      <div className="sticky top-0 z-30 bg-white border-b-2 border-b-border w-full">
        <div className="flex items-center gap-2 py-2 px-20">
          <div className="min-w-30">
            <Image
              quality={100}
              alt={store?.name || "سوار"}
              src={store?.logo?.light || store?.logo?.dark || "/logo.svg"}
              width={250}
              height={250}
              unoptimized
              priority
              loading="eager"
              className="object-contain"
            />
          </div>
          <Links />
          <SearchComp />
          <ActionsComp wishlistEnabled={store?.features?.wishlist ?? false} />
        </div>
      </div>
      <GoldPrice />
    </Fragment>
  );
}
