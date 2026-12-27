import Image from "next/image";
import { ImageOff } from "lucide-react";
import { useState } from "react";
import type { CartLine } from "@/interfaces/services/webApi";
import { covertToArabicNumber } from "@/utils/formatters";
import ControllerSet from "./ControllerSet";

interface CartUnitProps {
  lines: CartLine[];
  issues: { line_id: number | null; message_ar: string }[];
  isDrawer?: boolean;
  mutationPending: boolean;
  onUpdateQuantity: (lineId: number, quantity: number) => void;
  onRemove: (lineId: number) => void;
}

function CartProductImage({
  line,
  isDrawer,
}: {
  line: CartLine;
  isDrawer: boolean;
}) {
  const [failed, setFailed] = useState(false);

  return (
    <div
      className={`relative flex shrink-0 items-center justify-center overflow-hidden bg-bg ${
        isDrawer
          ? "size-[76px] rounded-[14px]"
          : "size-[72px] rounded-[14px] sm:size-24 sm:rounded-2xl"
      }`}>
      {line.product.image && !failed ? (
        <Image
          alt={line.product.name}
          src={line.product.image}
          fill
          unoptimized
          sizes="96px"
          className="object-cover"
          onError={() => setFailed(true)}
        />
      ) : (
        <div
          className="flex flex-col items-center gap-1 text-secondary"
          role="img"
          aria-label={`صورة ${line.product.name} غير متاحة`}>
          <ImageOff aria-hidden="true" size={22} strokeWidth={1.5} />
          <span className="text-[9px]">الصورة غير متاحة</span>
        </div>
      )}
    </div>
  );
}

function Breakdown({ line, className }: { line: CartLine; className: string }) {
  return (
    <p className={`text-secondary ${className}`}>
      ذهب {covertToArabicNumber(line.gold_amount)} + مصنعية{" "}
      {covertToArabicNumber(line.making_amount)}
      {line.stones_amount > 0 &&
        ` + أحجار ${covertToArabicNumber(line.stones_amount)}`}
    </p>
  );
}

function LinePrice({ line, isDrawer }: { line: CartLine; isDrawer: boolean }) {
  return (
    <p
      className={`whitespace-nowrap font-black text-textprimary ${
        isDrawer ? "text-[15px]" : "text-[17px] sm:text-[19px]"
      }`}>
      {covertToArabicNumber(line.line_total)}{" "}
      <span
        className={`font-medium text-secondary ${
          isDrawer ? "text-[10px]" : "text-[11px]"
        }`}>
        ج.م
      </span>
    </p>
  );
}

function Chips({ line, isDrawer }: { line: CartLine; isDrawer: boolean }) {
  const chip = `rounded-full bg-bg font-medium text-secondary ${
    isDrawer ? "px-2 py-[3px] text-[10px]" : "px-[9px] py-1 text-[11px]"
  }`;

  return (
    <div className={`flex flex-wrap items-center ${isDrawer ? "gap-1.5" : "gap-[7px]"}`}>
      <span className={chip}>عيار {covertToArabicNumber(line.karat)}</span>
      <span className={chip}>{covertToArabicNumber(line.gross_grams)} جرام</span>
      {line.options?.size && (
        <span className={chip}>المقاس {line.options.size}</span>
      )}
      {!isDrawer && line.making_discount_pct > 0 && (
        <span
          className={`rounded-full bg-primary/16 font-bold text-theme ${
            isDrawer ? "px-2 py-[3px] text-[10px]" : "px-[9px] py-1 text-[10.5px]"
          }`}>
          خصم {covertToArabicNumber(line.making_discount_pct)}٪ على المصنعية
        </span>
      )}
    </div>
  );
}

export default function CartUnit({
  lines,
  issues,
  isDrawer = false,
  mutationPending,
  onUpdateQuantity,
  onRemove,
}: CartUnitProps) {
  return (
    <div
      className={
        isDrawer
          ? "flex flex-col"
          : "flex flex-col gap-3 sm:gap-0 sm:rounded-[20px] sm:border sm:border-border sm:bg-white sm:px-5 sm:py-1.5"
      }>
      {lines.map((line) => {
        const lineIssue = issues.find((issue) => issue.line_id === line.id);
        const isMadeToOrder = line.product.type === "made_to_order";
        const issueText = (!line.purchasable || lineIssue) && (
          <p className="text-xs font-bold text-red-600" role="status">
            {lineIssue?.message_ar || "هذا المنتج غير متاح للشراء حالياً."}
          </p>
        );
        const controls = (
          <ControllerSet
            compact={isDrawer}
            quantity={isMadeToOrder ? line.qty : 1}
            canChangeQuantity={isMadeToOrder}
            disabled={mutationPending}
            onIncrease={() => onUpdateQuantity(line.id, line.qty + 1)}
            onDecrease={() => onUpdateQuantity(line.id, line.qty - 1)}
            onRemove={() => onRemove(line.id)}
          />
        );

        if (isDrawer) {
          return (
            <article
              key={line.id}
              className="flex items-center gap-3 border-b border-border py-4 last:border-b-0">
              <CartProductImage line={line} isDrawer />
              <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                <h3 className="truncate text-[13px] font-bold text-textprimary">
                  {line.product.name}
                </h3>
                <Chips line={line} isDrawer />
                <Breakdown line={line} className="text-[10px]" />
                {issueText}
              </div>
              <div className="flex shrink-0 flex-col items-end gap-[9px]">
                <LinePrice line={line} isDrawer />
                {controls}
              </div>
            </article>
          );
        }

        return (
          <article
            key={line.id}
            className="flex min-w-0 flex-col gap-3 rounded-[20px] border border-border bg-white p-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6 sm:rounded-none sm:border-0 sm:border-b sm:bg-transparent sm:px-0 sm:py-[18px] sm:last:border-b-0">
            <div className="flex min-w-0 items-center gap-3 sm:gap-3.5">
              <CartProductImage line={line} isDrawer={false} />
              <div className="flex min-w-0 flex-1 flex-col gap-2">
                <h3 className="truncate text-sm font-bold text-textprimary sm:text-[15px]">
                  {line.product.name}
                </h3>
                <Chips line={line} isDrawer={false} />
                {issueText}
              </div>
              <div className="shrink-0 self-start pt-1 sm:hidden">
                <LinePrice line={line} isDrawer={false} />
              </div>
            </div>
            <div className="flex items-center justify-between gap-3 border-t border-border pt-3 sm:justify-end sm:gap-4 sm:border-t-0 sm:pt-0">
              <div className="hidden flex-col gap-[3px] sm:flex">
                <LinePrice line={line} isDrawer={false} />
                <Breakdown line={line} className="text-[10.5px]" />
              </div>
              <Breakdown line={line} className="min-w-0 text-[10.5px] sm:hidden" />
              {controls}
            </div>
          </article>
        );
      })}
    </div>
  );
}
