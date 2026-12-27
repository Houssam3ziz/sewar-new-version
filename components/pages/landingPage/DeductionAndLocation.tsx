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
    <div className="mt-10 flex flex-col gap-8 px-5 sm:px-8 lg:px-20">
      <div className="flex flex-col items-start justify-between gap-5 rounded-3xl bg-bg p-5 sm:flex-row sm:items-center sm:p-7 lg:min-h-50 lg:rounded-[26px] lg:px-12">
        <div className="flex flex-col gap-2">
          <div className="self-start w-max bg-primary font-bold text-[11.5px] px-3 text-white py-1.5 rounded-full">
            لفترة محدودة
          </div>
          <h2 className="text-2xl font-black leading-[1.2] sm:text-[36px]">
            خصم ٥٠٪ على المصنعية
          </h2>
          <p className="text-sm text-secondary">
            على كل الخواتم والدبل عيار ٢١ — سعر الذهب زي ما هو، الخصم على أجر
            الصنعة بس
          </p>
        </div>
        <ButtonComp
          className="w-full rounded-xl bg-primary px-5 py-3 text-sm font-bold text-white sm:h-14 sm:w-auto sm:rounded-2xl sm:px-8 sm:py-0 sm:text-[15.5px]"
          link="/products"
          text="تسوّق العرض"
          type="button"
        />
      </div>
      <div className="grid grid-cols-1 overflow-hidden rounded-3xl border border-border lg:grid-cols-[9fr_7fr]">
        <div className="flex flex-col justify-center gap-3.5 p-5 sm:p-8 lg:px-12 lg:py-15">
          <h2 className="text-2xl font-black sm:text-[28px]">
            {showroom?.name || "زور معرضنا"}
          </h2>
          {contactDetails.map((info) => (
            <div className="flex gap-3 items-center" key={info.label}>
              <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-bg">
                <Image
                  alt={info.label}
                  width={19}
                  height={19}
                  src={info.icon}
                />
              </div>
              {info.href ? (
                <a className="text-[14.5px] font-medium" href={info.href}>
                  {info.desc}
                </a>
              ) : (
                <p className="text-[14.5px] font-medium">{info.desc}</p>
              )}
            </div>
          ))}
        </div>
        <div className="flex min-h-[220px] items-center justify-center lg:h-full">
          <Location geo={showroom?.geo ?? null} address={address ?? null} />
        </div>
      </div>
    </div>
  );
}
