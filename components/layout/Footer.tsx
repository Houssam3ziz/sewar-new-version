import { footerLinks, footerSocials } from "@/constants/footerLinks";
import Image from "next/image";
import Link from "next/link";

export default function Footer() {
  return (
    <div className="px-20 bg-bDeep">
      <div className="pt-14 grid grid-cols-4 gap-5 pb-10 border-b border-b-white/12">
        <div className="flex flex-col gap-2">
          <Image alt="سِوار" src="/logo.svg" width={82} height={58} />
          <p className="text-secondary text-[13px] max-w-10/12">
            مجوهرات سوار للذهب — كل قطعة موزونة ومدموغة من مصلحة الدمغة
            والموازين المصرية.
          </p>
          <div className="flex gap-1">
            {footerSocials.map((Social, index: number) => (
              <Link
                className="bg-white/10 p-2.5 rounded-xl cursor-pointer"
                key={index}
                href={Social.link}>
                <Image
                  alt={Social.label}
                  src={Social.icon}
                  width={18}
                  height={18}
                />
              </Link>
            ))}
          </div>
        </div>
        {footerLinks.map((linkSet, index: number) => (
          <div key={index} className="flex flex-col gap-2 col-span-1">
            <h5 className="font-bold text-[15px] text-white">
              {linkSet.title}
            </h5>
            {linkSet.links.map((link, y: number) => (
              <Link
                className="text-secondary text-[14px]"
                href={link.link}
                key={y}>
                {link.label}
              </Link>
            ))}
          </div>
        ))}
      </div>
      <div className="flex justify-between text-[12.5px] text-secondary py-10">
        <p>© ٢٠٢٦ سِوار للمجوهرات — جميع الحقوق محفوظة</p>
        <p>فيزا · ماستركارد · انستا باي · الدفع عند الاستلام</p>
      </div>
    </div>
  );
}
