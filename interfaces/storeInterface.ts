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
  items: ICartItem[];
  addItem: (item: ICartItem) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;

  // حالة المفضلة (Favorites)
  favorites: ICartItem[];
  addToFavorites: (item: ICartItem) => void;
  removeFromFavorites: (id: string) => void;
  toggleFavorite: (item: ICartItem) => void;
  clearFavorites: () => void;
}
