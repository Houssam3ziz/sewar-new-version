import { IkaratCountCard } from "@/interfaces/karatCardInterface";
import LeftArrow from "@/public/icons/left";
import Link from "next/link";
import { covertToArabicNumber } from "@/utils/formatters";

export default function KaratsCard(props: IkaratCountCard) {
  return (
    <Link className="w-full group" href={props.link} passHref>
      <div className={`relative flex w-full flex-row overflow-clip rounded-2xl md:flex-col md:rounded-3xl ${props.highlight ? "border-[1.5px] border-primary" : "border border-border hover:border-primary"}`}>
        <div className="hidden shrink-0 items-center justify-center bg-bg font-black text-theme/55 md:flex md:h-[190px] md:w-full md:text-[108px]">
          {covertToArabicNumber(props.karat)}
        </div>
        {props.highlight && (
          <p className="absolute start-5 top-4.5 hidden w-max rounded-full bg-primary px-3 py-1.5 text-[11.5px] font-bold text-white md:block">
            {props.highlight}
          </p>
        )}
        <div className="flex min-w-0 flex-1 items-center justify-between gap-2 px-4 py-4 md:h-[110px] md:pe-5 md:ps-6 md:py-4.5">
          <div className="text-right">
            <div className="flex items-center gap-2 bg-white md:gap-3">
              <h3 className="text-base font-black md:text-[22px]">
                عيار {covertToArabicNumber(props.karat)}
              </h3>
              <p className="rounded-full bg-bg px-2 py-1 text-[10px] font-medium text-secondary md:px-3 md:text-sm">
                {covertToArabicNumber(props.count)} قطعة
              </p>
            </div>
            <p className="text-[10px] font-medium text-secondary md:text-[11.5px]">
              {props.price === null ? (
                "السعر غير متاح حالياً"
              ) : (
                <>
                  <span className="pe-2 text-[12px] font-bold text-theme md:text-[16px]">
                    {covertToArabicNumber(props.price)}
                  </span>
                  ج.م / جرام
                </>
              )}
            </p>
            {props.tagline && (
              <p className="mt-1 text-[10px] leading-4 text-secondary md:text-[11.5px]">
                {props.tagline}
              </p>
            )}
          </div>
          <div className={`flex shrink-0 items-center justify-center rounded-xl p-2 md:p-3.5 ${props.highlight ? "bg-primary" : "bg-bg group-hover:bg-primary"}`}>
            <LeftArrow className={props.highlight ? "stroke-white" : "group-hover:stroke-white stroke-black"} />
          </div>
        </div>
      </div>
    </Link>
  );
}
