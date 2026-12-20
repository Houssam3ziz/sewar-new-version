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
  const statusText =
    refreshStatus === "refreshing"
      ? "انتهت مهلة تثبيت السعر، بنحدّث الأسعار"
      : expired && refreshStatus === "error"
        ? "انتهت مهلة تثبيت السعر، تعذر تحديث الأسعار"
        : expired
          ? "انتهت مهلة تثبيت السعر، بنحدّث الأسعار"
          : secondsRemaining === null
            ? "تعذر قراءة مهلة تثبيت السعر"
            : `السعر مثبت لمدة ${formatLockCountdown(secondsRemaining)}`;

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
          className={`${isDrawer ? "px-2" : "rounded-2xl px-4.5"} flex flex-wrap items-center justify-between gap-3 border border-[#DCA60D59] bg-[#DCA60D1A] py-3.5`}>
          <div className="flex min-w-0 items-center gap-2">
            <Image
              alt=""
              aria-hidden="true"
              src="/icons/timer.svg"
              width={19}
              height={19}
            />
            <div>
              <p className="text-sm font-bold" aria-live="polite">
                {statusText}
              </p>
              <p className="mt-1 text-xs text-secondary">
                تثبيت السعر لا يعني حجز القطعة
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {onRenew && (
              <button
                type="button"
                onClick={onRenew}
                disabled={
                  mutationPending ||
                  cartStatus !== "ready" ||
                  refreshStatus === "refreshing"
                }
                className="rounded-full bg-white px-3 py-1 text-xs font-bold text-theme disabled:cursor-not-allowed disabled:opacity-50">
                {mutationPending ? "جارٍ التجديد" : "تجديد تثبيت السعر"}
              </button>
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
      className={`${isDrawer ? "px-3" : "rounded-2xl px-4"} border border-[#DCA60D59] bg-[#DCA60D1A] py-3.5`}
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
