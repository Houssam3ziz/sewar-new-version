"use client";

import { useState, type FormEvent } from "react";
import { CircleAlert, CircleCheck, Loader2 } from "lucide-react";
import { StorefrontApiError } from "@/config/storefrontApiClient";
import { useCartStore } from "@/config/zustand/store";
import type { Cart } from "@/interfaces/services/webApi";
import { applyCartCoupon, removeCartCoupon } from "@/services/cart";
import { covertToArabicNumber } from "@/utils/formatters";

function couponErrorMessage(error: unknown): string {
  if (error instanceof StorefrontApiError) {
    if (error.status === null) {
      return "تعذر الاتصال بالخادم. اتأكد من الإنترنت وجرّب تاني.";
    }
    if (error.code === "coupon_invalid") return "الكود ده مش صالح أو انتهى";
    if (error.status === 429) return "جرّبت أكواد كتير. استنى شوية وجرّب تاني.";
    return error.message || "حصلت مشكلة. جرّب تاني.";
  }
  return "حصلت مشكلة. جرّب تاني.";
}

function appliedText(coupon: NonNullable<Cart["coupon"]>): string {
  if ((coupon.discount_amount ?? 0) > 0) {
    return `الكود اتفعّل — خصم ${covertToArabicNumber(coupon.discount_amount ?? 0)} ج.م على المصنعية`;
  }
  return coupon.description ? `الكود اتفعّل — ${coupon.description}` : "الكود اتفعّل";
}

/** «قسيمة شراء أو كود خصم» — POST / DELETE /cart/coupon; the cart store is updated from the response. */
export default function CouponBox({ coupon }: { coupon: Cart["coupon"] }) {
  const setCart = useCartStore((state) => state.setCart);
  const [code, setCode] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const apply = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = code.trim();
    if (!trimmed) {
      setError("اكتب الكود الأول");
      return;
    }
    setPending(true);
    setError(null);
    try {
      setCart(await applyCartCoupon(trimmed));
      setCode("");
    } catch (caught) {
      setError(couponErrorMessage(caught));
    } finally {
      setPending(false);
    }
  };

  const remove = async () => {
    setPending(true);
    setError(null);
    try {
      setCart(await removeCartCoupon());
    } catch (caught) {
      setError(couponErrorMessage(caught));
    } finally {
      setPending(false);
    }
  };

  const buttonClass =
    "inline-flex h-12 shrink-0 items-center justify-center gap-1.5 rounded-xl border-[1.5px] border-border bg-white px-4 text-[13px] font-bold text-textprimary transition hover:border-primary disabled:cursor-not-allowed disabled:opacity-60";

  return (
    <div className="flex flex-col gap-[7px]">
      <label htmlFor="checkout-coupon" className="text-[11.5px] font-medium text-secondary">
        قسيمة شراء أو كود خصم
      </label>
      {coupon ? (
        <div className="flex items-center gap-2.5">
          <div className="flex h-12 min-w-0 flex-1 items-center gap-2.5 rounded-[14px] bg-bg px-4">
            <CircleCheck aria-hidden="true" size={18} className="shrink-0 text-success" />
            <bdi id="checkout-coupon" className="min-w-0 flex-1 truncate text-sm font-bold text-textprimary">
              {coupon.code}
            </bdi>
          </div>
          <button type="button" onClick={() => void remove()} disabled={pending} className={buttonClass}>
            {pending && <Loader2 aria-hidden="true" size={14} className="animate-spin" />}
            إزالة
          </button>
        </div>
      ) : (
        <form noValidate onSubmit={(event) => void apply(event)} className="flex items-center gap-2.5">
          <div
            className={`flex h-12 min-w-0 flex-1 items-center gap-2.5 rounded-[14px] px-4 ${
              error ? "border-[1.5px] border-danger bg-white" : "bg-bg"
            }`}>
            {error && (
              <CircleAlert aria-hidden="true" size={18} className="shrink-0 text-danger" />
            )}
            <input
              id="checkout-coupon"
              value={code}
              maxLength={40}
              onChange={(event) => {
                setCode(event.target.value);
                if (error) setError(null);
              }}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? "checkout-coupon-error" : undefined}
              placeholder="اكتب الكود"
              autoComplete="off"
              className={`min-w-0 flex-1 bg-transparent text-sm font-bold outline-none placeholder:font-normal placeholder:text-secondary ${
                error ? "text-danger" : "text-textprimary"
              }`}
            />
          </div>
          <button type="submit" disabled={pending} className={buttonClass}>
            {pending && <Loader2 aria-hidden="true" size={14} className="animate-spin" />}
            تفعيل
          </button>
        </form>
      )}
      {error ? (
        <p id="checkout-coupon-error" role="alert" className="text-[11.5px] font-medium text-danger">
          {error}
        </p>
      ) : coupon ? (
        <p role="status" className="text-[11.5px] font-medium text-success">
          {appliedText(coupon)}
        </p>
      ) : null}
    </div>
  );
}
