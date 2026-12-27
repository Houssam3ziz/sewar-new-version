"use client";

import NavGuide from "@/components/NavGuide";
import { INavGuide } from "@/interfaces/navGuideInterface";
import Image from "next/image";
import Link from "next/link";
import EmptyCart from "./EmptyCart";
import GoldLabelPrice from "./GoldLabelPrice";
import CartUnit from "./CartUnit";
import OrderSummary from "./OrderSummary";
import { sideCartInterface } from "@/interfaces/sideCartInterface";
import { useCartStore } from "@/config/zustand/store";
import useCartActions from "@/hooks/useCartActions";
import { refreshCartState } from "@/hooks/cartState";
import useHydrated from "@/hooks/useHydrated";
import { LockKeyhole } from "lucide-react";
import { covertToArabicNumber } from "@/utils/formatters";

export default function Cart({ isDrawer = false, setOpen }: sideCartInterface) {
  const isMounted = useHydrated();
  const cart = useCartStore((state) => state.cart);
  const cartStatus = useCartStore((state) => state.cartStatus);
  const cartError = useCartStore((state) => state.cartError);
  const mutationPending = useCartStore((state) => state.mutationPending);
  const {
    updateLine,
    removeLine,
    renewLock,
    error: mutationError,
  } = useCartActions();

  if (!isMounted) {
    return (
      <div
        aria-busy="true"
        className={isDrawer ? "h-dvh" : "min-h-[440px]"}
      />
    );
  }

  if (!cart) {
    if (cartStatus === "error") {
      return (
        <div className={isDrawer ? "flex h-dvh flex-col bg-white" : ""}>
          {isDrawer && <DrawerHeader onClose={() => setOpen?.(false)} />}
          <section
            className={`flex flex-col items-center justify-center gap-4 px-6 text-center ${
              isDrawer ? "min-h-0 flex-1" : "min-h-[440px]"
            }`}
            role="alert">
            <p className="text-sm text-red-600">{cartError}</p>
            <button
              type="button"
              onClick={() => void refreshCartState()}
              className="rounded-xl bg-primary px-5 py-3 text-sm font-bold text-white">
              إعادة المحاولة
            </button>
          </section>
        </div>
      );
    }

    return (
      <div
        aria-busy="true"
        className={isDrawer ? "h-dvh" : "min-h-[440px]"}
      />
    );
  }

  const isEmpty = cart.lines.length === 0;

  if (isDrawer && isEmpty) {
    return (
      <div className="flex h-dvh flex-col bg-white">
        <DrawerHeader onClose={() => setOpen?.(false)} />
        <GoldLabelPrice
          isDrawer
          onRenew={() => void renewLock()}
          mutationPending={mutationPending}
        />
        {mutationError && (
          <p className="px-5 text-sm text-red-700" role="alert">
            {mutationError}
          </p>
        )}
        <EmptyCart isDrawer onNavigate={() => setOpen?.(false)} />
        {cartError && (
          <div className="px-5 pb-3 text-center text-xs text-red-600" role="alert">
            <p>{cartError}</p>
            <button
              type="button"
              onClick={() => void refreshCartState()}
              className="mt-1 font-bold underline">
              إعادة المحاولة
            </button>
          </div>
        )}
        <ul className="grid h-[79px] shrink-0 grid-cols-3 items-center border-t border-border bg-bg px-3 text-center">
          {drawerTrustItems.map((item) => (
            <li
              key={item.title}
              className="flex flex-col items-center gap-1 text-[10px] text-secondary">
              <Image
                src={item.icon}
                alt=""
                aria-hidden="true"
                width={18}
                height={18}
              />
              <span>{item.title}</span>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  const notices = (
    <>
      {mutationError && (
        <div
          className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700"
          role="alert">
          {mutationError}
        </div>
      )}
      {cartError && (
        <div
          className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700"
          role="alert">
          <span>{cartError}</span>
          <button
            type="button"
            onClick={() => void refreshCartState()}
            className="font-bold underline">
            إعادة المحاولة
          </button>
        </div>
      )}
      {cart.issues.length > 0 && (
        <ul className="mb-4 space-y-2 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-900">
          {cart.issues.map((issue, index) => (
            <li key={`${issue.line_id ?? "cart"}-${issue.code}-${index}`}>
              {issue.message_ar}
            </li>
          ))}
        </ul>
      )}
    </>
  );

  const cartLines = (
    <CartUnit
      lines={cart.lines}
      issues={cart.issues}
      isDrawer={isDrawer}
      mutationPending={mutationPending}
      onUpdateQuantity={(lineId, quantity) =>
        void updateLine(lineId, { qty: quantity })
      }
      onRemove={(lineId) => void removeLine(lineId)}
    />
  );

  if (isDrawer) {
    return (
      <div className="flex h-dvh flex-col bg-white">
        <DrawerHeader
          count={cart.item_count}
          onClose={() => setOpen?.(false)}
        />
        <GoldLabelPrice
          isDrawer
          onRenew={() => void renewLock()}
          mutationPending={mutationPending}
        />
        <div className="min-h-0 flex-1 overflow-y-auto px-4 pt-1.5">
          {notices}
          {cartLines}
        </div>
        <div className="shrink-0 border-t border-border bg-white px-[22px] pb-[22px] pt-[18px]">
          <OrderSummary cart={cart} setOpen={setOpen} isDrawer />
        </div>
      </div>
    );
  }

  return (
    <div className={isEmpty ? "" : "pb-24 sm:pb-0"}>
      <header className="bg-bg px-4 pb-6 pt-6 sm:px-8 sm:pb-[30px] sm:pt-[34px] lg:px-20">
        <div className="mb-2.5 hidden sm:block">
          <NavGuide {...route} />
        </div>
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div className="flex min-w-0 flex-col items-start gap-1 sm:flex-row sm:items-baseline sm:gap-3">
            <h1 className="text-[28px] font-black leading-tight text-textprimary sm:text-[34px]">
              سلة التسوق
            </h1>
            <p className="text-[13px] font-medium text-secondary sm:text-sm">
              {covertToArabicNumber(cart.item_count)} {piecesLabel(cart.item_count)}
              {!isEmpty && (
                <span className="sm:hidden">
                  {" · "}
                  {covertToArabicNumber(cart.totals.gross_grams)} جرام
                </span>
              )}
            </p>
          </div>
          <Link
            href="/products"
            className="mb-2 hidden items-center gap-1.5 text-sm font-bold text-theme sm:flex">
            إكمال التسوق
            <Image
              alt=""
              aria-hidden="true"
              src="/icons/chevron-right.svg"
              width={6}
              height={12}
            />
          </Link>
        </div>
      </header>
      <div className="px-4 pb-16 pt-5 sm:px-8 sm:pt-[30px] lg:px-20">
        {notices}
        <GoldLabelPrice
          onRenew={() => void renewLock()}
          mutationPending={mutationPending}
        />
        {isEmpty ? (
          <div className="mt-5">
            <EmptyCart />
          </div>
        ) : (
          <div className="mt-3 grid grid-cols-1 items-start gap-3 sm:mt-5 lg:grid-cols-[minmax(0,1fr)_376px] lg:gap-7">
            <div className="min-w-0">{cartLines}</div>
            <div className="rounded-[20px] border border-border bg-white p-4 sm:p-[22px]">
              <OrderSummary cart={cart} hideCheckoutActionOnMobile />
            </div>
          </div>
        )}
      </div>
      {!isEmpty && (
        <div className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-between gap-3 border-t border-border bg-white px-5 py-3 shadow-[0_-8px_24px_rgba(42,33,26,0.08)] sm:hidden">
          <div className="shrink-0">
            <p className="text-xl font-black text-textprimary">
              {covertToArabicNumber(cart.totals.total)}{" "}
              <span className="text-[11px] font-medium text-secondary">
                ج.م
              </span>
            </p>
            <p className="text-[11px] text-secondary">
              {covertToArabicNumber(cart.item_count)} {piecesLabel(cart.item_count)}
            </p>
          </div>
          {cart.can_checkout ? (
            <Link
              href="/checkout"
              className="flex h-[54px] min-w-0 flex-1 items-center justify-center gap-2 rounded-2xl bg-primary px-3 text-center text-[15px] font-bold text-white">
              إتمام الشراء
              <LockKeyhole aria-hidden="true" size={17} />
            </Link>
          ) : (
            <button
              type="button"
              disabled
              aria-disabled="true"
              className="flex h-[54px] min-w-0 flex-1 cursor-not-allowed items-center justify-center gap-2 rounded-2xl bg-primary px-3 text-[15px] font-bold text-white opacity-60">
              إتمام الشراء
              <LockKeyhole aria-hidden="true" size={17} />
            </button>
          )}
        </div>
      )}
    </div>
  );
}

/** Arabic plural for "piece": ٣–١٠ قطع, otherwise قطعة. */
function piecesLabel(count: number) {
  return count >= 3 && count <= 10 ? "قطع" : "قطعة";
}

function DrawerHeader({
  count,
  onClose,
}: {
  count?: number;
  onClose: () => void;
}) {
  return (
    <header className="flex h-[79px] shrink-0 items-center justify-between border-b border-border px-5">
      <div className="flex items-center gap-2.5">
        <h2 className="text-[22px] font-black text-textprimary">السلة</h2>
        {count !== undefined && count > 0 && (
          <span className="rounded-full bg-bg px-2.5 py-1 text-[11px] font-medium text-secondary">
            {covertToArabicNumber(count)} {piecesLabel(count)}
          </span>
        )}
      </div>
      <button
        type="button"
        aria-label="إغلاق السلة"
        onClick={onClose}
        className="flex size-[38px] items-center justify-center rounded-full bg-bg">
        <Image
          alt=""
          aria-hidden="true"
          src="/icons/close.svg"
          width={11}
          height={11}
        />
      </button>
    </header>
  );
}

const route: INavGuide = {
  previousLinks: [{ label: "الرئيسية", link: "/" }],
  currentLink: { label: "سلة التسوق", link: "/cart" },
};

const drawerTrustItems = [
  { title: "دمغة رسمية", icon: "/icons/verify-gray.svg" },
  { title: "شحن مؤمّن", icon: "/icons/truck-tick-gray.svg" },
  { title: "استرجاع واستبدال", icon: "/icons/refresh.svg" },
];
