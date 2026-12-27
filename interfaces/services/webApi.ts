export type Money = number;
export type Grams = number;
export type ISODateTime = string;
export type ISODate = string;
export type Karat = 18 | 21 | 24;
export type Availability =
  | "available"
  | "made_to_order"
  | "backorder"
  | "reserved"
  | "sold_out";
export type ProductSort =
  | "newest"
  | "price_asc"
  | "price_desc"
  | "weight_asc"
  | "weight_desc"
  | "best_selling";
export type ProductBadge = "best_seller" | "new" | "making_discount";

export interface Envelope {
  server_time: ISODateTime;
}

export interface StoreConfig {
  handle: string;
  name: string;
  tagline: string | null;
  description: string | null;
  currency: "EGP";
  locale: "ar";
  direction: "rtl";
  logo: {
    light: string | null;
    dark: string | null;
  };
  favicon: string | null;
  banner: string | null;
  cover: string | null;
  theme: {
    mode: "light" | "dark";
    palette: {
      primary: string;
      accent: string;
      background: string;
      success: string;
      secondary?: string;
      text?: string;
    };
    font: string;
  };
  announcement: string | null;
  address: string | null;
  working_hours: string | null;
  trust_items: {
    icon:
      | "hallmark"
      | "shipping"
      | "returns"
      | "secure"
      | "certificate"
      | "support"
      | "price"
      | "gift";
    title: string;
    subtitle: string | null;
  }[];
  contacts: {
    phone: string | null;
    email: string | null;
    website: string | null;
    whatsapp: string | null;
  };
  social: {
    facebook: string | null;
    instagram: string | null;
    tiktok: string | null;
    youtube: string | null;
    x: string | null;
  };
  showrooms: {
    name: string;
    address: string;
    hours: string | null;
    phone: string | null;
    geo: { lat: number; lng: number } | null;
  }[];
  footer_columns: {
    title: string;
    links: {
      label: string;
      /** `url` may be absolute or a relative "/…" path. */
      type: "page" | "category" | "product" | "route" | "url";
      target: string;
    }[];
  }[];
  payment_labels: string[];
  price_lock_minutes: number;
  default_sort: ProductSort;
  per_page: number;
  checkout_note: string | null;
  features: {
    wishlist: boolean;
    coupons: boolean;
    reviews: boolean;
    budget_calculator: false;
    guest_checkout: boolean;
  };
  seo: {
    title: string;
    description: string | null;
    og_image: string | null;
  };
  policies: { slug: string; title: string }[];
  /** Enabled badges only, in display order (FRONTEND-CHANGES-2026-12-24). The returns label already holds the window. */
  trust_badges?: TrustBadge[];
  /** Return policy (FRONTEND-CHANGES-2026-12-24). `enabled` is false when `window_days` is 0. */
  returns?: StoreReturns;
}

export interface TrustBadge {
  key: "hallmark" | "returns" | "insured_shipping" | "tax_invoice" | "cod";
  label: string;
  icon: "hallmark" | "returns" | "shipping" | "certificate" | "secure";
}

export interface StoreReturns {
  enabled: boolean;
  window_days: number;
  refunds_making: boolean;
  shipping_paid_by: "customer" | "store";
  excludes_engraved: boolean;
  excludes_bullion: boolean;
  note: string | null;
}

/** A branch paused now or scheduled to pause. A branch paused now is left out of GET /shipping/methods. */
export interface PickupNotice {
  /** Matches the pickup shipping method `code`. */
  code: string;
  name: string;
  message: string;
  from: ISODate | null;
  until: ISODate | null;
}

/** `stores[]`, a sibling of `store` in GET /store. */
export interface StoreBranch {
  id: number;
  name: string;
  city: string | null;
  pickup_points: {
    code: string;
    name: string;
    address: string | null;
    hours: string | null;
  }[];
  pickup_notices: PickupNotice[];
}

export interface GoldPrices {
  karats: {
    karat: Karat;
    price_per_gram: Money | null;
    label: string;
  }[];
  updated_at: ISODateTime | null;
  is_stale: boolean;
}

export interface Category {
  slug: string;
  name: string;
  image: string | null;
  description: string | null;
  product_count: number;
  seo: {
    title: string;
    description: string | null;
  };
  children: Category[];
}

export interface HomeSection {
  type: string;
  id: number;
  title: string | null;
  config: Record<string, unknown>;
}

/** GET /home section «منتجات مختارة»: up to 12 cards in the team's order. */
export interface FeaturedProductsSection extends HomeSection {
  type: "featured_products";
  config: { products: ProductCard[]; subtitle?: string };
}

