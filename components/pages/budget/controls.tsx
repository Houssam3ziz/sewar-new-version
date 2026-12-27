"use client";

import Image from "next/image";
import { budgetModes, budgetPresets } from "@/constants/budget";
import type { BudgetMode } from "@/interfaces/budget";
import { cn } from "@/lib/utils";
import { covertToArabicNumber } from "@/utils/formatters";
import { normalizeAmountInput } from "./helpers";

type TabsVariant = "page" | "home" | "dark";

/** «شبكة وخطوبة / سبائك واستثمار» segmented tabs. */
export function BudgetModeTabs({
  mode,
  onChange,
  variant = "page",
  className,
}: {
  mode: BudgetMode;
  onChange: (mode: BudgetMode) => void;
  variant?: TabsVariant;
  className?: string;
}) {
  return (
    <div
      role="tablist"
      aria-label="نوع الترشيح"
      className={cn(
        "flex gap-1 rounded-full p-1.25",
        variant === "dark"
          ? "w-full bg-white/10"
          : "w-max max-w-full border border-border bg-white",
        className,
      )}>
      {budgetModes.map((option) => {
        const active = option.value === mode;
        return (
          <button
            key={option.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(option.value)}
            className={cn(
              "flex items-center justify-center gap-2 rounded-full px-4 py-2.5 text-[13.5px] font-bold whitespace-nowrap transition-colors sm:px-5.5",
              variant === "dark" && "flex-1 py-3 text-sm",
              active
                ? variant === "page"
                  ? "bg-textprimary text-white"
                  : variant === "home"
                    ? "bg-primary text-white"
                    : "bg-linear-to-l from-light-primary to-primary text-white"
                : variant === "dark"
                  ? "text-white/70"
                  : "text-secondary",
            )}>
            {variant !== "dark" && (
              <Image
                src={active ? option.activeIcon : option.idleIcon}
                alt=""
                width={16}
                height={16}
                className={cn(!active && variant === "page" && "opacity-60")}
              />
            )}
            {variant === "dark" ? option.shortLabel : option.label}
          </button>
        );
      })}
    </div>
  );
}

/** Budget amount field: Arabic digits, «ج.م» suffix. */
export function BudgetAmountInput({
  digits,
  onChange,
  invalid,
  variant = "page",
  id,
  describedBy,
}: {
  digits: string;
  onChange: (digits: string) => void;
  invalid?: boolean;
  variant?: "page" | "home";
  id?: string;
  describedBy?: string;
}) {
  const display = digits ? covertToArabicNumber(Number(digits)) : "";
  return (
    <label
      htmlFor={id}
      className={cn(
        "flex w-full min-w-0 items-center gap-2 overflow-hidden border-[1.5px] focus-within:ring-2 focus-within:ring-primary/30",
        variant === "page"
          ? "rounded-2xl bg-bg py-3 ps-4.5 pe-4"
          : "h-15 rounded-[14px] bg-white px-5",
        invalid
          ? "border-danger"
          : variant === "page"
            ? "border-primary/50"
            : "border-primary",
      )}>
      <span className="sr-only">ميزانيتك بالجنيه</span>
      <input
        id={id}
        type="text"
        inputMode="numeric"
        autoComplete="off"
        dir="rtl"
        placeholder={covertToArabicNumber(200000)}
        value={display}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        onChange={(event) => onChange(normalizeAmountInput(event.target.value))}
        className={cn(
          "min-w-0 flex-1 bg-transparent font-black text-textprimary tabular-nums outline-none placeholder:text-secondary/50",
          variant === "page" ? "text-[28px] leading-[1.15]" : "text-2xl",
        )}
      />
      <span
        className={cn(
          "shrink-0 text-secondary",
          variant === "page" ? "text-[13px] font-bold" : "text-sm font-medium",
        )}>
        ج.م
      </span>
    </label>
  );
}

/** «٥٠ ألف … ٣٠٠ ألف» quick amounts. */
export function BudgetPresetChips({
  amount,
  onPick,
  variant = "page",
}: {
  amount: number | null;
  onPick: (amount: number) => void;
  variant?: "page" | "home";
}) {
  return (
    <div
      className={cn(
        "flex gap-2",
        variant === "page" ? "w-full gap-1.75" : "flex-wrap",
      )}>
      {budgetPresets.map((preset) => {
        const active = preset.amount === amount;
        return (
          <button
            key={preset.amount}
            type="button"
            aria-pressed={active}
            onClick={() => onPick(preset.amount)}
            className={cn(
              "rounded-full font-bold whitespace-nowrap transition-colors",
              variant === "page"
                ? "flex-1 py-2 text-[11px]"
                : "border px-4.5 py-2 text-[13px]",
              active
                ? "border-textprimary bg-textprimary text-white"
                : variant === "page"
                  ? "bg-bg text-secondary hover:text-textprimary"
                  : "border-border bg-white text-textprimary hover:border-primary",
            )}>
            {preset.label}
          </button>
        );
      })}
    </div>
  );
}
