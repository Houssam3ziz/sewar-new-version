export interface Iproducts {
  categories__slug?: string;
  karat?: string;
  price__gte?: string | number;
  price__lte?: string | number;
  weight__gte?: string | number;
  weight__lte?: string | number;
  search?: string;
  page?: number;
  page_size?: number;
}

export interface StorefrontProductsParams {
  category?: string[];
  karat?: number[];
  weight_min?: number;
  weight_max?: number;
  price_min?: number;
  price_max?: number;
  sort?:
    | "newest"
    | "price_asc"
    | "price_desc"
    | "weight_asc"
    | "weight_desc"
    | "best_selling";
  /** Name search (WEB-API §10.2). */
  q?: string;
  page: number;
  per_page: number;
  /** «خصائص» toggles (WEB-API §10.2). */
  instant_delivery?: 1;
  has_making_discount?: 1;
  has_stones?: 1;
}
