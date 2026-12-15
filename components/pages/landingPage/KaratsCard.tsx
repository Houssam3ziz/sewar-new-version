import { IkaratCountCard } from "@/interfaces/karatCardInterface";
import LeftArrow from "@/public/icons/left";
import Link from "next/link";
import { covertToArabicNumber } from "@/utils/formatters";

export default function KaratsCard(props: IkaratCountCard) {
  return (
    <Link className="w-full group" href={props.link} passHref>
      <div className="flex relative hover:border-primary overflow-clip w-full flex-col rounded-3xl border-2 border-border">
        <div className="bg-bg text-secondary text-[108px] font-black flex h-[190px] justify-center items-center">
          {covertToArabicNumber(props.karat)}
        </div>
        {props.indemand && (
          <p className="self-start absolute top-5 right-3 w-max bg-primary font-bold text-[11.5px] px-3 text-white py-1.5 rounded-full">
            الأكثر طلباً
          </p>
        )}
        <div className="pr-6 py-4.5 flex h-[110px] justify-between pl-4 items-center">
          <div className="text-right">
            <div className="bg-white  flex items-center  gap-3">
              <h3 className="font-black text-[22px]">
                عيار {covertToArabicNumber(props.karat)}
              </h3>
              <p className="font-medium text-sm text-secondary bg-bg px-3 py-1 rounded-full">
                {covertToArabicNumber(props.count)} قطعة
              </p>
            </div>
            <p className="text-secondary text-[11.5px] font-medium">
              {props.price === null ? (
                "السعر غير متاح حالياً"
              ) : (
                <>
                  <span className="text-theme text-[16px] font-bold pe-2">
                    {covertToArabicNumber(props.price)}
                  </span>
                  ج.م / جرام
                </>
              )}
            </p>
            {props.desc && (
              <p className="text-secondary text-[12px]">{props.desc}</p>
            )}
          </div>
          <div className="flex p-3 items-center bg-bg group-hover:bg-primary rounded-md justify-center">
            <LeftArrow className="group-hover:stroke-white stroke-black" />
          </div>
        </div>
      </div>
    </Link>
  );
}
