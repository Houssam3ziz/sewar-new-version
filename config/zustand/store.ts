"use client";

import { ICartState } from "@/interfaces/storeInterface";
import { create } from "zustand";
import { persist } from "zustand/middleware";

export const useCartStore = create<ICartState>()(
  persist(
    (set) => ({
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

      // إزالة منتج بالـ ID
      removeItem: (id) =>
        set((state) => ({
          items: state.items.filter((item) => item.id !== id),
        })),

      // تعديل كمية منتج معين
      updateQuantity: (id, quantity) =>
        set((state) => ({
          items: state.items.map((item) =>
            item.id === id
              ? { ...item, quantity: Math.max(1, quantity) }
              : item,
          ),
        })),

      // تفريغ السلة بالكامل
      clearCart: () => set({ items: [] }),
    }),
    {
      name: "gold-cart-storage", // اسم الـ Key في LocalStorage
    },
  ),
);
