"use client";

import { authTokenStorage } from "@/config/authToken";
import { useAuthStore } from "@/config/zustand/authStore";
import { useCartStore } from "@/config/zustand/store";
import { refreshCartState } from "@/hooks/cartState";
import type { AuthResponse } from "@/interfaces/services/auth";
import { guestCartTokenStorage } from "@/services/cart";
import { logout } from "@/services/auth";

/** After login/register: store the token, then show the merged cart (same cart store). */
export async function completeSignIn(response: AuthResponse): Promise<void> {
  authTokenStorage.save(response.auth.token, response.auth.token_expires_at);
  useAuthStore.getState().setCustomer(response.auth.customer);
  if (response.cart) {
    useCartStore.getState().setCart({ cart: response.cart, server_time: response.server_time });
    guestCartTokenStorage.clear(); // merged into the customer cart
  } else {
    await refreshCartState(); // no guest cart was sent: load the customer cart
  }
}

/** Revoke on the server when possible; always forget locally. */
export async function signOut(): Promise<void> {
  try {
    await logout();
  } catch {
    // a 401 or network error still ends the local session
  }
  authTokenStorage.clear();
  useAuthStore.getState().setGuest();
  await refreshCartState(); // the customer cart is no longer ours
}
