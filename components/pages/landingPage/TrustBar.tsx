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
    <div className="flex justify-between w-full items-center px-20 border-b border-border py-5">
      {trustBar.map((trust, index) => (
        <div key={index} className="flex items-center gap-5 justify-center">
          <div className="w-11 h-11 p-2 flex justify-center bg-bg rounded-xl">
            <Image alt={trust.label} src={trust.icon} width={21} height={21} />
          </div>
          <div className="flex flex-col">
            <h5 className="text-[14px] font-bold">{trust.label}</h5>
            <p className="text-secondary text-[11.5px] font-normal">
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
