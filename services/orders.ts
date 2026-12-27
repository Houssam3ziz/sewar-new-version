import type { AxiosInstance } from "axios";
import {
  getStorefrontApiClient,
  getStorefrontBaseUrl,
  StorefrontApiError,
  toStorefrontApiError,
} from "@/config/storefrontApiClient";
import { guestCartTokenStorage } from "@/services/cart";
import type {
  CheckoutQuote,
  PaymentChannel,
  PaymentMethod,
  ShippingMethod,
} from "@/interfaces/services/checkout";
import type {
  PlaceOrderFailure,
  PlaceOrderRequest,
  PlaceOrderResponse,
  PlacedOrder,
  OrderDetail,
  OrderDetailResponse,
  ReturnReasonCode,
} from "@/interfaces/services/orders";
import type { Cart, CartResponse } from "@/interfaces/services/webApi";
import { covertToArabicNumber } from "@/utils/formatters";

/**
 * The only API base URL that may receive `POST /orders` for now: the demo
 * store. Every other store stays disabled, whatever the env flag says.
 */
export const ORDER_PLACEMENT_ALLOWED_BASE_URL =
  "https://erb.sewaradmin.cloud/api/v1/ecommerce/sewar-demo/";

/**
 * Safety guard: true only when the opt-in flag is exactly "true" AND the
 * resolved API base URL (origin + store handle) is the demo store. Fails
 * closed on any misconfiguration.
 */
export function isOrderPlacementAllowed(
  resolveBaseUrl: () => string = getStorefrontBaseUrl,
  flag: string | undefined = process.env.NEXT_PUBLIC_ORDER_PLACEMENT_ENABLED,
): boolean {
  if (flag !== "true") return false;
  try {
    return resolveBaseUrl() === ORDER_PLACEMENT_ALLOWED_BASE_URL;
  } catch {
    return false;
  }
}

/**
 * Safety switch. While false, nothing in the app can reach the live
 * `POST /orders`: the default transport refuses before any network call.
 */
export const ORDER_PLACEMENT_ENABLED = isOrderPlacementAllowed();

const accessKeysStorageKey = "sewar-order-access-keys";
const maxSendAttempts = 3;

// ── Request body ─────────────────────────────────────────────────────

export interface OrderFormValues {
  name: string;
  phone: string;
  email: string;
  governorateCode: string;
  cityCode: string;
  address: string;
  landmark: string;
}

/**
 * Builds the documented `POST /orders` body from the checkout state, or
 * returns null while something the server requires is still missing.
 * `expected_total` is always the server quote the shopper is looking at.
 */
export function buildPlaceOrderRequest({
  form,
  shipping,
  payment,
  transferChannel,
  quote,
  termsAccepted,
  useCredit = false,
  note,
}: {
  form: OrderFormValues;
  shipping: ShippingMethod | undefined;
  payment: PaymentMethod | undefined;
  transferChannel?: PaymentChannel["code"];
  quote: CheckoutQuote | null;
  termsAccepted: boolean;
  useCredit?: boolean;
  note?: string;
}): PlaceOrderRequest | null {
  if (!termsAccepted || !quote || !shipping?.available || !payment?.available) {
    return null;
  }
  if (payment.code === "transfer" && !transferChannel) return null;

  const name = form.name.trim();
  const phone = form.phone.replace(/[\s-]/g, "");
  if (!name || !phone) return null;

  const email = form.email.trim();
  const request: PlaceOrderRequest = {
    contact: { name, phone, ...(email ? { email } : {}) },
    shipping: { method_code: shipping.code },
    payment: {
      method: payment.code,
      ...(payment.code === "transfer" ? { transfer_channel: transferChannel } : {}),
    },
    expected_total: quote.total,
    terms_accepted: true,
  };

  if (shipping.type === "door") {
    const details = form.address.trim();
    if (!form.governorateCode || !details) return null;
    const landmark = form.landmark.trim();
    request.shipping.address = {
      governorate_code: form.governorateCode,
      ...(form.cityCode ? { city_code: form.cityCode } : {}),
      details,
      ...(landmark ? { landmark } : {}),
    };
  }

  const trimmedNote = note?.trim();
  if (trimmedNote) request.note = trimmedNote;

  if (useCredit) {
    request.use_credit = true;
    request.expected_credit = quote.credit.applied;
  }

  return request;
}

