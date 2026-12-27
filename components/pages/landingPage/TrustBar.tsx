import type { TrustStripItem } from "@/constants/TrustBar";
import Image from "next/image";

const trustIcons: Record<TrustStripItem["icon"], string> = {
  hallmark: "/icons/shield-tick.svg",
  shipping: "/icons/truck-tick.svg",
  returns: "/icons/repeat.svg",
  secure: "/icons/card-tick.svg",
  certificate: "/icons/shield-tick.svg",
  support: "/icons/call.svg",
  price: "/icons/card-tick.svg",
  gift: "/icons/repeat.svg",
};

export default function TrustBar({ items }: { items: TrustStripItem[] }) {
  if (items.length === 0) return null;

  return (
    <div className="grid w-full grid-cols-2 items-center gap-2 border-b border-border bg-bg px-5 py-5 sm:gap-3 sm:px-8 lg:grid-cols-4 lg:justify-between lg:gap-0 lg:bg-white lg:px-20 lg:py-7.25">
      {items.map((trust, index) => (
        <div
          key={`${trust.icon}-${trust.title}-${index}`}
          className="flex min-w-0 items-center justify-start gap-2 rounded-xl bg-white px-2 py-3 sm:gap-3 sm:px-3 lg:gap-3.25 lg:bg-transparent lg:p-0">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-bg sm:size-11.5 sm:rounded-[14px]">
            <Image
              alt=""
              src={trustIcons[trust.icon] ?? trustIcons.hallmark}
              width={21}
              height={21}
            />
          </div>
          <div className="flex flex-col gap-px leading-[1.4]">
            <h5 className="text-xs font-bold sm:text-[14px]">{trust.title}</h5>
            {trust.subtitle && (
              <p className="text-[10px] font-normal text-secondary sm:text-[11.5px]">
                {trust.subtitle}
              </p>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
