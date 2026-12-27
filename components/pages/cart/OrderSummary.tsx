import { sideCartInterface } from "@/interfaces/sideCartInterface";
import type { Cart } from "@/interfaces/services/webApi";
import { covertToArabicNumber } from "@/utils/formatters";
import Image from "next/image";
import Link from "next/link";

interface OrderSummaryProps extends sideCartInterface {
  cart: Cart;
  hideCheckoutActionOnMobile?: boolean;
}

function MoneyRow({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <p className="text-[13px] font-medium text-secondary">{label}</p>
      <p className="text-sm font-bold text-textprimary">
        {covertToArabicNumber(value)}{" "}
        <span className="text-[10.5px] font-medium text-secondary">ج.م</span>
      </p>
    </div>
  );
}

function DiscountRow({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <p className="text-[13px] font-medium text-secondary">{label}</p>
      <p className="text-sm font-bold text-success">
        −{covertToArabicNumber(value)}{" "}
        <span className="text-[10.5px] font-medium text-secondary">ج.م</span>
      </p>
    </div>
  );
}

export default function OrderSummary({
  cart,
  isDrawer = false,
  setOpen,
  hideCheckoutActionOnMobile = false,
}: OrderSummaryProps) {
  return (
    <div className="flex flex-col gap-4">
      {!isDrawer && (
        <h3 className="mb-2 text-lg font-black text-textprimary">ملخص الطلب</h3>
      )}
      <div className="flex flex-col gap-3 border-b border-border pb-5">
        <MoneyRow label="قيمة الذهب" value={cart.totals.gold_subtotal} />
        <MoneyRow label="المصنعية" value={cart.totals.making_subtotal} />
        {cart.totals.stones_subtotal > 0 && (
          <MoneyRow label="قيمة الأحجار" value={cart.totals.stones_subtotal} />
        )}
        {cart.totals.offer_discount !== undefined ||
        cart.totals.coupon_discount !== undefined ? (
          <>
            {(cart.totals.offer_discount ?? 0) > 0 && (
              <DiscountRow label="خصم العروض" value={cart.totals.offer_discount ?? 0} />
            )}
            {(cart.totals.coupon_discount ?? 0) > 0 && (
              <DiscountRow
                label={cart.coupon ? `خصم الكوبون (${cart.coupon.code})` : "خصم الكوبون"}
                value={cart.totals.coupon_discount ?? 0}
              />
            )}
          </>
        ) : (
          cart.totals.discount_total > 0 && (
            <DiscountRow label="الخصم" value={cart.totals.discount_total} />
          )
        )}
        <div className="flex items-center justify-between gap-3">
          <p className="text-[13px] font-medium text-secondary">الشحن</p>
          <p className="text-sm font-bold text-secondary">
            {cart.totals.shipping_fee === null
              ? "يتحدد لاحقاً"
              : `${covertToArabicNumber(cart.totals.shipping_fee)} ج.م`}
          </p>
        </div>
        <p className="text-xs text-secondary">
          الوزن الإجمالي: {covertToArabicNumber(cart.totals.gross_grams)} جرام
        </p>
      </div>
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-[15px] font-bold text-textprimary">الإجمالي</h3>
          <p className="text-2xl font-black">
            {covertToArabicNumber(cart.totals.total)}{" "}
            <span className="text-sm font-medium text-secondary">ج.م</span>
          </p>
        </div>
        <div className="flex gap-3 rounded-lg bg-bg px-3.5 py-3">
          <Image
            alt=""
            aria-hidden="true"
            src="/icons/info-circle.svg"
            width={17}
            height={17}
            className="self-start"
          />
          <p className="text-xs text-secondary">
            الإجمالي والأسعار من الخادم، والشحن يتحدد في الخطوة التالية.
          </p>
        </div>
        {cart.can_checkout ? (
          <Link
            href="/checkout"
            className={`rounded-2xl bg-primary py-4 text-center text-[15px] font-bold text-white ${
              hideCheckoutActionOnMobile ? "hidden sm:block" : ""
            }`}>
            إتمام الشراء
          </Link>
        ) : (
          <button
            type="button"
            disabled
            className={`cursor-not-allowed rounded-2xl bg-primary py-4 text-[15px] font-bold text-white opacity-60 ${
              hideCheckoutActionOnMobile ? "hidden sm:block" : ""
            }`}
            aria-disabled="true">
            إتمام الشراء
          </button>
        )}
        {isDrawer && (
          <Link
            href="/cart"
            onClick={() => setOpen?.(false)}
            className="w-full rounded-2xl bg-bg py-4 text-center font-bold text-textprimary">
            عرض السلة
          </Link>
        )}
        {!isDrawer && (
          <div className="flex justify-evenly">
            {trustContent.map((item) => (
              <div
                className="flex flex-col items-center gap-1"
                key={item.id}>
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
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

const trustContent = [
  { id: "official-stamp", title: "دمغة رسمية", icon: "/icons/verify-gray.svg" },
  { id: "insured-shipping", title: "شحن مؤمن", icon: "/icons/truck-tick-gray.svg" },
  { id: "easy-returns", title: "سياسة استرجاع واضحة", icon: "/icons/refresh.svg" },
];