// ── Idempotency ──────────────────────────────────────────────────────

/**
 * One shopper confirmation. The key and the serialized body are fixed for
 * its lifetime, so every retry resends byte-for-byte the same request.
 */
export interface OrderPlacementAttempt {
  readonly idempotencyKey: string;
  readonly bodyJson: string;
}

export function createIdempotencyKey(): string {
  const cryptoApi = globalThis.crypto;
  if (typeof cryptoApi?.randomUUID === "function") return cryptoApi.randomUUID();
  const bytes = cryptoApi.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

/** Call once per «إنشاء الطلب» press — never for a retry of the same request. */
export function createOrderPlacementAttempt(
  body: PlaceOrderRequest,
): OrderPlacementAttempt {
  return Object.freeze({
    idempotencyKey: createIdempotencyKey(),
    bodyJson: JSON.stringify(body),
  });
}

/** True when `body` is exactly the request the attempt carries (safe to reuse its key). */
export function attemptMatches(
  attempt: OrderPlacementAttempt,
  body: PlaceOrderRequest,
): boolean {
  return attempt.bodyJson === JSON.stringify(body);
}

// ── Guest order access keys ──────────────────────────────────────────

function readAccessKeys(): Record<string, string> {
  if (typeof window === "undefined") return {};
  try {
    const parsed: unknown = JSON.parse(
      window.localStorage.getItem(accessKeysStorageKey) ?? "{}",
    );
    return typeof parsed === "object" && parsed !== null
      ? (parsed as Record<string, string>)
      : {};
  } catch {
    return {};
  }
}

export const orderAccessKeyStorage = {
  get(orderNumber: string): string | null {
    const key = readAccessKeys()[orderNumber];
    return typeof key === "string" ? key : null;
  },
  /** Returns false if the browser refused to store it (the key is shown only once). */
  save(orderNumber: string, accessKey: string): boolean {
    if (typeof window === "undefined") return false;
    try {
      window.localStorage.setItem(
        accessKeysStorageKey,
        JSON.stringify({ ...readAccessKeys(), [orderNumber]: accessKey }),
      );
      return true;
    } catch {
      return false;
    }
  },
};

export function orderPath(orderNumber: string): string {
  return `/orders/${encodeURIComponent(orderNumber)}`;
}

// ── Transport ────────────────────────────────────────────────────────

export type SendPlaceOrder = (
  bodyJson: string,
  idempotencyKey: string,
) => Promise<PlaceOrderResponse>;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isPlaceOrderResponse(value: unknown): value is PlaceOrderResponse {
  return (
    isRecord(value) &&
    isRecord(value.order) &&
    typeof value.order.number === "string" &&
    value.order.number.length > 0
  );
}

/** Sends one `POST /orders` with the guest cart token and the attempt's key. */
export async function sendPlaceOrderRequest(
  client: AxiosInstance,
  bodyJson: string,
  idempotencyKey: string,
): Promise<PlaceOrderResponse> {
  const cartToken = guestCartTokenStorage.get();
  const response = await client.post<unknown>("orders", bodyJson, {
    headers: {
      "Content-Type": "application/json",
      "Idempotency-Key": idempotencyKey,
      ...(cartToken ? { "X-Cart-Token": cartToken } : {}),
    },
    // The body is already serialized: never let axios re-encode it.
    transformRequest: [(data: unknown) => data],
  });
  if (!isPlaceOrderResponse(response.data)) {
    throw new StorefrontApiError({
      message: "تعذر قراءة بيانات الطلب الواردة من الخادم.",
      status: response.status,
      code: "invalid_order_response",
      responseBody: response.data,
    });
  }
  return response.data;
}

const sendWithLiveClient: SendPlaceOrder = (bodyJson, idempotencyKey) => {
  // Guard first; then re-checked against the client that will actually be used.
  const client = ORDER_PLACEMENT_ENABLED && isOrderPlacementAllowed() ? getStorefrontApiClient() : null;
  if (!client || client.defaults.baseURL !== ORDER_PLACEMENT_ALLOWED_BASE_URL) {
    return Promise.reject(
      new StorefrontApiError({
        message: "إنشاء الطلب غير مفعّل حالياً. لم يتم إنشاء أي طلب.",
        code: "order_placement_disabled",
      }),
    );
  }
  return sendPlaceOrderRequest(client, bodyJson, idempotencyKey);
};

// ── Errors ───────────────────────────────────────────────────────────

function errorDetails(error: StorefrontApiError): Record<string, unknown> {
  const body = error.responseBody;
  return isRecord(body) && isRecord(body.error) ? body.error : {};
}

function cartResponseFrom(error: StorefrontApiError): CartResponse | null {
  const details = errorDetails(error);
  const cart = details.cart;
  if (!isRecord(cart) || !Array.isArray(cart.lines) || !isRecord(cart.totals)) {
    return null;
  }
  const body = error.responseBody;
  const serverTime =
    isRecord(body) && typeof body.server_time === "string"
      ? body.server_time
      : new Date().toISOString();
  return { cart: cart as unknown as Cart, server_time: serverTime };
}

function isNetworkFailure(error: StorefrontApiError): boolean {
  return error.status === null && error.code === null;
}

const fallbackMessages: Record<string, string> = {
  network: "تعذر الاتصال بالخادم. تحققي من اتصال الإنترنت وحاولي مرة أخرى — لن يتم تكرار الطلب.",
  price_changed: "الإجمالي اتغير. راجعي الإجمالي الجديد وأكدي الطلب مرة تانية.",
  price_lock_expired: "انتهت مهلة تثبيت السعر وتم تحديث الأسعار. راجعي الإجمالي الجديد وأكدي مرة تانية.",
};

/** Maps a failed `POST /orders` to what the checkout must do. Messages come from the backend. */
export function classifyPlaceOrderError(raw: unknown): PlaceOrderFailure {
  const error = toStorefrontApiError(raw);
  const details = errorDetails(error);
  const message = error.message;

  if (isNetworkFailure(error)) {
    return { kind: "retryable", message: fallbackMessages.network };
  }
  if (Object.keys(error.fieldErrors).length > 0) {
    return { kind: "validation", message, fieldErrors: error.fieldErrors };
  }

  switch (error.code) {
    case "price_lock_expired":
      return {
        kind: "price_lock_expired",
        message: message || fallbackMessages.price_lock_expired,
        cart: cartResponseFrom(error),
      };
    case "price_changed": {
      const quote = isRecord(details.quote)
        ? (details.quote as unknown as CheckoutQuote)
        : null;
      return {
        kind: "price_changed",
        message:
          message ||
          (Array.isArray(details.reasons) && details.reasons.includes("payment_changed")
            ? "رسوم أو خصم طريقة الدفع اتغيّر. راجعي الإجمالي الجديد وأكدي الطلب مرة تانية."
            : fallbackMessages.price_changed),
        cart: cartResponseFrom(error),
        quote: quote && typeof quote.total === "number" ? quote : null,
        reasons: Array.isArray(details.reasons)
          ? details.reasons.filter((r): r is string => typeof r === "string")
          : [],
      };
    }
    case "credit_changed":
      return {
        kind: "credit_changed",
        message,
        credit: isRecord(details.credit)
          ? (details.credit as { available: number; applied: number })
          : null,
      };
    case "item_unavailable":
    case "item_held":
      return {
        kind: error.code,
        message,
        items: Array.isArray(details.items)
          ? (details.items as { product_slug: string; reason?: string }[])
          : [],
      };
    case "cart_has_issues":
      return {
        kind: "cart_has_issues",
        message,
        issues: Array.isArray(details.issues) ? (details.issues as Cart["issues"]) : [],
      };
    case "cart_already_ordered":
      return {
        kind: "cart_already_ordered",
        message,
        orderNumber:
          typeof details.order_number === "string" ? details.order_number : null,
      };
    case "payment_method_unavailable":
      return {
        kind: "payment_method_unavailable",
        message,
        reason: typeof details.reason === "string" ? details.reason : null,
      };
    case "idempotency_request_in_progress":
    case "retry_same_request":
      return { kind: "retryable", message };
    case "shipping_not_available":
    case "too_many_open_orders":
    case "terms_not_accepted":
    case "transfer_channel_required":
    case "cart_empty":
    case "rate_limited":
      return { kind: error.code, message };
    default:
      return { kind: "unknown", message };
  }
}

function retryDelayMs(error: StorefrontApiError, sendNumber: number): number | null {
  if (isNetworkFailure(error)) return 1000 * sendNumber;
  if (error.code === "idempotency_request_in_progress") return 1000;
  if (error.code === "retry_same_request") {
    return Math.max(1, error.retryAfterSeconds ?? 1) * 1000;
  }
  return null;
}

// ── Submission ───────────────────────────────────────────────────────

export type OrderPlacementResult =
  | {
      ok: true;
      order: PlacedOrder;
      /** Where to send the shopper next. */
      orderPath: string;
      /** False when a guest's access key could not be stored. */
      accessKeySaved: boolean;
    }
  | {
      ok: false;
      failure: PlaceOrderFailure;
      /** True only for "retryable": resend this same attempt (same key, same body). */
      reuseAttempt: boolean;
    };

/**
 * Sends one confirmation attempt. Network failures, `409
 * idempotency_request_in_progress` and `503 retry_same_request` are retried
 * with the same key and body; every other answer ends the attempt.
 */
export async function submitOrderPlacement(
  attempt: OrderPlacementAttempt,
  {
    send = sendWithLiveClient,
    sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms)),
  }: { send?: SendPlaceOrder; sleep?: (ms: number) => Promise<void> } = {},
): Promise<OrderPlacementResult> {
  for (let sendNumber = 1; ; sendNumber += 1) {
    try {
      const response = await send(attempt.bodyJson, attempt.idempotencyKey);
      const { order } = response;
      const accessKey = order.access_key ?? response.access_key ?? null;
      // Guests get the key exactly once: store it before anything else.
      const accessKeySaved = accessKey
        ? orderAccessKeyStorage.save(order.number, accessKey)
        : true;
      // The cart became the order; its guest token is spent.
      guestCartTokenStorage.clear();
      return { ok: true, order, orderPath: orderPath(order.number), accessKeySaved };
    } catch (raw) {
      const error = toStorefrontApiError(raw);
      const delay = retryDelayMs(error, sendNumber);
      if (delay !== null && sendNumber < maxSendAttempts) {
        await sleep(delay);
        continue;
      }
      const failure = classifyPlaceOrderError(error);
      if (failure.kind === "cart_already_ordered") guestCartTokenStorage.clear();
      return { ok: false, failure, reuseAttempt: failure.kind === "retryable" };
    }
  }
}

