"use client";

import { ICartState } from "@/interfaces/storeInterface";
import { create } from "zustand";
import { persist } from "zustand/middleware";

export const useCartStore = create<ICartState>()(
  persist(
    (set) => ({
      cart: null,
      cartStatus: "loading",
      cartError: null,
      mutationPending: false,
      setCart: (cart) =>
        set({ cart, cartStatus: "ready", cartError: null }),
      setCartStatus: (cartStatus) => set({ cartStatus }),
      setCartError: (cartError) => set({ cartError }),
      setMutationPending: (mutationPending) => set({ mutationPending }),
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
