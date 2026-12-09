/**
 * Single source of truth for the backend base URL.
 * Override per environment with NEXT_PUBLIC_BASE_URL (inlined at build time).
 */
export const API_BASE_URL = (
  process.env.NEXT_PUBLIC_BASE_URL || "https://sewaradmin.cloud/api"
).replace(/\/+$/, "");
