import Location from "./Location";
import MakingChargePromo from "./MakingChargePromo";
import { storeHasShowroom } from "./homeLink";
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
  // Same rule as the hero «زيارة المعرض» CTA, so `/#showroom` always has a target.
  const hasShowroom = storeHasShowroom(store);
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
      <MakingChargePromo hasShowroom={hasShowroom} />
      {hasShowroom && (
        <div
          id="showroom"
          className="grid scroll-mt-28 grid-cols-1 overflow-hidden rounded-3xl border border-border lg:grid-cols-[9fr_7fr]">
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
      )}
    </div>
  );
}
