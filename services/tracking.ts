import {
  getStorefrontApiClient,
  StorefrontApiError,
} from "@/config/storefrontApiClient";
import type {
  TrackOrderRequest,
  TrackingTimelineStep,
  TrackingResponseData,
} from "@/interfaces/services/tracking";
import { orderAccessKeyStorage } from "@/services/orders";

/** Last 4 phone digits handed from the order page to /track (session only, never in the URL). */
const trackPhoneKey = (orderNumber: string) => `sewar-track-last4:${orderNumber.toUpperCase()}`;

export const trackPhoneHandoff = {
  save(orderNumber: string, phone: string | null | undefined): void {
    const last4 = (phone ?? "").replace(/\D/g, "").slice(-4);
    if (last4.length !== 4 || typeof window === "undefined") return;
    try {
      window.sessionStorage.setItem(trackPhoneKey(orderNumber), last4);
    } catch {
      // Storage blocked: the shopper types the 4 digits.
    }
  },
  /** Reads and forgets it. */
  take(orderNumber: string): string | null {
    if (typeof window === "undefined") return null;
    try {
      const key = trackPhoneKey(orderNumber);
      const value = window.sessionStorage.getItem(key);
      window.sessionStorage.removeItem(key);
      return value && /^\d{4}$/.test(value) ? value : null;
    } catch {
      return null;
    }
  },
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isTimelineStep(value: unknown): value is TrackingTimelineStep {
  return (
    isRecord(value) &&
    typeof value.key === "string" &&
    typeof value.label === "string" &&
    (value.at === null || typeof value.at === "string") &&
    (value.state === "done" ||
      value.state === "current" ||
      value.state === "upcoming")
  );
}

function isTrackingProduct(value: unknown): boolean {
  return (
    isRecord(value) &&
    typeof value.name === "string" &&
    (value.image === null || typeof value.image === "string") &&
    (value.karat === 18 || value.karat === 21 || value.karat === 24) &&
    typeof value.gross_grams === "number" &&
    Number.isFinite(value.gross_grams) &&
    typeof value.line_total === "number" &&
    Number.isFinite(value.line_total)
  );
}

function isTrackingResponse(value: unknown): value is TrackingResponseData {
  if (!isRecord(value) || typeof value.server_time !== "string") return false;

  const tracking = value.tracking;
  if (!isRecord(tracking)) return false;
  const { shipment, totals } = tracking;
  if (!isRecord(shipment) || !isRecord(totals)) return false;

  return (
    typeof tracking.number === "string" &&
    typeof tracking.status === "string" &&
    typeof tracking.status_label === "string" &&
    typeof tracking.item_count === "number" &&
    Number.isFinite(tracking.item_count) &&
    typeof tracking.total === "number" &&
    Number.isFinite(tracking.total) &&
    Array.isArray(tracking.timeline) &&
    tracking.timeline.every(isTimelineStep) &&
    (shipment.type === "door" || shipment.type === "pickup") &&
    [shipment.carrier, shipment.waybill, shipment.eta_text, shipment.insurance_text, shipment.tracking_url].every(
      (field) => field === null || typeof field === "string",
    ) &&
    Array.isArray(shipment.tracking_events) &&
    (shipment.pickup_location === null ||
      (isRecord(shipment.pickup_location) &&
        typeof shipment.pickup_location.name === "string" &&
        (shipment.pickup_location.address === null ||
          typeof shipment.pickup_location.address === "string") &&
        (shipment.pickup_location.hours === null ||
          typeof shipment.pickup_location.hours === "string"))) &&
    (tracking.pickup === null ||
      (isRecord(tracking.pickup) &&
        typeof tracking.pickup.code === "string" &&
        typeof tracking.pickup.ready === "boolean")) &&
    Array.isArray(tracking.lines) &&
    tracking.lines.every(isTrackingProduct) &&
    (tracking.support_whatsapp === null ||
      typeof tracking.support_whatsapp === "string") &&
    [
      totals.gold_subtotal,
      totals.making_subtotal,
      totals.discount_total,
      totals.stones_subtotal,
      totals.shipping_fee,
      totals.total,
    ].every(
      (amount) => typeof amount === "number" && Number.isFinite(amount),
    )
  );
}

export async function trackOrder(
  request: TrackOrderRequest,
): Promise<TrackingResponseData["tracking"]> {
  // The order's access key (guest who placed it here) reveals the pickup code and skips the miss limit.
  const accessKey = orderAccessKeyStorage.get(request.number);
  const response = await getStorefrontApiClient().post<unknown>(
    "orders/track",
    request,
    accessKey ? { headers: { "X-Order-Access": accessKey } } : undefined,
  );

  if (!isTrackingResponse(response.data)) {
    throw new StorefrontApiError({
      message: "تعذر قراءة بيانات تتبع الطلب الواردة من الخادم.",
      status: response.status,
      responseBody: response.data,
    });
  }

  return response.data.tracking;
}
