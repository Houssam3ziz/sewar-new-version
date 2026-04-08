import { Product, Category as UICategory, GoldKarat } from "@/data/products";

export const BASE_URL = "https://sewar-backend-dymi.onrender.com/api";

export interface ContactFormData {
  name: string;
  phone: string;
  message: string;
}

export interface ContactResponse extends ContactFormData {
  id: number;
  created_at: string;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  image: string;
  created_at: string;
}

export interface OrderItem {
  product: number;
  quantity: number;
  price: string;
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

export interface BackendProduct {
  id: number;
  category?: Category;
  name: string;
  slug: string;
  description?: string;
  weight?: number;
  karat?: number;
  price?: string;
  image?: string;
  discount_percentage?: string;
  is_on_offer?: boolean;
  discount_price?: string;
  is_best_seller?: boolean;
  is_featured?: boolean;
  created_at?: string;
  additional_images?: AdditionalImage[];
}

export interface ProductQueryParams {
  category__slug?: string;
  karat?: string;
  price__gte?: string;
  price__lte?: string;
  weight__gte?: string;
  weight__lte?: string;
  search?: string;
}

export const mapBackendProductToUI = (bp: BackendProduct): Product => {
  return {
    id: bp.id.toString(),
    name: bp.name,
    category: (bp.category?.name || "") as UICategory,
    karat: bp.karat === 999 ? "999" : `${bp.karat || 21}K` as GoldKarat,
    weight: bp.weight || 0,
    laborPrice: bp.price ? parseFloat(bp.price) : 0,
    image: bp.image || "",
    images: bp.additional_images?.map(img => img.image) || [],
    isBestSeller: bp.is_best_seller,
    isFeatured: bp.is_featured,
    isOnOffer: bp.is_on_offer,
    discountPercentage: bp.discount_percentage ? parseFloat(bp.discount_percentage) : undefined,
    discountPrice: bp.discount_price ? parseFloat(bp.discount_price) : undefined,
  };
};

export const api = {
  categories: {
    getAll: async (): Promise<Category[]> => {
      const response = await fetch(`${BASE_URL}/categories/`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        throw new Error("Failed to fetch categories");
      }

      return response.json();
    },
    getOne: async (slug: string): Promise<Category> => {
      const response = await fetch(`${BASE_URL}/categories/${slug}/`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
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
    getAll: async (params?: ProductQueryParams): Promise<BackendProduct[]> => {
      const query = new URLSearchParams();
      if (params) {
        Object.entries(params).forEach(([key, value]) => {
          if (value) query.append(key, value);
        });
      }

      const response = await fetch(`${BASE_URL}/products/?${query.toString()}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        throw new Error("Failed to fetch products");
      }

      return response.json();
    },
    getOne: async (id: string): Promise<BackendProduct> => {
      const response = await fetch(`${BASE_URL}/products/${id}/`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        throw new Error("Failed to fetch product details");
      }

      return response.json();
    },
  },
  goldPrices: {
    getLive: async () => {
      const response = await fetch(`${BASE_URL}/gold-prices/live/`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        throw new Error("Failed to fetch gold prices");
      }

      return response.json();
    },
    getLiveSilver: async () => {
      const response = await fetch(`${BASE_URL}/gold-prices/live-silver/`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        throw new Error("Failed to fetch silver prices");
      }

      return response.json();
    },
  },
};
