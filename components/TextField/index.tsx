"use client";

import React, {
  ComponentPropsWithoutRef,
  forwardRef,
  Fragment,
  // useRef,
  useState,
} from "react";
import Image from "next/image";

interface TextFieldProps extends ComponentPropsWithoutRef<"input"> {
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  label?: string;
  value?: string | number | undefined;
  icon?: string;
  type?: string;
  variant?: "standard" | "underlined";
  inputSize?: "medium";
  noBorder?: boolean;
  error?: string;
  startIcon?: React.ReactElement;
  disabled?: boolean;
  className?: string;
  parent_classname?: string;
}
export const TextField = forwardRef<HTMLInputElement, TextFieldProps>(
  (
    {
      label,
      value,
      type,
      icon,
      // variant = "standard",
      // startIcon,
      // inputSize,
      // noBorder,
      error,
      disabled,
      className,
      onChange,
      required,
      width,
      dir,
      ...props
    },
    ref,
  ) => {
    const [toggleInput, setToggleInput] = useState(false);
    //  const inputRef = useRef<HTMLInputElement>(null);
    //  const handleFocus = () => {
    //    ref?.current?.focus();
    //  };
    return (
      <Fragment>
        <div className={`${props.parent_classname} `}>
          {label && (
            <label
              htmlFor={props.name}
              className="text-xs sm:text-sm font-marai font-semibold md:mb-2">
              {label}
              {required && (
                <span className="text-red-500 pl-1 font-semibold text-lg">
                  *
                </span>
              )}
            </label>
          )}
          <div
            className={`flex items-center justify-between relative ${
              label && "mt-2"
            }`}>
            {icon && (
              <div
                // onClick={handleFocus}
                className="absolute p-2 right-0">
                <div className="w-10">
                  <Image
                    src={icon}
                    alt="search"
                    width={20}
                    height={20}
                    className="object-contain "
                  />
                </div>
              </div>
            )}
            <input
              dir={dir}
              autoComplete="false"
              disabled={disabled}
              aria-label={label}
              ref={ref}
              name={props.name}
              value={value}
              required={required}
              onChange={(e) => onChange(e)}
              type={toggleInput ? "text" : type}
              {...props}
              className={`py-2 px-3 
              ${
                disabled
                  ? "text-secondary bg-red cursor-not-allowed focus:cursor-not-allowed"
                  : " bg"
              } transition-all placeholder-secondary placeholder:font-medium placeholder:text-sm bg-transparent outline-none text-md ${
                width ? width : "w-full"
              }  ${error && "border border-red-500"} ${
                type === "search" ? "rounded-2xl" : "rounded-lg"
              } ${className}`}
            />{" "}
            {/* <span
              className={`absolute p-0 top-1/2 -translate-y-1/2 ${
                dir === "ltr" ? "right-0" : "left-0"
              } `}
              onClick={() => setToggleInput((val) => !val)}>
              {type === "password" ? (
                <div
                  className={`w-5  ${
                    dir === "ltr" ? "mr-2" : "ml-2"
                  } mt-1 cursor-pointer self-center`}>
                  <Image
                    priority
                    alt="email"
                    src={`/icons/${toggleInput ? "eye-open.svg" : "eye.svg"}`}
                    layout="responsive"
                    objectFit="contain"
                    width="30"
                    height="30"
                    quality="100"
                  />
                </div>
              ) : null}
            </span> */}
          </div>
          {error ? (
            <p className="text-sm font-semibold text-red-500">{error}</p>
          ) : (
            ""
          )}
        </div>
      </Fragment>
    );
  },
);

TextField.displayName = "Form Input";
