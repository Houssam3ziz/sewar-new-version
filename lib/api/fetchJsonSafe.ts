/**
 * Server-side JSON fetcher that never throws.
 *
 * Pages are prerendered at build time, so a thrown error here would fail the
 * whole build (and, at runtime, the whole page) whenever the backend API is
 * slow or down. Callers get `null` instead and render a fallback.
 */

import { API_BASE_URL } from "@/constants/api";

const DEFAULT_TIMEOUT_MS = 8_000;

interface NextFetchOptions {
  revalidate?: number | false;
  tags?: string[];
}

interface FetchJsonSafeOptions {
  next?: NextFetchOptions;
  timeoutMs?: number;
}

export async function fetchJsonSafe<T>(
  path: string,
  { next, timeoutMs = DEFAULT_TIMEOUT_MS }: FetchJsonSafeOptions = {},
): Promise<T | null> {
  const url = `${API_BASE_URL}${path.startsWith("/") ? path : `/${path}`}`;

  try {
    const response = await fetch(url, {
      next,
      // Passing a signal opts out of fetch memoization; callers dedupe with React `cache()`.
      signal: AbortSignal.timeout(timeoutMs),
    });

    if (!response.ok) {
      console.error(`[api] ${response.status} ${response.statusText} — ${url}`);
      return null;
    }

    return (await response.json()) as T;
  } catch (error) {
    const reason =
      error instanceof Error
        ? `${error.name}: ${error.message}`
        : String(error);
    console.error(`[api] request failed — ${url} — ${reason}`);
    return null;
  }
}
