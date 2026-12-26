/**
 * Customer Bearer token (docs/WEB-API.md §5: localStorage with
 * token_expires_at; drop on any 401 unauthenticated; no refresh endpoint).
 * Kept free of other imports so the API client can read it.
 */
const authStorageKey = "sewar-customer-auth";
export const AUTH_CHANGE_EVENT = "sewar-auth-change";

interface StoredAuth {
  token: string;
  token_expires_at: string;
}

function read(): StoredAuth | null {
  if (typeof window === "undefined") return null;
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(authStorageKey) ?? "null");
    if (
      parsed &&
      typeof parsed === "object" &&
      typeof (parsed as StoredAuth).token === "string" &&
      typeof (parsed as StoredAuth).token_expires_at === "string"
    ) {
      return parsed as StoredAuth;
    }
  } catch {
    // fall through: unreadable value is dropped below
  }
  window.localStorage.removeItem(authStorageKey);
  return null;
}

function notify() {
  if (typeof window !== "undefined") window.dispatchEvent(new Event(AUTH_CHANGE_EVENT));
}

export const authTokenStorage = {
  /** The token, or null when missing or past token_expires_at (then it is dropped). */
  get(): string | null {
    const stored = read();
    if (!stored) return null;
    const expiresAt = Date.parse(stored.token_expires_at);
    if (Number.isNaN(expiresAt) || expiresAt <= Date.now()) {
      this.clear();
      return null;
    }
    return stored.token;
  },
  save(token: string, tokenExpiresAt: string): void {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(
      authStorageKey,
      JSON.stringify({ token, token_expires_at: tokenExpiresAt } satisfies StoredAuth),
    );
    notify();
  },
  clear(): void {
    if (typeof window === "undefined") return;
    if (window.localStorage.getItem(authStorageKey) === null) return;
    window.localStorage.removeItem(authStorageKey);
    notify();
  },
};
