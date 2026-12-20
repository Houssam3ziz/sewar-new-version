import type { Cart, CartResponse } from "@/interfaces/services/webApi";

export type CartRepricedNotice = NonNullable<Cart["repriced"]> & {
  lineNames: Record<number, string>;
};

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
  cartServerOffsetMs: number | null;
  lockSecondsRemaining: number | null;
  lockRefreshStatus: "idle" | "refreshing" | "error";
  lockRefreshError: string | null;
  repricedNotice: CartRepricedNotice | null;
  setCart: (response: CartResponse) => void;
  setCartStatus: (status: ICartState["cartStatus"]) => void;
  setCartError: (message: string | null) => void;
  setMutationPending: (pending: boolean) => void;
  setLockSecondsRemaining: (seconds: number | null) => void;
  setLockRefreshStatus: (
    status: ICartState["lockRefreshStatus"],
  ) => void;
  setLockRefreshError: (message: string | null) => void;
  acknowledgeRepricedNotice: () => void;

  favorites: ICartItem[];
  addToFavorites: (item: ICartItem) => void;
  removeFromFavorites: (id: string) => void;
  toggleFavorite: (item: ICartItem) => void;
  clearFavorites: () => void;
}