// ── Read an order: GET /orders/{number} ──────────────────────────────
/**
 * Owner (bearer) or guest (`X-Order-Access`). Anyone else gets
 * `404 order_not_found`. Read-only: never places or pays for anything.
 */
export async function getOrder(
  orderNumber: string,
  {
    accessKey = orderAccessKeyStorage.get(orderNumber),
    bearerToken = null,
    signal,
  }: { accessKey?: string | null; bearerToken?: string | null; signal?: AbortSignal } = {},
): Promise<OrderDetail> {
  const response = await getStorefrontApiClient().get<unknown>(
    `orders/${encodeURIComponent(orderNumber)}`,
    {
      headers: {
        ...(bearerToken ? { Authorization: `Bearer ${bearerToken}` } : {}),
        ...(accessKey ? { "X-Order-Access": accessKey } : {}),
      },
      signal,
    },
  );
  const data = response.data as Partial<OrderDetailResponse> | null;
  if (!data?.order || typeof data.order.number !== "string" || !Array.isArray(data.order.lines)) {
    throw new StorefrontApiError({
      message: "تعذر قراءة بيانات الطلب الواردة من الخادم.",
      status: response.status,
      code: "invalid_order_response",
      responseBody: response.data,
    });
  }
  return data.order;
}

// ── Flash: POST /orders/{number}/pay (FLASH-STOREFRONT.md §5) ─────────
/** Flash actions (open link, pay again) follow the same demo-only guard. */
export const FLASH_PAYMENT_ENABLED = ORDER_PLACEMENT_ENABLED;

