"use client";

import NavGuide from "@/components/NavGuide";
import ProductsLabel from "../products/ProductsLabel";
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
          {isDrawer && (
            <header className="flex h-[79px] shrink-0 items-center justify-between border-b border-border px-5">
              <button
                type="button"
                aria-label="إغلاق السلة"
                onClick={() => setOpen?.(false)}
                className="flex size-[38px] items-center justify-center rounded-full bg-bg">
                <Image
                  alt=""
                  aria-hidden="true"
                  src="/icons/close.svg"
                  width={11}
                  height={11}
                />
              </button>
              <h2 className="text-xl font-black text-textprimary">السلة</h2>
            </header>
          )}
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
        <header className="flex h-[79px] shrink-0 items-center justify-between border-b border-border px-5">
          <button
            type="button"
            aria-label="إغلاق السلة"
            onClick={() => setOpen?.(false)}
            className="flex size-[38px] items-center justify-center rounded-full bg-bg">
            <Image
              alt=""
              aria-hidden="true"
              src="/icons/close.svg"
              width={11}
              height={11}
            />
          </button>
          <h2 className="text-xl font-black text-textprimary">السلة</h2>
        </header>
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

  return (
    <div
      className={`flex flex-col gap-3 overflow-auto ${
        isDrawer ? "" : "pb-24 sm:pb-0"
      }`}>
      <div
        className={`${
          isDrawer ? "px-5 pb-2 pt-5" : "bg-bg px-4 py-8 sm:px-8 lg:px-20"
        }`}>
        {!isDrawer && (
          <div className="hidden sm:block">
            <NavGuide {...route} />
          </div>
        )}
        <ProductsLabel
          label={isDrawer ? "السلة" : "سلة التسوق"}
          count={cart.item_count}>
          {isDrawer ? (
            <div
              onClick={() => (setOpen ? setOpen(false) : {})}
              className="w-7.5 h-7.5 cursor-pointer flex items-center justify-center rounded-full bg-bg">
              <Image
                alt="colse cart"
                src="/icons/close.svg"
                width={10}
                height={10}
              />
            </div>
          ) : (
            <Link
              href="/products"
              passHref
              className="hidden items-end gap-1 sm:flex">
              <p className="text-theme text-sm font-bold">إكمال التسوق</p>
              <Image
                alt="back to shopping"
                src="/icons/chevron-right.svg"
                width={7}
                height={7}
                // className="object-contain"
              />
            </Link>
          )}
        </ProductsLabel>
      </div>
      <div
        className={`${
          isDrawer ? "px-0" : "my-6 px-4 sm:my-8 sm:px-8 lg:px-20"
        }`}>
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
        {isEmpty ? (
          <>
            <GoldLabelPrice
              isDrawer={isDrawer}
              onRenew={() => void renewLock()}
              mutationPending={mutationPending}
            />
            <EmptyCart />
          </>
        ) : (
          <>
            <GoldLabelPrice
              isDrawer={isDrawer}
              onRenew={() => void renewLock()}
              mutationPending={mutationPending}
            />
            <div
              className={`${
                isDrawer
                  ? "flex flex-col"
                  : "mt-5 grid grid-cols-1 gap-4 sm:gap-8 lg:grid-cols-10"
              }`}>
              <div className="min-w-0 lg:col-span-7">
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
              </div>
              <div
                className={`col-span-1 flex flex-col gap-4 rounded-2xl border border-b px-4 py-5 shadow lg:col-span-3 ${
                  isDrawer ? "mt-10" : "lg:col-span-3"
                }`}>
                <OrderSummary
                  cart={cart}
                  setOpen={setOpen}
                  isDrawer={isDrawer}
                  hideCheckoutActionOnMobile={!isDrawer}
                />
              </div>
            </div>
          </>
        )}
      </div>
      {!isDrawer && !isEmpty && (
        <div className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-between gap-3 border-t border-border bg-white px-5 py-3 shadow-[0_-8px_24px_rgba(42,33,26,0.08)] sm:hidden">
          <div className="shrink-0">
            <p className="text-lg font-black text-textprimary">
              {covertToArabicNumber(cart.totals.total)}{" "}
              <span className="text-[10px] font-medium text-secondary">
                ج.م
              </span>
            </p>
            <p className="text-[10px] text-secondary">
              {covertToArabicNumber(cart.item_count)} قطع
            </p>
          </div>
          {cart.can_checkout ? (
            <Link
              href="/checkout"
              className="flex h-12 min-w-0 flex-1 items-center justify-center gap-2 rounded-2xl bg-primary px-3 text-center text-sm font-bold text-white">
              إتمام الشراء
              <LockKeyhole aria-hidden="true" size={16} />
            </Link>
          ) : (
            <button
              type="button"
              disabled
              aria-disabled="true"
              className="h-12 min-w-0 flex-1 cursor-not-allowed rounded-2xl bg-primary px-3 text-sm font-bold text-white opacity-60">
              إتمام الشراء
            </button>
          )}
        </div>
      )}
    </div>
  );
}

const route: INavGuide = {
  previousLinks: [{ label: "الرئيسية", link: "/" }],
  currentLink: { label: "سلة التسوق", link: "/cart" },
};

const drawerTrustItems = [
  { title: "استبدال ١٤ يوم", icon: "/icons/refresh.svg" },
  { title: "شحن مؤمّن", icon: "/icons/truck-tick-gray.svg" },
  { title: "دمغة رسمية", icon: "/icons/verify-gray.svg" },
];
