import { ComponentPropsWithRef } from "react";

export interface IButton {
  text: string;
  onClick?: () => void;
  redirect?: boolean;
  link?: string;
  type?: ComponentPropsWithRef<"button">["type"];
  isLoading?: boolean;
  disabled?: boolean;
  icon?: string;
  className?: string;
  reverseIcon?: boolean;
}