/** A gateway order whose Flash payment can still happen. */
export function isAwaitingFlashPayment(order: OrderDetail): boolean {
  return (
    order.payment.method === "gateway" &&
    order.status === "pending_payment" &&
    (order.payment_status === "unpaid" || order.payment_status === "failed")
  );
}

/** One «ادفع دلوقتي» / «جرّب تاني» press: one key, reused on network retries. */
export interface PayAttempt {
  readonly orderNumber: string;
  readonly idempotencyKey: string;
}

export function createPayAttempt(orderNumber: string): PayAttempt {
  return Object.freeze({ orderNumber, idempotencyKey: createIdempotencyKey() });
}

export type PayFailureKind =
  | "gateway_unavailable"
  | "order_state_conflict"
  | "rate_limited"
  | "order_not_found"
  | "network"
  | "disabled"
  | "unknown";

export type PayResult =
  | { ok: true; order: OrderDetail }
  | {
      ok: false;
      kind: PayFailureKind;
      message: string;
      retryAfterSeconds: number | null;
      /** True when the next press must resend the same key (same action). */
      reuseAttempt: boolean;
    };

export type SendPay = (attempt: PayAttempt) => Promise<OrderDetail>;

export async function sendPayRequest(
  client: AxiosInstance,
  attempt: PayAttempt,
  accessKey: string | null = orderAccessKeyStorage.get(attempt.orderNumber),
): Promise<OrderDetail> {
  const response = await client.post<unknown>(
    `orders/${encodeURIComponent(attempt.orderNumber)}/pay`,
    undefined,
    {
      headers: {
        "Idempotency-Key": attempt.idempotencyKey,
        ...(accessKey ? { "X-Order-Access": accessKey } : {}),
      },
    },
  );
  const data = response.data as Partial<OrderDetailResponse> | null;
  if (!data?.order || typeof data.order.number !== "string") {
    throw new StorefrontApiError({
      message: "تعذر قراءة بيانات الطلب الواردة من الخادم.",
      status: response.status,
      code: "invalid_order_response",
      responseBody: response.data,
    });
  }
  return data.order;
}

