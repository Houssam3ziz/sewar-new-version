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

function CartProductImage({ line }: { line: CartLine }) {
  const [failed, setFailed] = useState(false);

  return (
    <div className="relative flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-bg sm:size-24">
      {line.product.image && !failed ? (
        <Image
          alt={line.product.name}
          src={line.product.image}
          fill
          unoptimized
          sizes="96px"
          className="object-contain p-2"
          onError={() => setFailed(true)}
        />
      ) : (
        <div
          className="flex flex-col items-center gap-1 text-secondary"
          role="img"
          aria-label={`صورة ${line.product.name} غير متاحة`}>
          <ImageOff aria-hidden="true" size={24} strokeWidth={1.5} />
          <span className="text-[10px]">الصورة غير متاحة</span>
        </div>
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
      className={`flex flex-col gap-3 overflow-visible sm:gap-4 sm:overflow-auto ${
        isDrawer
          ? "border border-b px-4 py-5 shadow"
          : "sm:rounded-2xl sm:border sm:border-b sm:px-4 sm:py-5 sm:shadow"
      }`}>
      {lines.map((line) => {
        const lineIssue = issues.find((issue) => issue.line_id === line.id);
        const isMadeToOrder = line.product.type === "made_to_order";

        return (
          <article
            key={line.id}
            className={`grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-x-2 gap-y-3 border-b pb-3 last:border-b-0 last:pb-0 sm:flex sm:justify-between sm:gap-10 sm:pb-4 ${
              isDrawer
                ? ""
                : "rounded-2xl border border-border p-3 sm:rounded-none sm:border-0 sm:border-b sm:p-0"
            }`}>
            <div className="flex min-w-0 items-center gap-2 sm:gap-3">
              <CartProductImage line={line} />
              <div className="flex min-w-0 flex-col gap-2">
                <h3 className="truncate text-sm font-bold text-textprimary">
                  {line.product.name}
                </h3>
                <div className="flex flex-wrap items-center gap-1">
                  <span className="rounded-full bg-bg px-2 py-1 text-xs text-secondary">
                    عيار {covertToArabicNumber(line.karat)}
                  </span>
                  <span className="rounded-full bg-bg px-2 py-1 text-xs text-secondary">
                    {covertToArabicNumber(line.gross_grams)} جرام
                  </span>
                  {line.making_discount_pct > 0 && (
                    <span className="rounded-full bg-[#DCA60D29] px-2 py-1 text-xs font-bold text-theme">
                      خصم {covertToArabicNumber(line.making_discount_pct)}٪ على المصنعية
                    </span>
                  )}
                  {line.options?.size && (
                    <span className="rounded-full bg-bg px-2 py-1 text-xs text-secondary">
                      المقاس {line.options.size}
                    </span>
                  )}
                </div>
                <p className="text-xs text-secondary">
                  الذهب {covertToArabicNumber(line.gold_amount)} + المصنعية{" "}
                  {covertToArabicNumber(line.making_amount)} ج.م
                  {line.stones_amount > 0 &&
                    ` + الأحجار ${covertToArabicNumber(line.stones_amount)} ج.م`}
                </p>
                {(!line.purchasable || lineIssue) && (
                  <p className="text-xs font-bold text-red-600" role="status">
                    {lineIssue?.message_ar || "هذا المنتج غير متاح للشراء حالياً."}
                  </p>
                )}
              </div>
            </div>
            <div className="flex min-w-0 flex-col items-end gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-end sm:gap-4">
              <div className="flex flex-col items-end">
                <p className="text-lg font-black text-textprimary">
                  {covertToArabicNumber(line.line_total)}{" "}
                  <span className="text-xs font-medium text-secondary">ج.م</span>
                </p>
                <p className="text-xs text-secondary">إجمالي المنتج</p>
              </div>
              <ControllerSet
                quantity={isMadeToOrder ? line.qty : 1}
                canChangeQuantity={isMadeToOrder}
                disabled={mutationPending}
                onIncrease={() => onUpdateQuantity(line.id, line.qty + 1)}
                onDecrease={() => onUpdateQuantity(line.id, line.qty - 1)}
                onRemove={() => onRemove(line.id)}
              />
            </div>
          </article>
        );
      })}
    </div>
  );
}
