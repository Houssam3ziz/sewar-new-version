import { Iheading } from "@/interfaces/headingInerface";
import Image from "next/image";
import Link from "next/link";

export default function SectionHeading(props: Iheading) {
  return (
    <div className="flex justify-between items-center pt-18 pb-7">
      <div className="">
        <h3 className="text-[34px] font-black">{props.title}</h3>
        <p className="text-secondary text-[15px]">{props.dsec}</p>
      </div>
      {props.btn?.link && (
        <div className="bg-bg px-5 py-3 font-bold text-theme rounded-full">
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