const sendPayWithLiveClient: SendPay = (attempt) => {
  // Guard first; then re-checked against the client that will actually be used.
  const client = FLASH_PAYMENT_ENABLED && isOrderPlacementAllowed() ? getStorefrontApiClient() : null;
  if (!client || client.defaults.baseURL !== ORDER_PLACEMENT_ALLOWED_BASE_URL) {
    return Promise.reject(
      new StorefrontApiError({
        message: "الدفع بفلاش غير مفعّل حالياً.",
        code: "payment_disabled",
      }),
    );
  }
  return sendPayRequest(client, attempt);
};

const payFallbackMessages: Record<PayFailureKind, string> = {
  gateway_unavailable: "فلاش مش متاح دلوقتي، جرّب كمان شوية",
  order_state_conflict: "حالة الطلب اتغيرت. بنحدّث البيانات.",
  rate_limited: "محاولات كتير. استنى شوية وجرّب تاني.",
  order_not_found: "مش لاقيين الطلب ده.",
  network: "تعذر الاتصال بالخادم. اتأكد من الإنترنت وجرّب تاني.",
  disabled: "الدفع بفلاش غير مفعّل حالياً.",
  unknown: "حصلت مشكلة. جرّب تاني بعد شوية.",
};

function classifyPayError(raw: unknown): Extract<PayResult, { ok: false }> {
  const error = toStorefrontApiError(raw);
  const kind: PayFailureKind =
    error.status === null && error.code === null
      ? "network"
      : error.code === "payment_disabled"
        ? "disabled"
        : error.code === "gateway_unavailable" || error.status === 502
          ? "gateway_unavailable"
          : error.code === "order_state_conflict"
            ? "order_state_conflict"
            : error.status === 429
              ? "rate_limited"
              : error.status === 404
                ? "order_not_found"
                : "unknown";
  // The backend's Arabic message wins, except for network failures.
  const message =
    kind === "network" || kind === "disabled"
      ? payFallbackMessages[kind]
      : kind === "gateway_unavailable"
        ? payFallbackMessages.gateway_unavailable
        : error.message || payFallbackMessages[kind];
  return {
    ok: false,
    kind,
    message,
    retryAfterSeconds: error.retryAfterSeconds,
    reuseAttempt: kind === "network" || kind === "gateway_unavailable",
  };
}

const PAY_MAX_SENDS = 3;

/**
 * Sends one pay attempt. Network failures and 502 gateway_unavailable are
 * retried with the SAME Idempotency-Key, at most 3 sends in all.
 */
export async function submitPayAttempt(
  attempt: PayAttempt,
  {
    send = sendPayWithLiveClient,
    sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms)),
  }: { send?: SendPay; sleep?: (ms: number) => Promise<void> } = {},
): Promise<PayResult> {
  for (let sendNumber = 1; ; sendNumber += 1) {
    try {
      return { ok: true, order: await send(attempt) };
    } catch (raw) {
      const failure = classifyPayError(raw);
      if (!failure.reuseAttempt || sendNumber >= PAY_MAX_SENDS) return failure;
      await sleep(failure.kind === "gateway_unavailable" ? 3000 : 1000 * sendNumber);
    }
  }
}

