export type StorefrontKarat = 18 | 21 | 24;

export interface StorefrontCategory {
  slug: string;
  name: string;
  image: string | null;
  description: string | null;
  product_count: number;
  seo: {
    title: string;
    description: string | null;
  };
  children: StorefrontCategory[];
}

export interface StorefrontProduct {
  id: number;
  slug: string | null;
  sku: string | null;
  name: string;
  type: "piece" | "made_to_order";
  image: { url: string; alt: string } | null;
  karat: StorefrontKarat;
  gross_grams: number;
  net_grams: number;
  has_stones: boolean;
  price: number | null;
  making_discount_pct: number;
  badges: ("best_seller" | "new" | "making_discount")[];
  availability: "available" | "made_to_order" | "backorder" | "reserved" | "sold_out";
  rating: { average: number; count: number };
  is_wishlisted: boolean;
  offer: {
    label: string;
    making_discount_pct: number;
    ends_at: string | null;
  } | null;
}

export interface StorefrontKaratCard {
  karat: StorefrontKarat;
  price_per_gram: number | null;
  product_count: number;
  tagline?: string | null;
  highlight?: string | null;
}

interface StorefrontHomeSection {
  type: string;
  id: number;
  title: string | null;
  config: Record<string, unknown>;
}

export interface StorefrontCategoriesResponse {
  categories: StorefrontCategory[];
  server_time: string;
}

export interface StorefrontProductsResponse {
  products: StorefrontProduct[];
  meta: {
    current_page: number;
    per_page: number;
    last_page: number;
    total: number;
  };
  facets: {
    categories: { slug: string; name: string; count: number }[];
    karats: { karat: StorefrontKarat; count: number }[];
    weight: { min: number | null; max: number | null };
    price: { min: number | null; max: number | null };
    flags: {
      instant_delivery: number;
      has_making_discount: number;
      has_stones: number;
    };
  };
  prices_at: string;
  server_time: string;
}

export interface StorefrontSearchSuggestion {
  slug: string;
  name: string;
  image: string | null;
  karat: StorefrontKarat;
  price: number | null;
}

export interface StorefrontSearchSuggestResponse {
  suggestions: {
    products: StorefrontSearchSuggestion[];
    categories: Pick<StorefrontCategory, "slug" | "name">[];
  };
  server_time: string;
}

export interface StorefrontHomeResponse {
  sections: StorefrontHomeSection[];
  server_time: string;
}

/** `link` inside GET /home sections (WEB-API §10.1 GET /home). */
export type HomeLink =
  | { type: "listing"; query: Record<string, unknown> }
  | { type: "category" | "product" | "page" | "url"; target: string };

export interface HomeCta {
  label: string;
  link: HomeLink | null;
}

/** GET /home `hero` config; keys the store left empty are absent. */
export interface HomeHero {
  headline: string | null;
  subtitle: string | null;
  image: string | null;
  video: { url: string; mime: string; poster: string | null } | null;
  showKaratPrices: boolean;
  ctas: HomeCta[];
}

/** GET /home `promo` config. */
export interface HomePromo {
  badge: string | null;
  title: string;
  body: string | null;
  cta: HomeCta | null;
}

/** GET /home `formula` config.sample. */
export interface HomeFormulaSample {
  karat: StorefrontKarat;
  grams: number;
  price_per_gram: number | null;
  making_per_gram: number | null;
}

/** GET /products?per_page=1 facets used on the home page (karat counts, making-discount count). */
export interface CatalogFacetsSummary {
  karatCounts: Partial<Record<StorefrontKarat, number>>;
  makingDiscountCount: number;
}
