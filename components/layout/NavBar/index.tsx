import Image from "next/image";
import { Fragment } from "react/jsx-runtime";
import SearchComp from "./SearchComp";
import Links from "./Links";
import ActionsComp from "./ActionsComp";
import GoldPrice from "./GoldPrice";

export default function NavBar() {
  return (
    <Fragment>
      <div className="bg-bDeep  py-3 font-medium text-sm">
        <p className="text-center text-white">
          شحن مؤمَّن لكل محافظات مصر · استبدال خلال ١٤ يوم · كل القطع مدموغة من
          مصلحة الدمغة والموازين
        </p>
      </div>
      <div className="sticky top-0 z-500 bg-white border-b-2 border-b-border w-full">
        <div className="flex items-center gap-2 py-2 px-20">
          <div className="min-w-32">
            <Image
              quality={100}
              alt="سوار"
              src="/logo.svg"
              width={200}
              height={200}
              priority
              loading="eager"
              className="object-contain"
            />
          </div>
          <Links />
          <SearchComp />
          <ActionsComp />
        </div>
      </div>
      <GoldPrice />
    </Fragment>
  );
}
