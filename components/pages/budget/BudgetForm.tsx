"use client";

import Image from "next/image";
import { Loader2 } from "lucide-react";
import {
  budgetLiveNote,
  bullionKarats,
  bullionMinWeights,
  shabkaKarats,
  shabkaMixedKaratLabel,
  shabkaPriorities,
} from "@/constants/budget";
import type {
  BudgetMode,
  IBudgetPieceCategory,
  ShabkaKaratMode,
  ShabkaPieceKey,
  ShabkaPriority,
} from "@/interfaces/budget";
import type { StorefrontKarat } from "@/interfaces/services/storefront";
import { cn } from "@/lib/utils";
import { covertToArabicNumber } from "@/utils/formatters";
import { BudgetAmountInput, BudgetPresetChips } from "./controls";
import { formatPounds } from "./helpers";

function Section({
  title,
  hint,
  children,
}: {
  title: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <fieldset className="mt-4.5 border-t border-border pt-4.5">
      <legend className="sr-only">{title}</legend>
      <p aria-hidden="true" className="text-[13.5px] leading-[1.45] font-bold text-textprimary">
        {title}
      </p>
      {hint && (
        <p className="mt-1 text-[11.5px] leading-4.5 text-secondary">{hint}</p>
      )}
      <div className="mt-2.5">{children}</div>
    </fieldset>
  );
}

const chip = (active: boolean) =>
  cn(
    "flex-1 rounded-xl py-2.5 text-[12.5px] font-bold whitespace-nowrap transition-colors",
    active ? "bg-primary text-white" : "bg-bg text-textprimary hover:bg-border",
  );

/**
 * Figma «Karat picker» (3554:47383 / 3552:47387): segmented. One choice, or
 * several with `multiple` (each segment toggles; `onChange` gets the toggled value).
 */