// ── Switch method: POST /orders/{number}/payment-method ──────────────
// (FRONTEND-CHANGES-2026-12-24: after a failed or unpaid Flash payment.)
export interface PaymentMethodChangeRequest {
  method: "cod" | "transfer" | "pickup";
  transfer_channel?: PaymentChannel["code"];
  /** Only a total the server itself returned (409 price_changed). */
  expected_total?: number;
}

/** One «تأكيد طريقة الدفع» press: the key and body never change on retries. */
export interface PaymentMethodChangeAttempt {
  readonly orderNumber: string;
  readonly idempotencyKey: string;
  readonly bodyJson: string;
}

export function createPaymentMethodChangeAttempt(
  orderNumber: string,
  body: PaymentMethodChangeRequest,
): PaymentMethodChangeAttempt {
  return Object.freeze({
    orderNumber,
    idempotencyKey: createIdempotencyKey(),
    bodyJson: JSON.stringify(body),
  });
}

export type PaymentMethodChangeFailureKind =
  | PayFailureKind
  | "payment_method_unavailable"
  | "price_changed"
  | "transfer_channel_required"
  | "validation";

export type PaymentMethodChangeResult =
  | { ok: true; order: OrderDetail }
  | {
      ok: false;
      kind: PaymentMethodChangeFailureKind;
      message: string;
      retryAfterSeconds: number | null;
      /** price_changed: the server's new total, to confirm on the next press. */
      serverTotal: number | null;
      fieldErrors: Record<string, string[]>;
      reuseAttempt: boolean;
    };

export type SendPaymentMethodChange = (
  attempt: PaymentMethodChangeAttempt,
) => Promise<OrderDetail>;

export async function sendPaymentMethodChangeRequest(
  client: AxiosInstance,
  attempt: PaymentMethodChangeAttempt,
  accessKey: string | null = orderAccessKeyStorage.get(attempt.orderNumber),
): Promise<OrderDetail> {
  const response = await client.post<unknown>(
    `orders/${encodeURIComponent(attempt.orderNumber)}/payment-method`,
    attempt.bodyJson,
    {
      headers: {
        "Content-Type": "application/json",
        "Idempotency-Key": attempt.idempotencyKey,
        ...(accessKey ? { "X-Order-Access": accessKey } : {}),
      },
      transformRequest: [(data: unknown) => data],
    },
  );
  const data = response.data as Partial<OrderDetailResponse> | null;
  if (!data?.order || typeof data.order.number !== "string") {
    throw new StorefrontApiError({
      message: "تعذر قراءة بيانات الطلب الواردة من الخادم.",
      status: response.status,
      code: "invalid_order_response",
      responseBody: response.data,
    });
  }
  return data.order;
}

const sendPaymentMethodChangeWithLiveClient: SendPaymentMethodChange = (attempt) => {
  // Same demo-only guard as order placement and Flash.
  const client =
    FLASH_PAYMENT_ENABLED && isOrderPlacementAllowed() ? getStorefrontApiClient() : null;
  if (!client || client.defaults.baseURL !== ORDER_PLACEMENT_ALLOWED_BASE_URL) {
    return Promise.reject(
      new StorefrontApiError({
        message: "تغيير طريقة الدفع غير مفعّل حالياً.",
        code: "payment_disabled",
      }),
    );
  }
  return sendPaymentMethodChangeRequest(client, attempt);
};

