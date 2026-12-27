import type { Envelope, Money } from "@/interfaces/services/webApi";

export interface Governorate {
  code: string;
  name: string;
  served: boolean;
  cities: { code: string; name: string }[];
}

export interface ShippingMethod {
  code: string;
  type: "door" | "pickup";
  name: string;
  eta_text: string;
  insured: boolean;
  insurance_text: string | null;
  fee: Money;
  available: boolean;
  unavailable_reason?: string;
  pickup_location: {
    name: string;
    address: string;
    hours: string | null;
  } | null;
  /** The store the method belongs to (multi-store carts). */
  store?: { id: number; name: string } | null;
}

export interface PaymentChannel {
  code: "instaPay" | "vodafoneCash" | "bank";
  name: string;
  account: {
    handle?: string;
    wallet_number?: string;
    bank_name?: string;
    account_name?: string;
    iban?: string;
  };
}

export interface PaymentMethod {
  code: "cod" | "transfer" | "pickup" | "gateway";
  name: string;
  available: boolean;
  allowed_shipping_types: ("door" | "pickup")[];
  description?: string;
  unavailable_reason?: string;
  payment_window_hours?: number;
  channels?: PaymentChannel[];
  brands?: string[];
  /** Gateway only (docs/FLASH-STOREFRONT.md §2). Only "flash" is live; others come with available:false. */
  provider?: "flash" | "paymob" | "fawry" | "kashier";
  min_amount?: number;
  payment_window_minutes?: number;
  /** COD collection fee etc. (FRONTEND-CHANGES-2026-12-24). 0 until the store sets it. */
  fee?: Money;
  /** e.g. card discount. Applied by the server in POST /checkout/quote. */
  discount?: { amount: Money; label: string } | null;
}

export interface ShippingLocationsResponse extends Envelope {
  governorates: Governorate[];
}

/** Shown as drawn; neither gift option is selectable yet. */
export interface ShippingPackaging {
  default: { name: string; note: string | null };
  /** price 0 means free. */
  gift_box: { name: string; note: string | null; price: Money; selectable: false } | null;
  gift_card: { max_length: number; selectable: false } | null;
}

export interface ShippingMethodsResponse extends Envelope {
  shipping_methods: ShippingMethod[];
  stores?: { store: { id: number; name: string } | null; shipping_methods: ShippingMethod[]; packaging: ShippingPackaging | null }[];
}

export interface PaymentMethodsResponse extends Envelope {
  payment_methods: PaymentMethod[];
}

export interface CheckoutQuoteRequest {
  shipping: {
    method_code: string;
    governorate_code?: string;
  };
  /** The selected method: the quote then includes its payment_fee / payment_discount. */
  payment?: { method: PaymentMethod["code"] };
  use_credit?: boolean;
}

export interface CheckoutQuote {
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
  lock: {
    expires_at: string;
    remaining_seconds: number;
  } | null;
  credit_applied: Money;
  amount_due: Money;
  credit: {
    available: Money;
    applied: Money;
  };
}

export interface CheckoutQuoteResponse extends Envelope {
  quote: CheckoutQuote;
}
