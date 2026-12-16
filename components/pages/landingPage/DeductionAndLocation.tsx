import ButtonComp from "@/components/button";
import Location from "./Location";
import Image from "next/image";
import type { StoreConfig } from "@/interfaces/services/webApi";

export default function DeductionAndLocation({
  store,
}: {
  store: StoreConfig | null;
}) {
  const showroom = store?.showrooms?.[0];
  const address = showroom?.address || store?.address;
  const workingHours = showroom?.hours || store?.working_hours;
  const phone =
    showroom?.phone || store?.contacts?.phone || store?.contacts?.whatsapp;
  const contactDetails: {
    label: string;
    desc: string;
    icon: string;
    href?: string;
  }[] = [];

  if (address) {
    contactDetails.push({
      label: "العنوان",
      desc: address,
      icon: "/icons/location.svg",
    });
  }
  if (workingHours) {
    contactDetails.push({
      label: "مواعيد العمل",
      desc: workingHours,
      icon: "/icons/clock.svg",
    });
  }
  if (phone) {
    contactDetails.push({
      label: "الهاتف",
      desc: phone,
      icon: "/icons/call.svg",
      href: `tel:${phone}`,
    });
  }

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
          <h2 className="font-black text-[30px]">
            {showroom?.name || "زور معرضنا"}
          </h2>
          {contactDetails.map((info) => (
            <div className="flex gap-3 items-center" key={info.label}>
              <div className="bg-bg rounded-xl p-2">
                <Image
                  alt={info.label}
                  width={20}
                  height={20}
                  src={info.icon}
                />
              </div>
              {info.href ? (
                <a
                  className="text-[14.5px] font-medium"
                  href={info.href}>
                  {info.desc}
                </a>
              ) : (
                <p className="text-[14.5px] font-medium">{info.desc}</p>
              )}
            </div>
          ))}
        </div>
        <div className="col-span-5 flex justify-center items-center h-full">
          <Location geo={showroom?.geo ?? null} address={address ?? null} />
        </div>
      </div>
    </div>
  );
}
