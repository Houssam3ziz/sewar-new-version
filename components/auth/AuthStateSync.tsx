"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { AUTH_CHANGE_EVENT, authTokenStorage } from "@/config/authToken";
import { StorefrontApiError } from "@/config/storefrontApiClient";
import { useAuthStore } from "@/config/zustand/authStore";
import { getMe } from "@/services/auth";

/** Checks a stored token once (GET /me) and reacts when it is dropped (401 / expiry). */
export default function AuthStateSync() {
  const router = useRouter();
  const pathname = usePathname();
  const mustChange = useAuthStore((state) => state.customer?.must_change_password === true);

  useEffect(() => {
    let active = true;
    if (!authTokenStorage.get()) {
      useAuthStore.getState().setGuest();
    } else {
      getMe()
        .then((customer) => {
          if (active) useAuthStore.getState().setCustomer(customer);
        })
        .catch((error: unknown) => {
          if (!active) return;
          // 401 already dropped the token in the API client. Other errors:
          // keep the token and stay signed out of the UI for now.
          if (error instanceof StorefrontApiError && error.status === 401) authTokenStorage.clear();
          if (!authTokenStorage.get()) useAuthStore.getState().setGuest();
        });
    }

    const onChange = () => {
      if (!authTokenStorage.get()) useAuthStore.getState().setGuest();
    };
    window.addEventListener(AUTH_CHANGE_EVENT, onChange);
    return () => {
      active = false;
      window.removeEventListener(AUTH_CHANGE_EVENT, onChange);
    };
  }, []);

  // A temporary password must be changed before anything else.
  useEffect(() => {
    if (mustChange && pathname !== "/login") router.replace("/login");
  }, [mustChange, pathname, router]);

  return null;
}
