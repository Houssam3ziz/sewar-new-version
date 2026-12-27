import {
  getStorefrontApiClient,
  StorefrontApiError,
} from "@/config/storefrontApiClient";
import { guestCartTokenStorage } from "@/services/cart";
import type {
  CheckoutQuoteRequest,
  CheckoutQuoteResponse,
  PaymentMethodsResponse,
  ShippingMethodsResponse,
  ShippingLocationsResponse,
  ShippingPackaging,
} from "@/interfaces/services/checkout";

function cartHeaders() {
  const token = guestCartTokenStorage.get();
  return token ? { "X-Cart-Token": token } : undefined;
}

export async function getShippingLocations(): Promise<ShippingLocationsResponse> {
  const response =
    await getStorefrontApiClient().get<ShippingLocationsResponse>(
      "shipping/locations",
    );
  if (
    !Array.isArray(response.data?.governorates) ||
    response.data.governorates.some(
      (governorate) =>
        !governorate ||
        typeof governorate.code !== "string" ||
        !Array.isArray(governorate.cities),
    )
  ) {
    throw new StorefrontApiError({
      message: "بيانات المحافظات والمدن الواردة من الخادم غير صالحة.",
    });
  }
  return response.data;
}

function isShippingPackaging(value: unknown): value is ShippingPackaging {
  if (typeof value !== "object" || value === null) return false;
  const packaging = value as Partial<ShippingPackaging>;
  return (
    typeof packaging.default === "object" &&
    packaging.default !== null &&
    typeof packaging.default.name === "string" &&
    (packaging.gift_box === null ||
      (typeof packaging.gift_box === "object" &&
        typeof packaging.gift_box.name === "string" &&
        typeof packaging.gift_box.price === "number")) &&
    (packaging.gift_card === null || typeof packaging.gift_card === "object")
  );
}

/**
 * GET /shipping/methods — WEB-API §shipping. Besides the flat list it returns
 * `packaging` (the first store's block with one; shown only, never sent) and
 * `store_ids` (the stores the list covers, from `stores[].store.id`).
 */
export async function getShippingMethods(
  governorateCode?: string,
): Promise<
  ShippingMethodsResponse & {
    packaging: ShippingPackaging | null;
    store_ids: number[];
  }
> {
  const response =
    await getStorefrontApiClient().get<ShippingMethodsResponse>(
      "shipping/methods",
      {
        params: governorateCode
          ? { governorate_code: governorateCode }
          : undefined,
        headers: cartHeaders(),
      },
    );
  if (!Array.isArray(response.data?.shipping_methods)) {
    throw new StorefrontApiError({
      message: "بيانات طرق الشحن الواردة من الخادم غير صالحة.",
    });
  }
  const stores = Array.isArray(response.data.stores) ? response.data.stores : [];
  const packaging =
    stores
      .map((entry) => entry?.packaging)
      .find((value): value is ShippingPackaging => isShippingPackaging(value)) ??
    null;
  const storeIds = stores
    .map((entry) => (entry?.store as { id?: unknown } | null | undefined)?.id)
    .filter((id): id is number => typeof id === "number");
  return { ...response.data, packaging, store_ids: storeIds };
}

export async function getPaymentMethods(): Promise<PaymentMethodsResponse> {
  const response =
    await getStorefrontApiClient().get<PaymentMethodsResponse>(
      "payment-methods",
    );
  if (
    !Array.isArray(response.data?.payment_methods) ||
    response.data.payment_methods.some(
      (method) =>
        !method ||
        typeof method.code !== "string" ||
        !Array.isArray(method.allowed_shipping_types) ||
        (method.channels !== undefined && !Array.isArray(method.channels)),
    )
  ) {
    throw new StorefrontApiError({
      message: "بيانات طرق الدفع الواردة من الخادم غير صالحة.",
    });
  }
  return response.data;
}

export async function createCheckoutQuote(
  request: CheckoutQuoteRequest,
): Promise<CheckoutQuoteResponse> {
  const response =
    await getStorefrontApiClient().post<CheckoutQuoteResponse>(
      "checkout/quote",
      request,
      { headers: cartHeaders() },
    );
  const quote = response.data?.quote;
  if (
    !quote ||
    ![
      quote.gold_subtotal,
      quote.making_subtotal,
      quote.stones_subtotal,
      quote.discount_total,
      quote.shipping_fee,
      quote.total,
      quote.credit_applied,
      quote.amount_due,
    ].every((value) => typeof value === "number" && Number.isFinite(value))
  ) {
    throw new StorefrontApiError({
      message: "تعذر قراءة عرض السعر الوارد من الخادم.",
    });
  }
  return response.data;
}
