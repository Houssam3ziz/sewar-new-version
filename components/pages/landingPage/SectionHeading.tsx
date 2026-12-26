import { Iheading } from "@/interfaces/headingInerface";
import Image from "next/image";
import Link from "next/link";

export default function SectionHeading(props: Iheading) {
  return (
    <div className="flex items-center justify-between gap-2 pb-5 pt-12 sm:pb-7 sm:pt-18">
      <div className="min-w-0">
        <h3 className="text-xl font-black sm:text-[34px]">{props.title}</h3>
        <p className="text-xs text-secondary sm:text-[15px]">{props.dsec}</p>
      </div>
      {props.btn?.disabled && (
        <span
          aria-disabled="true"
          className="flex shrink-0 cursor-not-allowed items-center gap-2 rounded-full bg-bg px-3 py-2 text-xs font-bold text-theme opacity-50 sm:px-5 sm:py-3 sm:text-sm">
          <span>{props.btn.btntxt}</span>
          <Image alt="" src="/icons/left.svg" width={7} height={7} />
        </span>
      )}
      {props.btn?.link && !props.btn.disabled && (
        <div className="shrink-0 rounded-full bg-bg px-3 py-2 text-xs font-bold text-theme sm:px-5 sm:py-3 sm:text-sm">
          <Link
            className="flex items-center gap-2"
            href={props.btn?.link}
            passHref>
            <p>{props.btn?.btntxt}</p>
            <Image
              alt={props.title}
              src="/icons/left.svg"
              width={7}
              height={7}
            />
          </Link>
        </div>
      )}
    </div>
  );
}
