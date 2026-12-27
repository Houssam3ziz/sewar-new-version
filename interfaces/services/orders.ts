import type { Cart, CartResponse, Envelope, Money } from "@/interfaces/services/webApi";
import type { CheckoutQuote, PaymentChannel, PaymentMethod } from "@/interfaces/services/checkout";

/** Body of `POST /orders` (docs/WEB-API.md §10.4, FLASH-STOREFRONT.md §3). */
export interface PlaceOrderRequest {
  contact: { name: string; phone: string; email?: string };
  shipping: {
    method_code: string;
    /** Door only. Pickup ignores the address, so it is never sent. */
    address?: {
      governorate_code: string;
      city_code?: string;
      details: string;
      landmark?: string;
    };
  };
  payment: {
    method: PaymentMethod["code"];
    transfer_channel?: PaymentChannel["code"];
  };
  note?: string;
  expected_total: Money;
  terms_accepted: true;
  use_credit?: boolean;
  expected_credit?: Money;
}

export type OrderStatus =
  | "pending_payment"
  | "awaiting_confirmation"
  | "confirmed"
  | "preparing"
  | "ready_for_pickup"
  | "shipped"
  | "delivered"
  | "completed"
  | "cancelled"
  | "expired";

export type OrderPaymentStatus =
  | "unpaid"
  | "pending"
  | "paid"
  | "failed"
  | "refund_pending"
  | "refunded";

/** Flash redirect target (FLASH-STOREFRONT.md §7). */
export interface PaymentAction {
  type: "redirect";
  url: string;
  expires_at: string;
}

/** The fields of the Order the checkout needs; the server sends the full object. */
export interface PlacedOrder {
  number: string;
  status: OrderStatus;
  status_label: string;
  payment_status: OrderPaymentStatus;
  payment_status_label: string;
  placed_at: string;
  payment: {
    method: PaymentMethod["code"];
    method_label: string;
    provider?: "flash" | null;
    transfer_channel: PaymentChannel["code"] | null;
    transfer_account: Record<string, string> | null;
    due_at: string | null;
    can_pay?: boolean;
    action: PaymentAction | null;
  };
  totals: { total: Money; credit_applied: Money; amount_due: Money };
  access_key?: string | null;
}

export interface PlaceOrderResponse extends Envelope {
  order: PlacedOrder;
  access_key?: string | null;
}

/** What the checkout must do after a failed `POST /orders`. */
export type PlaceOrderFailure =
  | {
      kind: "price_lock_expired";
      message: string;
      /** The re-priced cart; replace the shared cart state with it. */
      cart: CartResponse | null;
    }
  | {
      kind: "price_changed";
      message: string;
      /** The re-priced cart; replace the shared cart state with it. */
      cart: CartResponse | null;
      quote: CheckoutQuote | null;
      reasons: string[];
    }
  | {
      kind: "credit_changed";
      message: string;
      credit: { available: Money; applied: Money } | null;
    }
  | {
      kind: "item_unavailable" | "item_held";
      message: string;
      items: { product_slug: string; reason?: string }[];
    }
  | {
      kind: "cart_has_issues";
      message: string;
      issues: Cart["issues"];
    }
  | { kind: "cart_already_ordered"; message: string; orderNumber: string | null }
  | {
      kind: "payment_method_unavailable";
      message: string;
      /** Flash only: gateway_disabled | gateway_min_amount | nothing_due. */
      reason: string | null;
    }
  | {
      kind: "validation";
      message: string;
      fieldErrors: Record<string, string[]>;
    }
  | {
      kind:
        | "shipping_not_available"
        | "too_many_open_orders"
        | "terms_not_accepted"
        | "transfer_channel_required"
        | "cart_empty"
        | "rate_limited"
        | "unknown";
      message: string;
    }
  | {
      /** Network failure or a server "try again": retry with the same key and body. */
      kind: "retryable";
      message: string;
    };

// ── GET /orders/{number} (docs/WEB-API.md §10.5, FLASH-STOREFRONT.md §4) ──
export interface OrderAddress {
  recipient_name: string;
  recipient_phone: string;
  governorate_code: string;
  governorate: string | null;
  city_code: string | null;
  city: string | null;
  details: string;
  landmark: string | null;
}

export interface OrderLine {
  product_slug: string | null;
  name: string;
  sku: string | null;
  image: string | null;
  type: "piece" | "made_to_order";
  qty: number;
  options: { size?: string } | null;
  karat: number | string;
  gross_grams: number;
  net_grams: number;
  line_total: Money;
  /** Owner only: delivered/completed and not reviewed yet (WEB-API §10.5). */
  can_review?: boolean;
}

export interface OrderDetail extends Omit<PlacedOrder, "payment" | "totals" | "access_key"> {
  shipping: {
    type: "door" | "pickup";
    method_code: string;
    method_name: string;
    eta_text: string | null;
    fee: Money;
    insured: boolean;
    address: OrderAddress | null;
    pickup_location: { name: string; address: string | null; hours: string | null } | null;
    tracking_url: string | null;
  };
  pickup: { code: string; ready: boolean } | null;
  payment: PlacedOrder["payment"] & {
    proof_uploaded: boolean;
    card_last4: string | null;
  };
  lines: OrderLine[];
  totals: {
    gold_subtotal: Money;
    making_subtotal: Money;
    stones_subtotal: Money;
    /** offer_discount + coupon_discount = discount_total. */
    discount_total: Money;
    offer_discount?: Money;
    coupon_discount?: Money;
    shipping_fee: Money;
    /** Both already included in `total`. */
    payment_fee?: Money;
    payment_discount?: Money;
    total: Money;
    credit_applied: Money;
    amount_due: Money;
  };
  can_cancel: boolean;
  /** Whole-order return (WEB-API §10.6). Null until one is requested. */
  return?: OrderReturn | null;
  can_request_return?: boolean;
  /** Stores the order was split into; a return on a multi-store order needs a `part`. */
  part_count?: number;
  coupon_code?: string | null;
  receipt_url: string;
  support_whatsapp: string | null;
}

export type ReturnReasonCode =
  | "wrong_size"
  | "not_as_described"
  | "damaged"
  | "changed_mind"
  | "other";

export interface OrderReturn {
  status: "requested" | "received" | "inspected" | "approved" | "rejected" | "refunded";
  status_label: string;
  requested_at: string;
  refund_amount: Money | null;
  refund_method: string | null;
  rejection_reason: string | null;
}

export interface OrderDetailResponse extends Envelope {
  order: OrderDetail;
}

// ── GET /me/orders (WEB-API §10.5) ───────────────────────────────────
export type MyOrdersFilter = "all" | "active" | "delivered";

export interface OrderSummary {
  number: string;
  placed_at: string;
  status: OrderStatus;
  status_label: string;
  payment_status: OrderPaymentStatus;
  item_count: number;
  net_grams: number;
  total: number;
  thumbnails: string[];
  can_track: boolean;
  receipt_url: string | null;
}

export interface MyOrdersResponse extends Envelope {
  orders: OrderSummary[];
  meta: { current_page: number; per_page: number; last_page: number; total: number };
}