function classifyPaymentMethodChangeError(
  raw: unknown,
): Extract<PaymentMethodChangeResult, { ok: false }> {
  const error = toStorefrontApiError(raw);
  const details = isRecord(error.responseBody) && isRecord(error.responseBody.error)
    ? error.responseBody.error
    : {};
  const base = { retryAfterSeconds: error.retryAfterSeconds, serverTotal: null, fieldErrors: {} };

  if (error.code === "payment_method_unavailable") {
    return { ok: false, kind: "payment_method_unavailable", message: error.message || "طريقة الدفع دي مش متاحة دلوقتي. اختار طريقة تانية.", reuseAttempt: false, ...base };
  }
  if (error.code === "price_changed") {
    const quote = isRecord(details.quote) ? details.quote : null;
    const total = quote && typeof quote.total === "number" ? quote.total : null;
    return { ok: false, kind: "price_changed", message: error.message || "الإجمالي اتغير. راجع الإجمالي الجديد وأكد تاني.", reuseAttempt: false, ...base, serverTotal: total };
  }
  if (error.code === "retry_same_request" || error.code === "idempotency_request_in_progress") {
    return { ok: false, kind: "network", message: payFallbackMessages.network, reuseAttempt: true, ...base };
  }
  if (error.code === "transfer_channel_required") {
    return { ok: false, kind: "transfer_channel_required", message: "اختار قناة التحويل وجرّب تاني.", reuseAttempt: false, ...base };
  }
  if (error.status === 422 && Object.keys(error.fieldErrors).length > 0) {
    return { ok: false, kind: "validation", message: error.message || "راجع البيانات وجرّب تاني.", reuseAttempt: false, ...base, fieldErrors: error.fieldErrors };
  }
  const failure = classifyPayError(raw);
  return { ...failure, serverTotal: null, fieldErrors: {} };
}

/**
 * Sends one method change. Network failures, 502 gateway_unavailable and
 * "same request" answers resend the SAME key and body, at most 3 sends.
 */
export async function submitPaymentMethodChange(
  attempt: PaymentMethodChangeAttempt,
  {
    send = sendPaymentMethodChangeWithLiveClient,
    sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms)),
  }: { send?: SendPaymentMethodChange; sleep?: (ms: number) => Promise<void> } = {},
): Promise<PaymentMethodChangeResult> {
  for (let sendNumber = 1; ; sendNumber += 1) {
    try {
      return { ok: true, order: await send(attempt) };
    } catch (raw) {
      const failure = classifyPaymentMethodChangeError(raw);
      if (!failure.reuseAttempt || sendNumber >= PAY_MAX_SENDS) return failure;
      await sleep(
        failure.kind === "gateway_unavailable"
          ? 3000
          : Math.max(1, failure.retryAfterSeconds ?? sendNumber) * 1000,
      );
    }
  }
}

// ── Returns: POST /orders/{number}/return-request (WEB-API §10.6) ────
export interface ReturnRequestBody {
  reason_code: ReturnReasonCode;
  /** Optional, ≤ 500 chars. */
  note?: string;
}

/** One «إرسال طلب الاسترجاع» press: the key and body never change on retries. */
export interface ReturnRequestAttempt {
  readonly orderNumber: string;
  readonly idempotencyKey: string;
  readonly bodyJson: string;
}

export function createReturnRequestAttempt(
  orderNumber: string,
  body: ReturnRequestBody,
): ReturnRequestAttempt {
  const note = body.note?.trim();
  return Object.freeze({
    orderNumber,
    idempotencyKey: createIdempotencyKey(),
    bodyJson: JSON.stringify({ reason_code: body.reason_code, ...(note ? { note } : {}) }),
  });
}

export type ReturnRequestFailureKind =
  | "return_not_allowed"
  | "return_window_closed"
  | "return_reason_invalid"
  | "return_exists"
  | "part_required"
  | "validation"
  | "rate_limited"
  | "order_not_found"
  | "network"
  | "unknown";

export type ReturnRequestResult =
  | { ok: true; order: OrderDetail }
  | {
      ok: false;
      kind: ReturnRequestFailureKind;
      message: string;
      retryAfterSeconds: number | null;
      /** True when the next press must resend the same key and body. */
      reuseAttempt: boolean;
    };

export type SendReturnRequest = (attempt: ReturnRequestAttempt) => Promise<OrderDetail>;

/**
 * POST /orders/{number}/return-request — owner (bearer, added by the client)
 * or guest (`X-Order-Access`), optional `Idempotency-Key`. 201 `{order}`.
 */
