import axios, {
  type AxiosError,
  type AxiosInstance,
  type AxiosResponse,
} from "axios";
import type { InternalAxiosRequestConfig } from "axios";
import { authTokenStorage } from "@/config/authToken";

type BearerRequestConfig = InternalAxiosRequestConfig & {
  __bearerFromStorage?: boolean;
  __guestRetry?: boolean;
};
import type { ApiErrorResponse } from "@/interfaces/services/webApi";

const apiPrefix = "/api/v1/ecommerce";

export class StorefrontApiError extends Error {
  readonly status: number | null;
  readonly code: string | null;
  readonly retryAfterSeconds: number | null;
  readonly fieldErrors: Record<string, string[]>;
  readonly responseBody: unknown;

  constructor({
    message,
    status = null,
    code = null,
    retryAfterSeconds = null,
    fieldErrors = {},
    responseBody,
  }: {
    message: string;
    status?: number | null;
    code?: string | null;
    retryAfterSeconds?: number | null;
    fieldErrors?: Record<string, string[]>;
    responseBody?: unknown;
  }) {
    super(message);
    this.name = "StorefrontApiError";
    this.status = status;
    this.code = code;
    this.retryAfterSeconds = retryAfterSeconds;
    this.fieldErrors = fieldErrors;
    this.responseBody = responseBody;
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

export function getStorefrontBaseUrl() {
  const configuredUrl = process.env.NEXT_PUBLIC_BASE_URL;
  if (!configuredUrl) {
    throw new Error("NEXT_PUBLIC_BASE_URL must be configured.");
  }

  let baseUrl: URL;
  try {
    baseUrl = new URL(configuredUrl);
  } catch {
    throw new Error("NEXT_PUBLIC_BASE_URL must be an absolute URL.");
  }

  if (
    (baseUrl.protocol !== "https:" && baseUrl.protocol !== "http:") ||
    baseUrl.username ||
    baseUrl.password ||
    baseUrl.search ||
    baseUrl.hash
  ) {
    throw new Error(
      "NEXT_PUBLIC_BASE_URL must be an HTTP(S) URL without credentials, query, or fragment.",
    );
  }

  const configuredHandle = process.env.NEXT_PUBLIC_STORE_HANDLE?.trim();
  const apiPathPattern = /^(.*)\/api\/v1\/ecommerce(?:\/([^/]+))?\/?$/;
  const pathMatch = baseUrl.pathname.match(apiPathPattern);
  const handle = configuredHandle || pathMatch?.[2];

  if (!handle || !/^[a-z0-9-]{3,60}$/.test(handle)) {
    throw new Error(
      "Set NEXT_PUBLIC_STORE_HANDLE, or include the store handle in NEXT_PUBLIC_BASE_URL.",
    );
  }

  if (
    baseUrl.pathname !== "/" &&
    !pathMatch
  ) {
    throw new Error(
      "NEXT_PUBLIC_BASE_URL must be an API host or an /api/v1/ecommerce base URL.",
    );
  }

  return new URL(`${apiPrefix}/${handle}/`, baseUrl.origin).toString();
}

function getFieldErrors(value: unknown): Record<string, string[]> {
  if (!isRecord(value)) return {};

  return Object.fromEntries(
    Object.entries(value).flatMap(([field, messages]) =>
      Array.isArray(messages)
        ? [[field, messages.filter((message): message is string => typeof message === "string")]]
        : [],
    ),
  );
}

export function toStorefrontApiError(error: unknown): StorefrontApiError {
  if (error instanceof StorefrontApiError) return error;

  if (axios.isAxiosError(error)) {
    const axiosError = error as AxiosError<unknown>;
    const body = axiosError.response?.data;
    const payload: ApiErrorResponse | null = isRecord(body)
      ? (body as ApiErrorResponse)
      : null;
    const businessError = isRecord(payload?.error) ? payload.error : null;
    const code =
      typeof businessError?.code === "string"
        ? businessError.code
        : typeof businessError?.error === "string"
          ? businessError.error
          : null;
    const retryAfterHeader = axiosError.response?.headers?.["retry-after"];
    const retryAfterHeaderValue = Array.isArray(retryAfterHeader)
      ? retryAfterHeader[0]
      : retryAfterHeader;
    const retryAfterFromHeader =
      typeof retryAfterHeaderValue === "string"
        ? Number(retryAfterHeaderValue)
        : NaN;
    const retryAfterFromBody =
      typeof businessError?.retry_after === "number"
        ? businessError.retry_after
        : NaN;
    const message =
      (typeof businessError?.message_ar === "string" &&
        businessError.message_ar) ||
      (typeof businessError?.message === "string" &&
        businessError.message) ||
      (typeof payload?.message === "string" && payload.message) ||
      axiosError.message ||
      "Storefront API request failed.";

    return new StorefrontApiError({
      message,
      status: axiosError.response?.status ?? null,
      code,
      retryAfterSeconds: Number.isFinite(retryAfterFromHeader)
        ? Math.max(0, Math.ceil(retryAfterFromHeader))
        : Number.isFinite(retryAfterFromBody)
          ? Math.max(0, Math.ceil(retryAfterFromBody))
          : null,
      fieldErrors: getFieldErrors(payload?.errors),
      responseBody: body,
    });
  }

  return new StorefrontApiError({
    message:
      error instanceof Error ? error.message : "Storefront API request failed.",
  });
}

let apiClient: AxiosInstance | undefined;

export function getStorefrontApiClient(): AxiosInstance {
  if (!apiClient) {
    apiClient = axios.create({
      baseURL: getStorefrontBaseUrl(),
      headers: { Accept: "application/json" },
    });

    // Signed-in shoppers send their Bearer token on every request.
    apiClient.interceptors.request.use((config) => {
      const token = authTokenStorage.get();
      if (token && !config.headers.has("Authorization")) {
        config.headers.set("Authorization", `Bearer ${token}`);
        (config as BearerRequestConfig).__bearerFromStorage = true;
      }
      return config;
    });

    apiClient.interceptors.response.use(
      (response: AxiosResponse) => response,
      (error: unknown) => {
        const apiError = toStorefrontApiError(error);
        const config = axios.isAxiosError(error)
          ? (error.config as BearerRequestConfig | undefined)
          : undefined;
        // A bad / expired bearer is not ignored by the API (§3): drop it.
        if (apiError.status === 401 && config?.__bearerFromStorage) {
          authTokenStorage.clear();
          // Reads are retried once as a guest; writes are never replayed.
          if (
            config.method?.toLowerCase() === "get" &&
            !config.__guestRetry &&
            !/^\/?me(\/|$)/.test(config.url ?? "") // /me* needs a customer
          ) {
            config.headers.delete("Authorization");
            config.__bearerFromStorage = false;
            config.__guestRetry = true;
            return apiClient!.request(config);
          }
        }
        return Promise.reject(apiError);
      },
    );
  }

  return apiClient;
}