export interface Offer {
  label: string;
  making_discount_pct: number;
  ends_at: ISODateTime | null;
}

export interface ProductCard {
  id: number;
  slug: string | null;
  sku: string | null;
  name: string;
  type: "piece" | "made_to_order";
  image: { url: string; alt: string } | null;
  karat: Karat;
  gross_grams: Grams;
  net_grams: Grams;
  has_stones: boolean;
  price: Money | null;
  making_discount_pct: number;
  badges: ProductBadge[];
  availability: Availability;
  rating: { average: number; count: number };
  is_wishlisted: boolean;
  offer: Offer | null;
}

export interface PriceBreakdown {
  gold: {
    karat: Karat;
    net_grams: Grams;
    price_per_gram: Money;
    amount: Money;
  };
  making: {
    per_gram: Money;
    grams: Grams;
    amount: Money;
    discount_pct: number;
    discount_amount: Money;
  };
  stones: {
    amount: Money;
    label: string;
    details: string | null;
  } | null;
  total: Money;
  priced_at: ISODateTime;
}

export interface ProductDetail {
  id: number;
  slug: string;
  sku: string | null;
  name: string;
  type: "piece" | "made_to_order";
  description: string | null;
  category: {
    slug: string;
    name: string;
    breadcrumb: { slug: string; name: string }[];
  } | null;
  gallery: { url: string; alt: string; is_primary: boolean }[];
  karat: Karat;
  gross_grams: Grams;
  stone_grams: Grams;
  net_grams: Grams;
  attributes: { key: string; label: string; value: string }[];
  size_options: string[] | null;
  price_breakdown: PriceBreakdown | null;
  availability: Availability;
  max_qty: number;
  lead_time_days: number | null;
  badges: ProductBadge[];
  rating: { average: number; count: number };
  is_wishlisted: boolean;
  offer: Offer | null;
  info_sections: {
    key: "shipping" | "hallmark";
    title: string;
    page_slug: string;
  }[];
  similar: ProductCard[];
  seo: { title: string; description: string };
}

export interface StorefrontPage {
  slug: string;
  title: string;
  body_html: string;
  updated_at: ISODateTime;
}

export interface CartLine {
  id: number;
  qty: number;
  options: { size?: string } | null;
  product: {
    slug: string | null;
    name: string;
    sku: string | null;
    type: "piece" | "made_to_order";
    image: string | null;
  };
  karat: Karat;
  gross_grams: Grams;
  net_grams: Grams;
  price_per_gram: Money;
  gold_amount: Money;
  making_per_gram: Money;
  making_amount: Money;
  making_discount_pct: number;
  making_discount_amount: Money;
  stones_amount: Money;
  line_total: Money;
  availability: Availability;
  purchasable: boolean;
}

export interface Totals {
  item_count: number;
  gross_grams: Grams;
  net_grams: Grams;
  gold_subtotal: Money;
  making_subtotal: Money;
  stones_subtotal: Money;
  /** offer_discount + coupon_discount = discount_total. */
  discount_total: Money;
  offer_discount?: Money;
  coupon_discount?: Money;
  shipping_fee: Money | null;
  total: Money;
}

export interface Cart {
  token: string | null;
  item_count: number;
  lock: {
    prices: Record<"18" | "21" | "24", Money>;
    locked_at: ISODateTime;
    expires_at: ISODateTime;
    remaining_seconds: number;
    status: "active" | "renewed";
  } | null;
  repriced: {
    previous_total: Money;
    new_total: Money;
    lines: { id: number; previous: Money; current: Money }[];
  } | null;
  lines: CartLine[];
  coupon: {
    code: string;
    making_discount_pct: number;
    description: string;
    /** EGP taken off by the coupon. */
    discount_amount?: Money;
  } | null;
  totals: Totals;
  issues: {
    line_id: number | null;
    code:
      | "item_unavailable"
      | "item_held"
      | "sold_out"
      | "unavailable"
      | "coupon_removed";
    message_ar: string;
  }[];
  can_checkout: boolean;
}

export interface CartResponse extends Envelope {
  cart: Cart;
}

export interface StoreResponse extends Envelope {
  store: StoreConfig;
  stores?: StoreBranch[];
}

export interface ApiErrorResponse {
  message?: string;
  error?: {
    error?: string;
    code?: string;
    message?: string;
    message_ar?: string;
    [key: string]: unknown;
  };
  errors?: Record<string, string[]>;
}
