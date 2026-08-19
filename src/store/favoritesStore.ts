import { create } from "zustand";
import { persist } from "zustand/middleware";

interface FavoritesState {
  itemIds: string[];
  toggleFavorite: (id: string) => void;
  isFavorite: (id: string) => boolean;
  clearFavorites: () => void;
}

export const useFavoritesStore = create<FavoritesState>()(
  persist(
    (set, get) => ({
      itemIds: [],
      toggleFavorite: (id) =>
        set((state) => {
          const exists = state.itemIds.includes(id);
          if (exists) {
            return { itemIds: state.itemIds.filter((itemId) => itemId !== id) };
          }
          return { itemIds: [...state.itemIds, id] };
        }),
      isFavorite: (id) => get().itemIds.includes(id),
      clearFavorites: () => set({ itemIds: [] }),
    }),
    {
      name: "favorites-storage",
    }
  )
);
