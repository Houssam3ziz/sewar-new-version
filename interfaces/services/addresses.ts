import type { Envelope } from "@/interfaces/services/webApi";

/** Saved address (WEB-API §10.8). */
export interface Address {
  id: number;
  label: string;
  recipient_name: string;
  recipient_phone: string;
  governorate_code: string;
  governorate: string;
  city_code: string | null;
  city: string | null;
  details: string;
  landmark: string | null;
  is_default: boolean;
}

/** POST body; PATCH takes any subset. */
export interface AddressInput {
  label: string;
  recipient_name: string;
  recipient_phone: string;
  governorate_code: string;
  city_code?: string | null;
  details: string;
  landmark?: string | null;
  is_default?: boolean;
}

export interface AddressesResponse extends Envelope {
  addresses: Address[];
}

export interface AddressResponse extends Envelope {
  address: Address;
}
