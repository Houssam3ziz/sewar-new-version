"use client";

import { navlinks } from "@/constants/navLinks";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Links() {
  const currentPath = usePathname();
  console.log(currentPath);
  return (
    <div className={`flex gap-6 px-8`}>
      {navlinks.map((link, index) => (
        <Link
          className={` ${currentPath === link.link ? "text-theme font-bold" : "font-medium text-[#2A211A]"}`}
          href={link.link}
          key={index}>
          <p className="text-nowrap">{link.name}</p>
        </Link>
      ))}
    </div>
  );
}
