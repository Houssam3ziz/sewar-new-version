import type { Cart, Envelope, Money } from "@/interfaces/services/webApi";

/** docs/WEB-API.md §10.7–10.8; must_change_password from FRONTEND-CHANGES-2026-12-24. */
export interface Customer {
  id: number;
  name: string;
  phone: string;
  phone_verified: boolean;
  email: string | null;
  birth_date: string | null;
  member_since: string;
  stats: { orders_count: number; total_spent: Money; grams_bought: number };
  must_change_password?: boolean;
}

export interface AuthResponse extends Envelope {
  auth: { token: string; token_expires_at: string; customer: Customer };
  /** The merged guest cart, or null when no X-Cart-Token was sent. */
  cart: Cart | null;
}

export interface MeResponse extends Envelope {
  customer: Customer;
}

export interface LoginRequest {
  phone: string;
  password: string;
  remember?: boolean;
}

export interface RegisterRequest {
  name: string;
  phone: string;
  email?: string;
  password: string;
  terms_accepted: true;
  remember?: boolean;
}
