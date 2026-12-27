import { sideCartInterface } from "@/interfaces/sideCartInterface";
import type { Cart } from "@/interfaces/services/webApi";
import { covertToArabicNumber } from "@/utils/formatters";
import { LockKeyhole } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

interface OrderSummaryProps extends sideCartInterface {
  cart: Cart;
  hideCheckoutActionOnMobile?: boolean;
}

function SummaryRow({
  label,
  hint,
  value,
  tone = "default",
  compact,
}: {
  label: string;
  hint?: string;
  value: React.ReactNode;
  tone?: "default" | "discount" | "muted";
  compact: boolean;
}) {
  return (
    <div
      className={`flex items-center justify-between gap-3 ${
        compact ? "py-1" : "py-[7px]"
      }`}>
      <div className="flex min-w-0 flex-col gap-px">
        <p className="text-[13px] font-medium text-secondary">{label}</p>
        {hint && <p className="text-[10.5px] text-secondary/70">{hint}</p>}
      </div>
      <p
        className={`shrink-0 font-bold ${compact ? "text-[13px]" : "text-sm"} ${
          tone === "discount"
            ? "text-success"
            : tone === "muted"
              ? "text-secondary"
              : "text-textprimary"
        }`}>
        {value}
      </p>
    </div>
  );
}

function Money({ value, negative = false }: { value: number; negative?: boolean }) {
  return (
    <>
      {negative && "−"}
      {covertToArabicNumber(value)}{" "}
      <span className="text-[10.5px] font-medium text-secondary">ج.م</span>
    </>
  );
}

export default function OrderSummary({
  cart,
  isDrawer = false,
  setOpen,
  hideCheckoutActionOnMobile = false,
}: OrderSummaryProps) {
  const { totals } = cart;
  const hasSplitDiscounts =
    totals.offer_discount !== undefined || totals.coupon_discount !== undefined;

  const checkoutClass = `flex items-center justify-center gap-2 rounded-2xl bg-primary text-[15px] font-bold text-white ${
    isDrawer ? "h-[53px]" : "h-14"
  } ${hideCheckoutActionOnMobile ? "max-sm:hidden" : ""}`;

  return (
    <div className="flex flex-col">
      {!isDrawer && (
        <h3 className="mb-[18px] text-lg font-black text-textprimary">ملخص الطلب</h3>
      )}
      <div className="flex flex-col">
        <SummaryRow
          compact={isDrawer}
          label="قيمة الذهب"
          hint={
            isDrawer
              ? undefined
              : `${covertToArabicNumber(totals.gross_grams)} جرام بسعر النهاردة`
          }
          value={<Money value={totals.gold_subtotal} />}
        />
        <SummaryRow
          compact={isDrawer}
          label="المصنعية"
          value={<Money value={totals.making_subtotal} />}
        />
        {totals.stones_subtotal > 0 && (
          <SummaryRow
            compact={isDrawer}
            label="قيمة الأحجار"
            value={<Money value={totals.stones_subtotal} />}
          />
        )}
        {hasSplitDiscounts ? (
          <>
            {(totals.offer_discount ?? 0) > 0 && (
              <SummaryRow
                compact={isDrawer}
                tone="discount"
                label="خصم المصنعية"
                value={<Money value={totals.offer_discount ?? 0} negative />}
              />
            )}
            {(totals.coupon_discount ?? 0) > 0 && (
              <SummaryRow
                compact={isDrawer}
                tone="discount"
                label={cart.coupon ? `خصم الكوبون (${cart.coupon.code})` : "خصم الكوبون"}
                value={<Money value={totals.coupon_discount ?? 0} negative />}
              />
            )}
          </>
        ) : (
          totals.discount_total > 0 && (
            <SummaryRow
              compact={isDrawer}
              tone="discount"
              label="الخصم"
              value={<Money value={totals.discount_total} negative />}
            />
          )
        )}
        {!isDrawer && (
          <SummaryRow
            compact={false}
            tone={totals.shipping_fee === 0 ? "discount" : "muted"}
            label="الشحن"
            value={
              totals.shipping_fee === null
                ? "يتحدد في الخطوة الجاية"
                : totals.shipping_fee === 0
                  ? "مجاني"
                  : <Money value={totals.shipping_fee} />
            }
          />
        )}
      </div>

      <div
        className={`flex items-baseline justify-between gap-3 border-t border-border ${
          isDrawer ? "mt-2.5 pt-3" : "mt-3 pt-3.5"
        }`}>
        <h3
          className={`font-bold text-textprimary ${
            isDrawer ? "text-sm" : "text-[15px]"
          }`}>
          الإجمالي
        </h3>
        <p
          className={`font-black text-textprimary ${
            isDrawer ? "text-[22px]" : "text-[26px]"
          }`}>
          {covertToArabicNumber(totals.total)}{" "}
          <span
            className={`font-medium text-secondary ${
              isDrawer ? "text-[11px]" : "text-xs"
            }`}>
            ج.م
          </span>
        </p>
      </div>

      {isDrawer ? (
        <p className="mt-1 text-[10.5px] text-secondary">
          الخصم على المصنعية بس — قيمة الذهب بسعر السوق
        </p>
      ) : (
        <div className="mt-4 flex gap-2.5 rounded-xl bg-bg px-3.5 py-3">
          <Image
            alt=""
            aria-hidden="true"
            src="/icons/info-circle.svg"
            width={17}
            height={17}
            className="self-start"
          />
          <p className="text-xs leading-[1.6] text-secondary">
            الخصم بيتحسب على المصنعية بس — قيمة الذهب بسعر السوق ومفيش
            عليها خصم.
          </p>
        </div>
      )}

      <div className={`flex flex-col ${isDrawer ? "mt-3.5 gap-[9px]" : "mt-4"}`}>
        {cart.can_checkout ? (
          <Link href="/checkout" onClick={() => setOpen?.(false)} className={checkoutClass}>
            إتمام الشراء
            {isDrawer && <LockKeyhole aria-hidden="true" size={17} />}
          </Link>
        ) : (
          <button
            type="button"
            disabled
            className={`${checkoutClass} cursor-not-allowed opacity-60`}
            aria-disabled="true">
            إتمام الشراء
            {isDrawer && <LockKeyhole aria-hidden="true" size={17} />}
          </button>
        )}
        {isDrawer && (
          <Link
            href="/cart"
            onClick={() => setOpen?.(false)}
            className="flex h-[46px] w-full items-center justify-center rounded-2xl bg-bg text-sm font-bold text-textprimary">
            عرض السلة
          </Link>
        )}
      </div>

      {!isDrawer && (
        <ul className="mt-4 grid grid-cols-3 max-sm:hidden">
          {trustContent.map((item) => (
            <li className="flex flex-col items-center gap-1.5" key={item.id}>
              <Image
                alt=""
                aria-hidden="true"
                src={item.icon}
                width={18}
                height={18}
              />
              <p className="text-[10.5px] font-medium text-secondary">
                {item.title}
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

const trustContent = [
  { id: "official-stamp", title: "دمغة رسمية", icon: "/icons/verify-gray.svg" },
  { id: "insured-shipping", title: "شحن مؤمّن", icon: "/icons/truck-tick-gray.svg" },
  { id: "easy-returns", title: "استرجاع واستبدال", icon: "/icons/refresh.svg" },
];
