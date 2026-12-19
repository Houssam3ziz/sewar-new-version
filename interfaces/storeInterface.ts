import type { Cart } from "@/interfaces/services/webApi";

export interface ICartItem {
  id: string;
  name: string;
  image: string;
  karat: 18 | 21 | 24;
  weight: number;
  price: number;
  goldPrice: number;
  makingFee: number;
  quantity: number;
  discountTag?: string | null;
}

export interface ICartState {
  cart: Cart | null;
  cartStatus: "idle" | "loading" | "ready" | "error";
  cartError: string | null;
  mutationPending: boolean;
  setCart: (cart: Cart) => void;
  setCartStatus: (status: ICartState["cartStatus"]) => void;
  setCartError: (message: string | null) => void;
  setMutationPending: (pending: boolean) => void;

  favorites: ICartItem[];
  addToFavorites: (item: ICartItem) => void;
  removeFromFavorites: (id: string) => void;
  toggleFavorite: (item: ICartItem) => void;
  clearFavorites: () => void;
}
