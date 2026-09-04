"use client";

import { navlinks } from "@/constants/navLinks";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Fragment } from "react/jsx-runtime";

export default function NavBar() {
  const currentPath = usePathname();
  console.log(currentPath);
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
          <div className="w-32">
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
          <div className={`flex gap-5 `}>
            {navlinks.map((link, index) => (
              <Link
                className={` ${currentPath === link.link && "text-theme font-bold"}`}
                href={link.link}
                key={index}>
                {link.name}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </Fragment>
  );
}
