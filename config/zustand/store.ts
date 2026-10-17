"use client";

import { ICartState } from "@/interfaces/storeInterface";
import { create } from "zustand";
import { persist } from "zustand/middleware";

export const useCartStore = create<ICartState>()(
  persist(
    (set, get) => ({
      // ==========================================
      // --- إدارة السلة (Cart) ---
      // ==========================================
      items: [],

      addItem: (newItem) =>
        set((state) => {
          const existingItem = state.items.find(
            (item) => item.id === newItem.id,
          );
          if (existingItem) {
            return {
              items: state.items.map((item) =>
                item.id === newItem.id
                  ? {
                      ...item,
                      quantity: item.quantity + (newItem.quantity || 1),
                    }
                  : item,
              ),
            };
          }
          return {
            items: [
              ...state.items,
              { ...newItem, quantity: newItem.quantity || 1 },
            ],
          };
        }),

      removeItem: (id) =>
        set((state) => ({
          items: state.items.filter((item) => item.id !== id),
        })),

      updateQuantity: (id, quantity) =>
        set((state) => ({
          items: state.items.map((item) =>
            item.id === id
              ? { ...item, quantity: Math.max(1, quantity) }
              : item,
          ),
        })),

      clearCart: () => set({ items: [] }),

      // ==========================================
      // --- إدارة المفضلة (Favorites) ---
      // ==========================================
      favorites: [],

      // إضافة عنصر للمفضلة
      addToFavorites: (newItem) =>
        set((state) => {
          const exists = state.favorites.some((item) => item.id === newItem.id);
          if (exists) return state; // تجنب التكرار
          return { favorites: [...state.favorites, newItem] };
        }),

      // حذف عنصر من المفضلة
      removeFromFavorites: (id) =>
        set((state) => ({
          favorites: state.favorites.filter((item) => item.id !== id),
        })),

      // تبديل حالة المفضلة (إضافة لو مش موجود / حذف لو موجود)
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

      // تفريغ قائمة المفضلة بالكامل
      clearFavorites: () => set({ favorites: [] }),
    }),
    {
      name: "gold-store-storage", // مفتاح الحفظ في LocalStorage (يحفظ Cart + Favorites معاً)
    },
  ),
);
