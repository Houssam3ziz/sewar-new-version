import ButtonComp from "@/components/button";
import Location from "./Location";
import { contactDetails } from "@/constants/contactDetails";
import Image from "next/image";

export default function DeductionAndLocation() {
  return (
    <div className="px-20 mt-10 flex flex-col">
      <div className="bg-bg p-7 flex rounded-3xl justify-between items-center">
        <div className="">
          <div className="self-start w-max bg-primary font-bold text-[11.5px] px-3 text-white py-1.5 rounded-full">
            لفترة محدودة
          </div>
          <h2 className="font-black text-[36px]">خصم ٥٠٪ على المصنعية</h2>
          <p className="text-sm text-secondary">
            على كل الخواتم والدبل عيار ٢١ — سعر الذهب زي ما هو، الخصم على أجر
            الصنعة بس
          </p>
        </div>
        <ButtonComp
          className="bg-primary font-bold text-white text-sm px-5 py-3 rounded-xl"
          link=""
          text="تسوّق العرض"
          type="button"
        />
      </div>
      <div className="mt-10 grid grid-cols-11 border border-border overflow-hidden rounded-2xl">
        <div className="col-span-6 py-11 ps-12 flex flex-col gap-2 justify-center">
          <h2 className="font-black text-[30px]">زور معرضنا</h2>
          {contactDetails.map((info, index: number) => (
            <div className="flex gap-3 items-center" key={index}>
              <div className="bg-bg rounded-xl p-2">
                <Image
                  alt={info.label}
                  width={20}
                  height={20}
                  src={info.icon}
                />
              </div>
              <p className="text-[14.5px] font-medium ">{info.desc}</p>
            </div>
          ))}
        </div>
        <div className="col-span-5 flex justify-center items-center h-full">
          <Location />
        </div>
      </div>
    </div>
  );
}
