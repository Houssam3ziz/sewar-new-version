"use client";

import { useEffect } from "react";
import { create } from "zustand";
import { StorefrontApiError } from "@/config/storefrontApiClient";
import { useAuthStore } from "@/config/zustand/authStore";
import type { WishlistEntry } from "@/interfaces/services/wishlist";
import { addToWishlist, getWishlist, removeFromWishlist } from "@/services/wishlist";

/**
 * The one wishlist state: saved slugs of the signed-in customer, shared by
 * every heart and the /account/wishlist page. Guests have none (no API calls).
 */
interface WishlistState {
  owner: number | null;
  status: "idle" | "loading" | "ready" | "error";
  slugs: string[];
  /** Saved items (backend summary.count; includes deleted products without a slug). */
  count: number;
  pending: string[];
  reset: () => void;
  setEntries: (owner: number, entries: WishlistEntry[], count?: number) => void;
}

export const useWishlistStore = create<WishlistState>((set) => ({
  owner: null,
  status: "idle",
  slugs: [],
  count: 0,
  pending: [],
  reset: () => set({ owner: null, status: "idle", slugs: [], count: 0, pending: [] }),
  setEntries: (owner, entries, count) =>
    set({ owner, status: "ready", count: count ?? entries.length, slugs: entries.map((entry) => entry.product.slug).filter((slug): slug is string => Boolean(slug)) }),
}));

function load(owner: number) {
  const state = useWishlistStore.getState();
  if (state.owner === owner && (state.status === "loading" || state.status === "ready")) return;
  useWishlistStore.setState({ owner, status: "loading", slugs: [], count: 0, pending: [] });
  getWishlist()
    .then((data) => {
      if (useWishlistStore.getState().owner === owner) useWishlistStore.getState().setEntries(owner, data.wishlist, data.summary?.count);
    })
    .catch(() => {
      if (useWishlistStore.getState().owner === owner) useWishlistStore.setState({ status: "error" });
    });
}

/** Keeps the store tied to the signed-in customer; call where hearts render. */
export function useWishlistSync(enabled: boolean) {
  const status = useAuthStore((state) => state.status);
  const customerId = useAuthStore((state) => state.customer?.id ?? null);
  useEffect(() => {
    if (!enabled) return;
    if (status === "authenticated" && customerId !== null) load(customerId);
    else if (status === "guest") useWishlistStore.getState().reset();
  }, [enabled, status, customerId]);
}

export type ToggleResult = { ok: true; saved: boolean } | { ok: false; login: true } | { ok: false; login?: false; message: string };

function errorText(raw: unknown): string {
  if (!(raw instanceof StorefrontApiError)) return "حصلت مشكلة. جرّب تاني.";
  if (raw.status === null) return "تعذر الاتصال بالخادم. اتأكد من الإنترنت وجرّب تاني.";
  return raw.message || "حصلت مشكلة. جرّب تاني.";
}

/** Add or remove one slug. Never optimistic: the heart changes after the server answers. */
export async function toggleWishlist(slug: string): Promise<ToggleResult> {
  const auth = useAuthStore.getState();
  if (auth.status !== "authenticated" || !auth.customer) return { ok: false, login: true };
  const store = useWishlistStore.getState();
  if (store.pending.includes(slug)) return { ok: false, message: "" };
  const owner = auth.customer.id;
  const saved = store.owner === owner && store.slugs.includes(slug);
  useWishlistStore.setState((state) => ({ pending: [...state.pending, slug] }));
  try {
    if (saved) {
      await removeFromWishlist(slug);
      useWishlistStore.setState((state) => ({ slugs: state.slugs.filter((item) => item !== slug), count: Math.max(0, state.count - 1) }));
      return { ok: true, saved: false };
    }
    const data = await addToWishlist(slug);
    useWishlistStore.getState().setEntries(owner, data.wishlist, data.summary?.count);
    if (data.skipped?.includes(slug)) return { ok: false, message: "المنتج ده مش متاح للحفظ في المفضلة." };
    return { ok: true, saved: true };
  } catch (raw) {
    // 401: the API client already dropped the token → the shopper must sign in again.
    if (raw instanceof StorefrontApiError && raw.status === 401) return { ok: false, login: true };
    return { ok: false, message: errorText(raw) };
  } finally {
    useWishlistStore.setState((state) => ({ pending: state.pending.filter((item) => item !== slug) }));
  }
}
