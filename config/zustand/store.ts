"use client";

import { ICartState } from "@/interfaces/storeInterface";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { getLockSecondsRemaining } from "@/utils/cartPriceLock";

export const useCartStore = create<ICartState>()(
  persist(
    (set) => ({
      cart: null,
      cartStatus: "loading",
      cartError: null,
      mutationPending: false,
      cartServerOffsetMs: null,
      lockSecondsRemaining: null,
      lockRefreshStatus: "idle",
      lockRefreshError: null,
      repricedNotice: null,
      setCart: (response) =>
        set((state) => {
          const { cart, server_time: serverTime } = response;
          const serverTimestamp = Date.parse(serverTime);
          const cartServerOffsetMs = Number.isFinite(serverTimestamp)
            ? serverTimestamp - Date.now()
            : null;
          const repricedNotice =
            cart.lock?.status === "renewed" && cart.repriced
              ? {
                  ...cart.repriced,
                  lineNames: Object.fromEntries(
                    cart.lines.map((line) => [line.id, line.product.name]),
                  ),
                }
              : state.repricedNotice;

          return {
            cart,
            cartStatus: "ready",
            cartError: null,
            cartServerOffsetMs,
            lockSecondsRemaining: cart.lock
              ? getLockSecondsRemaining(
                  cart.lock.expires_at,
                  cartServerOffsetMs,
                )
              : null,
            lockRefreshStatus: "idle",
            lockRefreshError: null,
            repricedNotice,
          };
        }),
      setCartStatus: (cartStatus) => set({ cartStatus }),
      setCartError: (cartError) => set({ cartError }),
      setMutationPending: (mutationPending) => set({ mutationPending }),
      setLockSecondsRemaining: (lockSecondsRemaining) =>
        set({ lockSecondsRemaining }),
      setLockRefreshStatus: (lockRefreshStatus) => set({ lockRefreshStatus }),
      setLockRefreshError: (lockRefreshError) => set({ lockRefreshError }),
      acknowledgeRepricedNotice: () => set({ repricedNotice: null }),
      favorites: [],

      addToFavorites: (newItem) =>
        set((state) => {
          const exists = state.favorites.some((item) => item.id === newItem.id);
          if (exists) return state;
          return { favorites: [...state.favorites, newItem] };
        }),

      removeFromFavorites: (id) =>
        set((state) => ({
          favorites: state.favorites.filter((item) => item.id !== id),
        })),

      toggleFavorite: (newItem) =>
        set((state) => {
          const exists = state.favorites.some((item) => item.id === newItem.id);
          if (exists) {
            return {
              favorites: state.favorites.filter(
                (item) => item.id !== newItem.id,
              ),
            };
          }
          return { favorites: [...state.favorites, newItem] };
        }),

      clearFavorites: () => set({ favorites: [] }),
    }),
    {
      name: "gold-store-storage",
      version: 1,
      partialize: (state) => ({ favorites: state.favorites }),
      migrate: (persistedState) => {
        if (
          typeof persistedState === "object" &&
          persistedState !== null &&
          "favorites" in persistedState &&
          Array.isArray(persistedState.favorites)
        ) {
          return { favorites: persistedState.favorites };
        }

        return { favorites: [] };
      },
    },
  ),
);
