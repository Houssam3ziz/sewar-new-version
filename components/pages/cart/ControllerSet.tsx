import { IControllerSet } from "@/interfaces/controllerSet";
import { covertToArabicNumber } from "@/utils/formatters";
import Image from "next/image";
import React from "react";

export default function ControllerSet({
  quantity,
  canChangeQuantity,
  disabled,
  onIncrease,
  onDecrease,
  onRemove,
  compact = false,
}: IControllerSet & { compact?: boolean }) {
  const stepButton = `flex shrink-0 cursor-pointer items-center justify-center bg-white disabled:cursor-not-allowed disabled:opacity-50 ${
    compact ? "size-5 rounded-[7px]" : "size-7 rounded-[9px]"
  }`;

  return (
    <div className={`flex items-center ${compact ? "gap-[7px]" : "gap-4"}`}>
      {canChangeQuantity ? (
        <div
          className={`flex items-center bg-bg ${
            compact ? "rounded-[9px] p-[3px]" : "rounded-xl p-[5px]"
          }`}>
          <button
            type="button"
            aria-label="زيادة الكمية"
            disabled={disabled}
            onClick={onIncrease}
            className={stepButton}>
            <Image alt="" aria-hidden="true" src="/icons/inc.svg" width={7} height={7} />
          </button>
          <span
            aria-live="polite"
            className={`text-center font-bold text-textprimary ${
              compact ? "w-6 text-xs" : "w-[34px] text-[13.5px]"
            }`}>
            {covertToArabicNumber(quantity)}
          </span>
          <button
            type="button"
            aria-label="تقليل الكمية"
            disabled={disabled || quantity <= 1}
            onClick={onDecrease}
            className={stepButton}>
            <Image alt="" aria-hidden="true" src="/icons/dec.svg" width={7} height={7} />
          </button>
        </div>
      ) : (
        <span
          className={`flex items-center justify-center bg-bg font-bold text-textprimary ${
            compact
              ? "h-[26px] rounded-[9px] px-2.5 text-[11px]"
              : "h-[38px] rounded-xl px-3.5 text-[13px]"
          }`}>
          الكمية: {covertToArabicNumber(1)}
        </span>
      )}
      <button
        type="button"
        aria-label="إزالة المنتج من السلة"
        disabled={disabled}
        onClick={onRemove}
        className={`flex shrink-0 cursor-pointer items-center justify-center bg-bg disabled:cursor-not-allowed disabled:opacity-50 ${
          compact ? "size-[26px] rounded-[9px]" : "size-9 rounded-xl"
        }`}>
        <Image
          alt=""
          aria-hidden="true"
          src="/icons/trash.svg"
          width={compact ? 14 : 17}
          height={compact ? 14 : 17}
        />
      </button>
    </div>
  );
}
