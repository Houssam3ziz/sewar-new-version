import { create } from "zustand";
import type { Product } from "@/data/products";

export interface CartItem {
  product: Product;
  quantity: number;
}

interface CartState {
  items: CartItem[];
  isOpen: boolean;
  addItem: (product: Product) => void;
  removeItem: (productId: string, weight: number) => void;
  updateQuantity: (productId: string, weight: number, quantity: number) => void;
  clearCart: () => void;
  toggleCart: () => void;
  setCartOpen: (open: boolean) => void;
}

export const useCartStore = create<CartState>((set) => ({
  items: [],
  isOpen: false,
  addItem: (product) =>
    set((state) => {
      const existing = state.items.find((i) => i.product.id === product.id && i.product.weight === product.weight);
      if (existing) {
        return {
          items: state.items.map((i) =>
            (i.product.id === product.id && i.product.weight === product.weight) ? { ...i, quantity: i.quantity + 1 } : i
          ),
          isOpen: true,
        };
      }
      return { items: [...state.items, { product, quantity: 1 }], isOpen: true };
    }),
  removeItem: (productId, weight) =>
    set((state) => ({
      items: state.items.filter((i) => !(i.product.id === productId && i.product.weight === weight)),
    })),
  updateQuantity: (productId, weight, quantity) =>
    set((state) => ({
      items: quantity <= 0
        ? state.items.filter((i) => !(i.product.id === productId && i.product.weight === weight))
        : state.items.map((i) =>
            (i.product.id === productId && i.product.weight === weight) ? { ...i, quantity } : i
          ),
    })),
  clearCart: () => set({ items: [] }),
  toggleCart: () => set((state) => ({ isOpen: !state.isOpen })),
  setCartOpen: (open) => set({ isOpen: open }),
}));
