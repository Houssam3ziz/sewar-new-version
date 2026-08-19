import { Product, Category as UICategory, GoldKarat } from "@/data/products";

export const BASE_URL = "https://sewaradmin.cloud/api";
export const MEDIA_URL = "https://sewaradmin.cloud";

export const formatImageUrl = (url?: string) => {
  if (!url) return "";
  if (url.startsWith("http")) return url;
  const cleanUrl = url.startsWith("/") ? url : `/${url}`;
  return `${MEDIA_URL}${cleanUrl}`;
};

export interface ContactFormData {
  name: string;
  phone: string;
  message: string;
}

export interface ContactResponse extends ContactFormData {
  id: number;
  created_at: string;
}

export interface GlobalPriceResponse {
  success: boolean;
  source: string;
  data: {
    gold_ounce_usd: number;
    silver_ounce_usd: number;
    timestamp: string;
  };
}

export interface SaghaUSDResponse {
  success: boolean;
  source: string;
  data: {
    sagha_usd_price: number;
    timestamp: string;
  };
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  image: string;
  is_hidden: boolean;
  created_at: string;
}

export interface OrderItem {
  product: number;
  quantity: number;
  price: string;
  weight: number;
}

export interface OrderData {
  full_name: string;
  phone_primary: string;
  phone_secondary: string;
  email: string;
  address: string;
  location_link: string;
  items: OrderItem[];
}

export interface OrderResponse {
  id: number;
  full_name: string;
  phone_primary: string;
  phone_secondary: string;
  email: string;
  address: string;
  items: OrderItem[];
  total_price: string;
  status: string;
  created_at: string;
}

export interface AdditionalImage {
  id: number;
  image: string;
}

export interface BackendAdditionalWeight {
  id: number;
  weight: number | string;
  description?: string;
}

export interface BackendProduct {
  id: number;
  categories?: Category[];
  category?: Category;
  name: string;
  slug?: string;
  description?: string;
  weight?: number | string;
  karat?: number | string;
  price?: string;
  image?: string;
  discount_percentage?: string;
  is_on_offer?: boolean;
  discount_price?: string;
  is_best_seller?: boolean;
  is_featured?: boolean;
  created_at?: string;
  additional_images?: AdditionalImage[];
  additional_weights?: BackendAdditionalWeight[];
  weights?: BackendAdditionalWeight[];
  additionalWeights?: BackendAdditionalWeight[];
  is_limited_stock?: boolean;
  stock_quantity?: number;
}

export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export interface ProductQueryParams {
  categories__slug?: string;
  karat?: string;
  price__gte?: string;
  price__lte?: string;
  weight__gte?: string;
  weight__lte?: string;
  search?: string;
  page?: number | string;
  page_size?: number | string;
  id__in?: string;
  is_best_seller?: boolean | string;
  is_featured?: boolean | string;
  is_on_offer?: boolean | string;
}

export const mapBackendProductToUI = (bp: BackendProduct): Product => {
  const primaryCategory = bp.category ?? bp.categories?.[0];
  return {
    id: bp.id.toString(),
    name: bp.name,
    category: (primaryCategory?.name || "") as UICategory,
    karat: (typeof bp.karat === 'string' ? parseInt(bp.karat) : bp.karat) === 999 ? "999" : `${bp.karat || 21}K` as GoldKarat,
    weight: typeof bp.weight === 'string' ? parseFloat(bp.weight) : (bp.weight || 0),
    laborPrice: bp.price ? parseFloat(bp.price) : 0,
    image: formatImageUrl(bp.image),
    images: bp.additional_images?.map(img => formatImageUrl(img.image)) || [],
    isBestSeller: bp.is_best_seller,
    isFeatured: bp.is_featured,
    isOnOffer: bp.is_on_offer,
    discountPercentage: bp.discount_percentage ? parseFloat(bp.discount_percentage) : undefined,
    discountPrice: bp.discount_price ? parseFloat(bp.discount_price) : undefined,
    isLimitedStock: bp.is_limited_stock,
    stockQuantity: bp.stock_quantity,
    additionalWeights: (bp.additional_weights || bp.weights || bp.additionalWeights || [])
      .map((w: BackendAdditionalWeight) => ({ 
        id: w.id, 
        weight: typeof w.weight === 'string' ? parseFloat(w.weight) : Number(w.weight), 
        description: w.description 
      })),
  };
};

export const api = {
  categories: {
    getAll: async (): Promise<Category[]> => {
      const response = await fetch(`${BASE_URL}/categories/`, {
        method: "GET",
      });


      if (!response.ok) {
        throw new Error("Failed to fetch categories");
      }

      const data: Category[] = await response.json();
      return data.map(cat => ({
        ...cat,
        image: formatImageUrl(cat.image)
      }));
    },
    getOne: async (slug: string): Promise<Category> => {
      const response = await fetch(`${BASE_URL}/categories/${slug}/`, {
        method: "GET",
      });


      if (!response.ok) {
        throw new Error("Failed to fetch category details");
      }

      return response.json();
    },
  },
  orders: {
    create: async (data: OrderData): Promise<OrderResponse> => {
      const response = await fetch(`${BASE_URL}/orders/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        throw new Error("Failed to create order");
      }

      return response.json();
    },
  },
  contact: {
    submit: async (data: ContactFormData): Promise<ContactResponse> => {
      const response = await fetch(`${BASE_URL}/contact/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || "Failed to submit contact form");
      }

      return response.json();
    },
  },
  products: {
    getAll: async (params?: ProductQueryParams): Promise<PaginatedResponse<BackendProduct>> => {
      const query = new URLSearchParams();
      if (params) {
        Object.entries(params).forEach(([key, value]) => {
          if (value) query.append(key, value);
        });
      }

      const response = await fetch(`${BASE_URL}/products/?${query.toString()}`, {
        method: "GET",
      });


      if (!response.ok) {
        throw new Error("Failed to fetch products");
      }

      return response.json();
    },
    getOne: async (id: string): Promise<BackendProduct> => {
      const response = await fetch(`${BASE_URL}/products/${id}/`, {
        method: "GET",
      });


      if (!response.ok) {
        throw new Error("Failed to fetch product details");
      }

      return response.json();
    },
  },
  goldPrices: {
    getGlobalPrices: async (): Promise<GlobalPriceResponse> => {
      const response = await fetch(`${BASE_URL}/gold-prices/live-global/`, {
        method: "GET",
      });

      if (!response.ok) {
        throw new Error("Failed to fetch global prices");
      }

      return response.json();
    },
    getSaghaUSDPrice: async (): Promise<SaghaUSDResponse> => {
      const response = await fetch(`${BASE_URL}/gold-prices/sagha-usd/`, {
        method: "GET",
      });

      if (!response.ok) {
        throw new Error("Failed to fetch sagha usd price");
      }

      return response.json();
    },
  },
};