export async function sendReturnRequest(
  attempt: ReturnRequestAttempt,
  client: AxiosInstance = getStorefrontApiClient(),
  accessKey: string | null = orderAccessKeyStorage.get(attempt.orderNumber),
): Promise<OrderDetail> {
  const response = await client.post<unknown>(
    `orders/${encodeURIComponent(attempt.orderNumber)}/return-request`,
    attempt.bodyJson,
    {
      headers: {
        "Content-Type": "application/json",
        "Idempotency-Key": attempt.idempotencyKey,
        ...(accessKey ? { "X-Order-Access": accessKey } : {}),
      },
      transformRequest: [(data: unknown) => data],
    },
  );
  const data = response.data as Partial<OrderDetailResponse> | null;
  if (!data?.order || typeof data.order.number !== "string") {
    throw new StorefrontApiError({
      message: "تعذر قراءة بيانات الطلب الواردة من الخادم.",
      status: response.status,
      code: "invalid_order_response",
      responseBody: response.data,
    });
  }
  return data.order;
}

const returnFallbackMessages: Record<ReturnRequestFailureKind, string> = {
  return_not_allowed: "الطلب ده مينفعش يترجع دلوقتي.",
  return_window_closed: "مدة الاسترجاع خلصت للطلب ده.",
  return_reason_invalid: "اختار سبب الاسترجاع من القايمة وجرّب تاني.",
  return_exists: "فيه طلب استرجاع مفتوح للطلب ده بالفعل. بنحدّث البيانات.",
  part_required: "الطلب ده جاي من أكتر من فرع ومينفعش يترجع من هنا. كلمنا على واتساب ونساعدك.",
  validation: "راجع البيانات وجرّب تاني.",
  rate_limited: payFallbackMessages.rate_limited,
  order_not_found: payFallbackMessages.order_not_found,
  network: payFallbackMessages.network,
  unknown: payFallbackMessages.unknown,
};

function classifyReturnRequestError(raw: unknown): Extract<ReturnRequestResult, { ok: false }> {
  const error = toStorefrontApiError(raw);
  const details = errorDetails(error);
  const base = { ok: false as const, retryAfterSeconds: error.retryAfterSeconds };

  if (isNetworkFailure(error) || error.code === "retry_same_request" || error.code === "idempotency_request_in_progress") {
    return { ...base, kind: "network", message: returnFallbackMessages.network, reuseAttempt: true };
  }
  switch (error.code) {
    case "return_window_closed": {
      const days = typeof details.window_days === "number" ? details.window_days : null;
      return {
        ...base,
        kind: "return_window_closed",
        message:
          days !== null
            ? `مدة الاسترجاع (${covertToArabicNumber(days)} يوم من الاستلام) خلصت للطلب ده.`
            : returnFallbackMessages.return_window_closed,
        reuseAttempt: false,
      };
    }
    case "return_not_allowed":
    case "return_reason_invalid":
    case "return_exists":
      return { ...base, kind: error.code, message: returnFallbackMessages[error.code], reuseAttempt: false };
    case "part_required":
    case "part_invalid":
      return { ...base, kind: "part_required", message: returnFallbackMessages.part_required, reuseAttempt: false };
  }
  if (error.status === 429) {
    return { ...base, kind: "rate_limited", message: returnFallbackMessages.rate_limited, reuseAttempt: false };
  }
  if (error.status === 404) {
    return { ...base, kind: "order_not_found", message: returnFallbackMessages.order_not_found, reuseAttempt: false };
  }
  if (error.status === 422 && Object.keys(error.fieldErrors).length > 0) {
    return {
      ...base,
      kind: "validation",
      message: Object.values(error.fieldErrors).flat()[0] ?? returnFallbackMessages.validation,
      reuseAttempt: false,
    };
  }
  return { ...base, kind: "unknown", message: returnFallbackMessages.unknown, reuseAttempt: false };
}

/**
 * Sends one return request. Network failures and "same request" answers
 * resend the SAME key and body, at most 3 sends; everything else ends it.
 */
export async function submitReturnRequest(
  attempt: ReturnRequestAttempt,
  {
    send = (a: ReturnRequestAttempt) => sendReturnRequest(a),
    sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms)),
  }: { send?: SendReturnRequest; sleep?: (ms: number) => Promise<void> } = {},
): Promise<ReturnRequestResult> {
  for (let sendNumber = 1; ; sendNumber += 1) {
    try {
      return { ok: true, order: await send(attempt) };
    } catch (raw) {
      const failure = classifyReturnRequestError(raw);
      if (!failure.reuseAttempt || sendNumber >= PAY_MAX_SENDS) return failure;
      await sleep(Math.max(1, failure.retryAfterSeconds ?? sendNumber) * 1000);
    }
  }
}
