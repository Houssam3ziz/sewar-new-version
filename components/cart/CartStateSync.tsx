"use client";

import { useEffect } from "react";
import { refreshCartState } from "@/hooks/cartState";
import { useCartStore } from "@/config/zustand/store";
import { getLockSecondsRemaining } from "@/utils/cartPriceLock";

export default function CartStateSync() {
  useEffect(() => {
    void refreshCartState();

    let interval: ReturnType<typeof setInterval> | null = null;
    let attemptedExpiry: string | null = null;

    const refreshExpiredLock = async (expiry: string) => {
      const store = useCartStore.getState();
      store.setLockRefreshStatus("refreshing");
      store.setLockRefreshError(null);

      const refreshed = await refreshCartState();
      if (!refreshed) {
        const latestStore = useCartStore.getState();
        latestStore.setLockRefreshStatus("error");
        latestStore.setLockRefreshError(
          latestStore.cartError ||
            "تعذر تحديث الأسعار. تحققي من اتصال الإنترنت وحاولي مرة أخرى.",
        );
      }

      attemptedExpiry = expiry;
    };

    const updateCountdown = () => {
      if (document.visibilityState === "hidden") return;

      const state = useCartStore.getState();
      const expiry = state.cart?.lock?.expires_at;

      if (!expiry) {
        state.setLockSecondsRemaining(null);
        attemptedExpiry = null;
        return;
      }

      if (attemptedExpiry !== null && attemptedExpiry !== expiry) {
        attemptedExpiry = null;
      }

      const remaining = getLockSecondsRemaining(
        expiry,
        state.cartServerOffsetMs,
      );
      state.setLockSecondsRemaining(remaining);

      if (
        remaining === 0 &&
        attemptedExpiry !== expiry &&
        state.lockRefreshStatus !== "refreshing"
      ) {
        attemptedExpiry = expiry;
        void refreshExpiredLock(expiry);
      }
    };

    const stopInterval = () => {
      if (interval !== null) {
        clearInterval(interval);
        interval = null;
      }
    };

    const syncInterval = () => {
      const hasLock = Boolean(useCartStore.getState().cart?.lock);

      if (!hasLock || document.visibilityState === "hidden") {
        stopInterval();
        return;
      }

      updateCountdown();
      if (interval === null) {
        interval = setInterval(updateCountdown, 1000);
      }
    };

    const unsubscribe = useCartStore.subscribe((state, previousState) => {
      if (
        state.cart?.lock?.expires_at !==
        previousState.cart?.lock?.expires_at
      ) {
        syncInterval();
      }
    });

    const handleVisibilityChange = () => {
      if (document.visibilityState === "hidden") {
        stopInterval();
      } else {
        syncInterval();
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    syncInterval();

    return () => {
      stopInterval();
      unsubscribe();
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, []);

  return null;
}
