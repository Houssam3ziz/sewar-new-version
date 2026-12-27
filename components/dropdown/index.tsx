"use client";

import { ChevronDown } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

export interface IDropdownOption {
  value: string;
  label: string;
}

/**
 * The site's dropdown (replaces native <select>): white rounded panel, soft
 * shadow, gold check on the chosen item, RTL. Built on Base UI Select.
 *
 * - `field`: a full input box (h-12, bg-bg, like the text inputs).
 * - `bare`: fills a parent box that already draws the border (checkout fields).
 * - `mini`: small inline control.
 */
export default function Dropdown({
  id,
  value,
  onChange,
  options,
  placeholder = "اختار",
  disabled = false,
  required = false,
  invalid = false,
  describedBy,
  ariaLabel,
  onClose,
  variant = "field",
  className,
}: {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  options: IDropdownOption[];
  placeholder?: string;
  disabled?: boolean;
  required?: boolean;
  invalid?: boolean;
  describedBy?: string;
  ariaLabel?: string;
  /** Called when the list closes (use as "touched" instead of blur). */
  onClose?: () => void;
  variant?: "field" | "bare" | "mini";
  className?: string;
}) {
  const label = (current: string | null) =>
    options.find((option) => option.value === current)?.label ?? null;

  return (
    <Select
      value={value || null}
      onValueChange={(next) => onChange((next as string | null) ?? "")}
      onOpenChange={(open) => {
        if (!open) onClose?.();
      }}
      items={options}
      disabled={disabled}>
      <SelectTrigger
        id={id}
        aria-label={ariaLabel}
        aria-invalid={invalid || undefined}
        aria-required={required || undefined}
        aria-describedby={describedBy}
        className={cn(
          "w-full cursor-pointer gap-2 border-0 bg-transparent p-0 shadow-none focus-visible:ring-0 disabled:cursor-not-allowed [&>svg:last-child]:hidden",
          variant === "field" &&
            "h-12! rounded-xl border border-transparent bg-bg px-4 transition focus-visible:border-primary focus-visible:bg-white data-popup-open:border-primary data-popup-open:bg-white aria-invalid:border-red-400",
          variant === "bare" && "h-full! min-w-0 flex-1",
          variant === "mini" &&
            "h-7! w-auto rounded-lg border border-border bg-white px-2.5 data-popup-open:border-primary",
          className,
        )}>
        <SelectValue
          className={cn(
            "min-w-0 truncate",
            variant === "mini" ? "text-[11px] font-bold" : "text-sm",
            value ? "font-bold text-textprimary" : "font-normal text-secondary",
          )}>
          {(current: string | null) => label(current) ?? placeholder}
        </SelectValue>
        <ChevronDown
          aria-hidden="true"
          size={variant === "mini" ? 14 : 18}
          strokeWidth={1.6}
          className="pointer-events-none shrink-0 text-secondary transition-transform in-data-popup-open:rotate-180"
        />
      </SelectTrigger>
      {/* At least the trigger's width, wider when an option's text needs it (mini). */}
      <SelectContent
        alignItemWithTrigger={false}
        sideOffset={6}
        className="w-max max-w-[min(22rem,calc(100vw-2rem))] min-w-(--anchor-width)">
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
