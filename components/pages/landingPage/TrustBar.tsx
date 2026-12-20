import { trustBar } from "@/constants/TrustBar";
import Image from "next/image";

const trustIcons = {
  hallmark: "/icons/shield-tick.svg",
  shipping: "/icons/truck-tick.svg",
  returns: "/icons/repeat.svg",
  secure: "/icons/card-tick.svg",
  certificate: "/icons/shield-tick.svg",
  support: "/icons/call.svg",
  price: "/icons/card-tick.svg",
  gift: "/icons/repeat.svg",
} as const;

export default function TrustBar({
  items,
}: {
  items: {
    icon: keyof typeof trustIcons;
    title: string;
    subtitle: string | null;
  }[];
}) {
  // if (items.length === 0) return null;

  return (
    <div className="grid w-full grid-cols-2 items-center gap-2 border-b border-border bg-bg px-5 py-5 sm:gap-3 sm:px-8 lg:grid-cols-4 lg:justify-between lg:gap-5 lg:px-20">
      {trustBar.map((trust, index) => (
        <div
          key={index}
          className="flex min-w-0 items-center justify-start gap-2 rounded-xl bg-white px-2 py-3 sm:gap-3 sm:px-3 lg:justify-center lg:gap-5 lg:bg-transparent lg:p-0">
          <div className="flex size-9 shrink-0 justify-center rounded-xl bg-bg p-2 sm:size-11">
            <Image alt={trust.label} src={trust.icon} width={21} height={21} />
          </div>
          <div className="flex flex-col">
            <h5 className="text-xs font-bold sm:text-[14px]">{trust.label}</h5>
            <p className="text-[10px] font-normal text-secondary sm:text-[11.5px]">
              {trust.value}
            </p>
          </div>
        </div>
      ))}
      {/* {items.map((trust, index) => (
        <div key={index} className="flex items-center gap-5 justify-center">
          <div className="w-11 h-11 p-2 flex justify-center bg-bg rounded-xl">
            <Image
              alt={trust.title}
              src={trustIcons[trust.icon]}
              width={21}
              height={21}
            />
          </div>
          <div className="flex flex-col">
            <h5 className="text-[14px] font-bold">{trust.title}</h5>
            <p className="text-secondary text-[11.5px] font-normal">
              {trust.subtitle}
            </p>
          </div>
        </div>
      ))} */}
    </div>
  );
}