function Segments<T extends string | number>({
  options,
  value,
  onChange,
  size = "md",
  label,
  multiple = false,
}: {
  options: { value: T; label: string }[];
  value: T | T[];
  onChange: (value: T) => void;
  /** md = the form-wide control (dark when on), sm = inside a piece card (gold). */
  size?: "md" | "sm";
  label: string;
  multiple?: boolean;
}) {
  return (
    <div
      role={multiple ? "group" : "radiogroup"}
      aria-label={label}
      className={cn(
        "flex gap-1 border border-border p-0.75",
        size === "md" ? "rounded-xl bg-bg" : "rounded-[10px] bg-white",
      )}>
      {options.map((option) => {
        const active = Array.isArray(value) ? value.includes(option.value) : option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role={multiple ? undefined : "radio"}
            aria-checked={multiple ? undefined : active}
            aria-pressed={multiple ? active : undefined}
            onClick={() => onChange(option.value)}
            className={cn(
              "min-w-0 flex-1 text-xs leading-4.5 font-bold whitespace-nowrap transition-colors",
              size === "md" ? "rounded-[9px] py-2" : "rounded-lg py-1.5",
              active
                ? size === "md"
                  ? "bg-textprimary text-white"
                  : "bg-primary text-white"
                : "text-textprimary/70 hover:text-textprimary",
            )}>
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

const karatOptions = shabkaKarats.map((karat) => ({
  value: karat as StorefrontKarat,
  label: `عيار ${covertToArabicNumber(karat)}`,
}));

export interface BudgetFormProps {
  mode: BudgetMode;
  digits: string;
  onDigitsChange: (digits: string) => void;
  error: string | null;
  /** Bullion: one karat. */
  karat: StorefrontKarat;
  onKaratChange: (karat: StorefrontKarat) => void;
  /** Shabka: one karat for every piece, or «متنوع». */
  karatMode: ShabkaKaratMode;
  onKaratModeChange: (mode: ShabkaKaratMode) => void;
  /** Shabka: each piece's karat(s) — multi-select; follows `karatMode` unless «متنوع». */
  pieceKarats: Record<ShabkaPieceKey, StorefrontKarat[]>;
  onPieceKaratToggle: (key: ShabkaPieceKey, karat: StorefrontKarat) => void;
  minWeight: number;
  onMinWeightChange: (grams: number) => void;
  pieces: IBudgetPieceCategory[];
  selectedPieces: ShabkaPieceKey[];
  onTogglePiece: (key: ShabkaPieceKey) => void;
  shares: Partial<Record<ShabkaPieceKey, number>>;
  priority: ShabkaPriority;
  onPriorityChange: (priority: ShabkaPriority) => void;
  loading: boolean;
  onSubmit: () => void;
}

/** Figma «Budget Form» (482:8526 shabka / 482:7989 bullion). */
export default function BudgetForm(props: BudgetFormProps) {
  const amount = props.digits ? Number(props.digits) : null;

  return (
    <form
      id="budget-form"
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        props.onSubmit();
      }}
      className="flex w-full flex-col rounded-[22px] border border-border bg-white p-5 shadow-[0px_6px_22px_0px_rgba(41,33,26,0.06)] scroll-mt-4 lg:sticky lg:top-6 lg:w-85 lg:shrink-0">
      <label
        htmlFor="budget-amount"
        className="text-[17px] leading-[1.45] font-black text-textprimary">
        ميزانيتك
      </label>
      <div className="mt-3">
        <BudgetAmountInput
          id="budget-amount"
          digits={props.digits}
          onChange={props.onDigitsChange}
          invalid={Boolean(props.error)}
          describedBy={props.error ? "budget-amount-error" : undefined}
        />
      </div>
      {props.error && (
        <p id="budget-amount-error" role="alert" className="mt-1.5 text-xs font-bold text-danger">
          {props.error}
        </p>
      )}
      <div className="mt-2.5">
        <BudgetPresetChips
          amount={amount}
          onPick={(value) => props.onDigitsChange(String(value))}
        />
      </div>

      {props.mode === "bullion" ? (
        <Section title="العيار">
          <div className="flex gap-2">
            {bullionKarats.map((karat) => (
              <button
                key={karat}
                type="button"
                aria-pressed={props.karat === karat}
                onClick={() => props.onKaratChange(karat)}
                className={chip(props.karat === karat)}>
                عيار {covertToArabicNumber(karat)}
              </button>
            ))}
          </div>
        </Section>
      ) : (
        <Section
          title="العيار"
          hint={`عيار واحد لكل القطع، أو «${shabkaMixedKaratLabel}» وحدّد عيار كل قطعة تحت`}>
          <Segments<ShabkaKaratMode>
            label="العيار"
            options={[...karatOptions, { value: "mixed", label: shabkaMixedKaratLabel }]}
            value={props.karatMode}
            onChange={props.onKaratModeChange}
          />
        </Section>
      )}

      {props.mode === "bullion" ? (
        <Section title="أصغر سبيكة تقبلها" hint="السبايك الأصغر مصنعيتها على الجرام أعلى.">
          <div className="flex gap-2">
            {bullionMinWeights.map((grams) => (
              <button
                key={grams}
                type="button"
                aria-pressed={props.minWeight === grams}
                onClick={() => props.onMinWeightChange(grams)}
                className={cn(
                  chip(props.minWeight === grams),
                  props.minWeight === grams && "bg-textprimary",
                )}>
                {covertToArabicNumber(grams)} ج
              </button>
            ))}
          </div>
        </Section>
      ) : (
        <>
          {props.pieces.length > 0 && (
            <Section
              title="عايز الشبكة تحتوي على"
              hint="علّم القطع اللي عايزها، وتقدر تختار عيار أو أكتر لكل قطعة لوحدها">
              {/* Our priority order (ring, mahbas, …), not the mock's. */}
              <ul className="flex flex-col gap-2">
                {props.pieces.map((piece) => {
                  const checked = props.selectedPieces.includes(piece.key);
                  const share = props.shares[piece.key];
                  return (
                    <li
                      key={piece.key}
                      className={cn(
                        "flex flex-col gap-2.5 rounded-[14px] border bg-white px-3.5 py-3 transition-colors",
                        checked ? "border-primary" : "border-border",
                      )}>
                      <label className="flex cursor-pointer items-center gap-2.5">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => props.onTogglePiece(piece.key)}
                          className="peer sr-only"
                        />
                        <span
                          aria-hidden="true"
                          className={cn(
                            "flex size-5 shrink-0 items-center justify-center rounded-md peer-focus-visible:ring-2 peer-focus-visible:ring-primary/40",
                            checked
                              ? "bg-primary"
                              : "border-[1.5px] border-secondary/45 bg-white",
                          )}>
                          {checked && (
                            <Image
                              src="/icons/budget/tick-square.svg"
                              alt=""
                              width={13}
                              height={13}
                            />
                          )}
                        </span>
                        <span
                          className={cn(
                            "flex min-w-0 flex-1 flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[13.5px] leading-5",
                            checked ? "font-bold text-textprimary" : "font-medium text-secondary",
                          )}>
                          {piece.label}
                          {piece.priority <= 2 && (
                            <span className="rounded-full bg-primary/15 px-1.5 py-0.5 text-[10px] leading-none font-bold text-theme">
                              {piece.priority === 1 ? "الأولوية الأولى" : "الأولوية التانية"}
                            </span>
                          )}
                        </span>
                        {checked && share !== undefined && (
                          <span className="shrink-0 text-[11px] text-secondary">
                            لحد {formatPounds(share)} ج.م
                          </span>
                        )}
                      </label>
                      {checked && (
                        <Segments<StorefrontKarat>
                          size="sm"
                          multiple
                          label={`عيار ${piece.label} (تقدر تختار أكتر من عيار)`}
                          options={karatOptions}
                          value={props.pieceKarats[piece.key] ?? []}
                          onChange={(karat) => props.onPieceKaratToggle(piece.key, karat)}
                        />
                      )}
                    </li>
                  );
                })}
              </ul>
            </Section>
          )}
          <Section title="الأولوية عندك">
            <div className="flex gap-1 rounded-[13px] bg-bg p-1">
              {shabkaPriorities.map((option) => {
                const active = option.value === props.priority;
                return (
                  <button
                    key={option.value}
                    type="button"
                    aria-pressed={active}
                    onClick={() => props.onPriorityChange(option.value)}
                    className={cn(
                      "flex-1 rounded-[10px] py-2.25 text-xs font-bold transition-colors",
                      active
                        ? "bg-white text-textprimary shadow-[0px_2px_6px_0px_rgba(41,33,26,0.08)]"
                        : "text-secondary",
                    )}>
                    {option.label}
                  </button>
                );
              })}
            </div>
          </Section>
        </>
      )}

      <button
        type="submit"
        disabled={props.loading}
        className="mt-4.5 flex w-full items-center justify-center gap-2.25 rounded-[15px] bg-primary py-4 text-[14.5px] font-bold text-white transition-opacity hover:opacity-90 disabled:opacity-70">
        {props.loading ? (
          <Loader2 aria-hidden="true" className="size-4.5 animate-spin" />
        ) : (
          <Image src="/icons/magicpen.svg" alt="" width={18} height={18} />
        )}
        {props.mode === "bullion" ? "احسبلي التركيبة" : "رشّحلي الباقات"}
      </button>
      <p className="mt-3 text-[10.5px] leading-[1.6] text-secondary">
        {budgetLiveNote}
      </p>
    </form>
  );
}
