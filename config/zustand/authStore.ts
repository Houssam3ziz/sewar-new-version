"use client";

import { create } from "zustand";
import type { Customer } from "@/interfaces/services/auth";

interface AuthState {
  /** "unknown" until the stored token was checked with GET /me. */
  status: "unknown" | "guest" | "authenticated";
  customer: Customer | null;
  setCustomer: (customer: Customer) => void;
  setGuest: () => void;
}

export const useAuthStore = create<AuthState>()((set) => ({
  status: "unknown",
  customer: null,
  setCustomer: (customer) => set({ status: "authenticated", customer }),
  setGuest: () => set({ status: "guest", customer: null }),
}));
