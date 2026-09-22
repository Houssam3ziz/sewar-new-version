import { INavGuide } from "@/interfaces/navGuideInterface";
import Image from "next/image";
import Link from "next/link";
import React from "react";

export default function NavGuide(props: INavGuide) {
  return (
    <div className="flex gap-2 items-center">
      {props.previousLinks.map((route, index: number) => (
        <div key={index} className="flex gap-2 items-center">
          <Link
            className="text-[12.5px] text-secondary"
            passHref
            href={route.link}>
            {route.label}
          </Link>
          <Image
            alt={route.label}
            src="/icons/chevron-left.svg"
            width={10}
            height={10}
          />
        </div>
      ))}
      <Link
        className="font-medium text-[12.5px] text-textprimary "
        passHref
        href={props.currentLink.link}>
        {props.currentLink.label}
      </Link>
    </div>
  );
}
