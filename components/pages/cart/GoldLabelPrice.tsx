"use client";

import Image from "next/image";
import React from "react";
import { useCartStore } from "@/config/zustand/store";
import type { CartRepricedNotice } from "@/interfaces/storeInterface";
import { covertToArabicNumber } from "@/utils/formatters";
import { formatLockCountdown } from "@/utils/cartPriceLock";
import { refreshCartState } from "@/hooks/cartState";

export default function GoldLabelPrice({
  isDrawer = false,
  onRenew,
  mutationPending = false,
}: {
  isDrawer?: boolean;
  onRenew?: () => void;
  mutationPending?: boolean;
}) {
  const lock = useCartStore((state) => state.cart?.lock ?? null);
  const secondsRemaining = useCartStore(
    (state) => state.lockSecondsRemaining,
  );
  const refreshStatus = useCartStore((state) => state.lockRefreshStatus);
  const refreshError = useCartStore((state) => state.lockRefreshError);
  const cartStatus = useCartStore((state) => state.cartStatus);
  const repricedNotice = useCartStore((state) => state.repricedNotice);
  const acknowledgeRepricedNotice = useCartStore(
    (state) => state.acknowledgeRepricedNotice,
  );

  if (!lock && !repricedNotice) return null;

  const expired = secondsRemaining === 0;
  const isCounting = !expired && secondsRemaining !== null;
  const statusText =
    refreshStatus === "refreshing"
      ? "انتهت مهلة تثبيت السعر، بنحدّث الأسعار"
      : expired && refreshStatus === "error"
        ? "انتهت مهلة تثبيت السعر، تعذر تحديث الأسعار"
        : expired
          ? "انتهت مهلة تثبيت السعر، بنحدّث الأسعار"
          : secondsRemaining === null
            ? "تعذر قراءة مهلة تثبيت السعر"
            : "سعر الذهب متثبّت لطلبك";

  const retryRefresh = async () => {
    const state = useCartStore.getState();
    state.setLockRefreshStatus("refreshing");
    state.setLockRefreshError(null);
    const refreshed = await refreshCartState();

    if (!refreshed) {
      const currentState = useCartStore.getState();
      currentState.setLockRefreshStatus("error");
      currentState.setLockRefreshError(
        currentState.cartError ||
          "تعذر تحديث الأسعار. تحققي من اتصال الإنترنت وحاولي مرة أخرى.",
      );
    }
  };

  return (
    <div className="space-y-3">
      {lock && (
        <div
          className={`${
            isDrawer
              ? "py-3 pe-[18px] ps-[22px]"
              : "rounded-2xl border border-primary/35 px-4.5 py-3.5"
          } flex flex-wrap items-center justify-between gap-x-3 gap-y-2 bg-primary/10`}>
          <div className={`flex min-w-0 flex-1 items-center ${isDrawer ? "gap-2" : "gap-2.5"}`}>
            <Image
              alt=""
              aria-hidden="true"
              src="/icons/timer.svg"
              width={isDrawer ? 16 : 19}
              height={isDrawer ? 16 : 19}
            />
            <p
              className={`min-w-0 font-bold text-textprimary ${
                isDrawer ? "text-xs" : "text-[13px]"
              }`}
              aria-live="polite">
              {statusText}
              {isCounting && !isDrawer && (
                <span className="hidden sm:inline">
                  {" — بعد انتهاء الوقت الأسعار هتتحدّث تلقائياً"}
                </span>
              )}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            {onRenew && (
              <button
                type="button"
                onClick={onRenew}
                disabled={
                  mutationPending ||
                  cartStatus !== "ready" ||
                  refreshStatus === "refreshing"
                }
                className="text-xs font-bold text-theme underline-offset-4 hover:underline disabled:cursor-not-allowed disabled:opacity-50">
                {mutationPending
                  ? "جارٍ التجديد"
                  : isDrawer
                    ? "تجديد"
                    : "تجديد التثبيت"}
              </button>
            )}
            {isCounting && secondsRemaining !== null && (
              <span
                className={`flex items-center justify-center rounded-full bg-white px-3.5 font-black text-theme tabular-nums ${
                  isDrawer ? "h-[23px] text-sm" : "py-1.5 text-[15px] leading-[1.1]"
                }`}
                aria-label={`السعر مثبت لمدة ${formatLockCountdown(secondsRemaining)}`}>
                {formatLockCountdown(secondsRemaining)}
              </span>
            )}
          </div>
          {refreshStatus === "error" && (
            <div className="flex w-full flex-wrap items-center justify-between gap-2 text-sm text-red-700">
              <p role="alert">
                {refreshError || "تعذر تحديث الأسعار، حاولي مرة أخرى."}
              </p>
              <button
                type="button"
                onClick={() => void retryRefresh()}
                className="font-bold underline">
                إعادة المحاولة
              </button>
            </div>
          )}
        </div>
      )}
      {repricedNotice && (
        <RepricedNotice
          notice={repricedNotice}
          isDrawer={isDrawer}
          onAcknowledge={acknowledgeRepricedNotice}
        />
      )}
    </div>
  );
}

function RepricedNotice({
  notice,
  isDrawer,
  onAcknowledge,
}: {
  notice: CartRepricedNotice;
  isDrawer: boolean;
  onAcknowledge: () => void;
}) {
  return (
    <section
      aria-live="polite"
      className={`${isDrawer ? "px-3" : "rounded-2xl px-4"} border border-primary/35 bg-primary/10 py-3.5`}
      role="status">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-sm font-black text-textprimary">
            الأسعار اتحدّثت
          </h2>
          <p className="mt-1 text-sm text-textprimary">
            الإجمالي السابق: {covertToArabicNumber(notice.previous_total)} ج.م
            {" — "}
            الإجمالي الجديد: {covertToArabicNumber(notice.new_total)} ج.م
          </p>
        </div>
        <button
          type="button"
          onClick={onAcknowledge}
          className="shrink-0 text-xs font-bold text-theme underline">
          تم الاطلاع
        </button>
      </div>
      {notice.lines.length > 0 && (
        <ul className="mt-2 space-y-1 text-xs text-secondary">
          {notice.lines.map((line) => (
            <li key={line.id}>
              {notice.lineNames[line.id] || `القطعة ${line.id}`}:{" "}
              {covertToArabicNumber(line.previous)} ←{" "}
              {covertToArabicNumber(line.current)} ج.م
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
