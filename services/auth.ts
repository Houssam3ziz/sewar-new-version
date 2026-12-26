import { getStorefrontApiClient, StorefrontApiError } from "@/config/storefrontApiClient";
import { guestCartTokenStorage } from "@/services/cart";
import type {
  AuthResponse,
  Customer,
  LoginRequest,
  MeResponse,
  RegisterRequest,
} from "@/interfaces/services/auth";

function cartTokenHeader(): Record<string, string> {
  const token = guestCartTokenStorage.get();
  return token ? { "X-Cart-Token": token } : {};
}

function assertAuthResponse(data: unknown): AuthResponse {
  const body = data as Partial<AuthResponse> | null;
  if (
    !body?.auth ||
    typeof body.auth.token !== "string" ||
    typeof body.auth.token_expires_at !== "string" ||
    !body.auth.customer
  ) {
    throw new StorefrontApiError({ message: "تعذر قراءة بيانات الدخول الواردة من الخادم." });
  }
  return { ...body, cart: body.cart ?? null } as AuthResponse;
}

/** Sends the guest cart token so the server merges the guest cart. */
export async function login(request: LoginRequest): Promise<AuthResponse> {
  const response = await getStorefrontApiClient().post<unknown>("auth/login", request, {
    headers: cartTokenHeader(),
  });
  return assertAuthResponse(response.data);
}

export async function register(request: RegisterRequest): Promise<AuthResponse> {
  const response = await getStorefrontApiClient().post<unknown>("auth/register", request, {
    headers: cartTokenHeader(),
  });
  return assertAuthResponse(response.data);
}

/** Revokes the token in use (204). */
export async function logout(): Promise<void> {
  await getStorefrontApiClient().post("auth/logout");
}

export async function getMe(): Promise<Customer> {
  const response = await getStorefrontApiClient().get<MeResponse>("me");
  if (!response.data?.customer) {
    throw new StorefrontApiError({ message: "تعذر قراءة بيانات الحساب." });
  }
  return response.data.customer;
}

/** PUT /me/password (204). Used for must_change_password. */
export async function changePassword(currentPassword: string, password: string): Promise<void> {
  await getStorefrontApiClient().put("me/password", {
    current_password: currentPassword,
    password,
  });
}
