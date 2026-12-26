import { getStorefrontApiClient, StorefrontApiError } from "@/config/storefrontApiClient";
import type { Address, AddressesResponse, AddressInput, AddressResponse } from "@/interfaces/services/addresses";

/** Max saved addresses per customer (an 11th → 422). */
export const MAX_ADDRESSES = 10;

function invalid(status: number): never {
  throw new StorefrontApiError({ message: "تعذر قراءة العناوين الواردة من الخادم.", status, code: "invalid_addresses_response" });
}

function list(data: Partial<AddressesResponse> | null, status: number): Address[] {
  return Array.isArray(data?.addresses) ? data.addresses : invalid(status);
}

/** GET /me/addresses — default first. */
export async function getAddresses(): Promise<Address[]> {
  const response = await getStorefrontApiClient().get<AddressesResponse>("me/addresses");
  return list(response.data, response.status);
}

/** POST /me/addresses → 201 {address}. */
export async function createAddress(input: AddressInput): Promise<Address> {
  const response = await getStorefrontApiClient().post<AddressResponse>("me/addresses", input);
  return response.data?.address ?? invalid(response.status);
}

/** PATCH /me/addresses/{id} — any subset of the POST fields. */
export async function updateAddress(id: number, changes: Partial<AddressInput>): Promise<Address> {
  const response = await getStorefrontApiClient().patch<AddressResponse>(`me/addresses/${id}`, changes);
  return response.data?.address ?? invalid(response.status);
}

/** DELETE /me/addresses/{id} → 204. The backend picks a new default if needed. */
export async function deleteAddress(id: number): Promise<void> {
  await getStorefrontApiClient().delete(`me/addresses/${id}`);
}

/** POST /me/addresses/{id}/default → the whole list. */
export async function setDefaultAddress(id: number): Promise<Address[]> {
  const response = await getStorefrontApiClient().post<AddressesResponse>(`me/addresses/${id}/default`);
  return list(response.data, response.status);
}
