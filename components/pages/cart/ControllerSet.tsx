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
}: IControllerSet) {
  return (
    <div className="flex items-center gap-3">
      {canChangeQuantity ? (
        <div className="flex items-center justify-evenly gap-2 rounded-xl bg-bg p-2">
          <button
            type="button"
            aria-label="زيادة الكمية"
            disabled={disabled}
            onClick={onIncrease}
            className="flex aspect-square cursor-pointer items-center justify-center rounded-lg bg-white p-2 disabled:cursor-not-allowed disabled:opacity-50 sm:p-3">
            <Image alt="" aria-hidden="true" src="/icons/inc.svg" width={8} height={8} />
          </button>
          <span aria-live="polite" className="min-w-5 text-center">
            {covertToArabicNumber(quantity)}
          </span>
          <button
            type="button"
            aria-label="تقليل الكمية"
            disabled={disabled || quantity <= 1}
            onClick={onDecrease}
            className="flex aspect-square cursor-pointer items-center justify-center rounded-lg bg-white p-2 disabled:cursor-not-allowed disabled:opacity-50 sm:p-3">
            <Image alt="" aria-hidden="true" src="/icons/dec.svg" width={8} height={8} />
          </button>
        </div>
      ) : (
        <span className="rounded-xl bg-bg px-4 py-3 text-sm font-bold">
          الكمية: {covertToArabicNumber(1)}
        </span>
      )}
      <button
        type="button"
        aria-label="إزالة المنتج من السلة"
        disabled={disabled}
        onClick={onRemove}
        className="flex cursor-pointer items-center justify-center rounded-xl bg-bg px-3 py-2 disabled:cursor-not-allowed disabled:opacity-50 sm:px-4 sm:py-3">
        <Image alt="" aria-hidden="true" src="/icons/trash.svg" width={20} height={17} />
      </button>
    </div>
  );
}
