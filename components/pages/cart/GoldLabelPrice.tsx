import Image from "next/image";
import React from "react";

export default function GoldLabelPrice({
  isDrawer = false,
}: {
  isDrawer?: boolean;
}) {
  return (
    <div
      className={`${isDrawer ? "px-2" : "px-4.5  rounded-2xl"} py-3.5  bg-[#DCA60D1A] justify-between flex items-center border border-[#DCA60D59]`}>
      <div className="flex items-center gap-2">
        <Image
          alt="gold price timer"
          src="/icons/timer.svg"
          width={19}
          height={19}
        />
        <h2 className="text-sm font-bold">
          <span className={`${isDrawer && "hidden"}`}>
            {" "}
            — بعد انتهاء الوقت الأسعار هتتحدّث تلقائيا
          </span>{" "}
          سعر الذهب متثبّت لطلبك
        </h2>
      </div>
      <p className="bg-white px-3 py-1 text-theme font-black rounded-full">
        ٥:٠٠
      </p>
    </div>
  );
}
