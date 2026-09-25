"use client";

import { IButton } from "@/interfaces/ButtonInterface";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Fragment } from "react/jsx-runtime";

export default function ButtonComp(props: IButton) {
  const router = useRouter();
  const handleRedirect = () => {
    router.push(props.link ? props.link : "");
  };
  return (
    <Fragment>
      {props.link ? (
        <Link className="w-full" href={props.link} passHref>
          <button
            onClick={props.redirect ? handleRedirect : props.onClick}
            disabled={props.disabled}
            className={props.className}>
            <div
              className={`flex cursor-pointer justify-center items-center gap-3 ${props.reverseIcon && "flex-row-reverse"}`}>
              {props.icon && (
                <div>
                  <Image
                    alt={props.text}
                    src={props.icon}
                    width={20}
                    height={20}
                  />
                </div>
              )}
              <p>{props.text}</p>
            </div>
          </button>
        </Link>
      ) : (
        <button
          onClick={props.redirect ? handleRedirect : props.onClick}
          disabled={props.disabled}
          className={props.className}>
          <div
            className={`flex cursor-pointer justify-center items-center gap-3 ${props.reverseIcon && "flex-row-reverse"}`}>
            {props.icon && (
              <div>
                <Image
                  alt={props.text}
                  src={props.icon}
                  width={20}
                  height={20}
                />
              </div>
            )}
            <p>{props.text}</p>
          </div>
        </button>
      )}
    </Fragment>
  );
}
