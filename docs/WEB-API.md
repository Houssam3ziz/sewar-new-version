# ZA Gold Flow — Web Storefront API: integration guide

**One self-contained file for building the online-store frontend (web SPA, Arabic, RTL) against the ZA Gold Flow backend.** It is written so an AI coding assistant — or a human — can build the whole storefront from it without reading anything else. Every field name, error code and example below was checked against the code and real responses (2026-12-12, branch `ecommerce`).

- Interactive reference (same endpoints, request/response schemas, try-it): `/docs/api/web` («Web Storefront API» tab; staff login required). Raw OpenAPI: `/docs/api/web.json`. This file: `/docs/api/web.md`.
- If anything here disagrees with the running API, the running API wins; tell the backend team.
- **Paying online with Flash** (wallet or Meeza / Visa / Mastercard, `payment.method = "gateway"`): the full storefront guide — states, polling, copy, test cards — is [FLASH-STOREFRONT.md](FLASH-STOREFRONT.md). This file carries the same fields and endpoints (§10.4, §10.5, §11.4a).

Contents: [1 Mental model](#1-mental-model) · [2 Base URL](#2-base-url-versioning-handle) · [3 Headers](#3-headers) · [4 Responses](#4-responses-envelope-numbers-dates-pagination) · [5 Errors](#5-errors) · [6 Rate limits](#6-rate-limits) · [7 CORS](#7-cors-and-hosting) · [8 Credentials](#8-credentials-the-client-keeps) · [9 Data models](#9-data-models-typescript) · [10 Endpoints](#10-endpoints) · [11 Flows](#11-end-to-end-flows) · [12 UI rules](#12-ui-rules) · [13 Statuses](#13-status-values) · [14 Gotchas](#14-gotchas) · [15 Deferred](#15-not-in-v1-hide-in-the-ui) · [16 Endpoint index](#16-endpoint-index-58) · Flash payments: [FLASH-STOREFRONT.md](FLASH-STOREFRONT.md)

---

## 1. Mental model

Read this before writing code; most mistakes come from treating this like a generic shop.

1. **Every piece is unique.** A product of type `piece` is one physical item (a ring, a bracelet) with its own weight and karat. Quantity is always 1; once sold it is gone. A few products are `made_to_order` (made on demand, `qty` up to `max_qty`, may offer `size_options`).
2. **Prices are computed on the server from the live gold board.** Price = gold (net grams × board price per gram for the karat) + making (gross grams × making per gram) − making discount + stones. The board moves during the day. **The client never computes or sends a price.** It shows the server's figures and sends back only `expected_total` (the total it showed) when placing an order.
3. **15-minute price lock.** The first item put into an empty cart locks the board prices (a karat → price map) for `store.price_lock_minutes` (15). Later adds use the same lock and do not extend it. When the lock expires, the next cart read re-locks at current prices (`lock.status: "renewed"` + `repriced` deltas) — or call `POST /cart/lock`.
4. **Adding to cart reserves nothing.** Another shopper can buy the same piece. The piece is **held only when the order is placed** (`POST /orders`); if it was sold or held meanwhile, placement answers `409 item_unavailable` / `item_held`.
5. **Orders are confirmed by staff.** COD / pay-at-pickup orders start `awaiting_confirmation` (staff call to confirm); transfer orders start `pending_payment` (customer transfers and uploads proof). Holds expire if nobody confirms (24 h for customers, 6 h for guests, 48 h for unpaid transfers) → order `expired`, piece back on sale.
6. **The ERP sale is booked on delivery + payment.** The order turns `completed` once delivered and the money is confirmed; the order's prices are final from placement (they never follow later gold moves).
7. **One storefront per handle — possibly several stores.** Every path is under `/{handle}`, which names a **storefront**: an organization's (every branch that joined it) or a standalone store's. Customer accounts and tokens belong to the storefront (valid on every store of it, `401` elsewhere). Products carry their `store{id, name}`.
9. **A multi-store cart becomes one order with parts.** Checkout picks a shipping method **per store** (`shipping.parts[]`); placement creates one order (the number the customer sees, `WEB-1042`) split into one **part** per store (`WEB-1042-1`, `WEB-1042-2`), each confirmed, shipped and invoiced by its own store. Order status/payment are aggregated (`partial: true` while parts differ); one-store orders look exactly as before (§10.5).
8. **Arabic only, Egyptian pounds only.** All user-facing strings (names, labels, error messages) are Arabic; money is EGP.

## 2. Base URL, versioning, handle

```
https://<api-host>/api/v1/ecommerce/{handle}/...
```

- `{handle}`: the storefront handle — lowercase `a-z`, `0-9`, `-`; 3–60 chars. Configure it per deployment (e.g. `VITE_STORE_HANDLE=sewar`). Unknown handle, storefront not granted / revoked by the platform, switched off, organization or store suspended, or no store taking part → `404 store_not_found` on every path (same answer for all).
- All paths in this file are relative to `/api/v1/ecommerce/{handle}` unless they start with `/api`. The only paths outside the handle are the payment webhooks `/api/v1/ecommerce/webhooks/flash` and `/api/v1/ecommerce/webhooks/{provider}/{handle}` (server-to-server, not for the frontend).
- Versioning is in the path (`v1`). Additive changes (new fields, new endpoints, new enum values) do not bump it: **ignore unknown fields, and treat unknown enum values gracefully** (unknown home section type → skip; unknown order status → show `status_label`).
- Custom domains are not routed in v1.

## 3. Headers

| Header | Send when | Value / rule |
|---|---|---|
| `Accept: application/json` | every request | Errors are always JSON under `/api`, but send it anyway. |
| `Content-Type: application/json` | JSON bodies | Except `POST /orders/{number}/payment-proof` → `multipart/form-data`. |
| `Accept-Language` | optional | Accepted and ignored; every answer is Arabic (`Content-Language: ar`). |
| `Authorization: Bearer <token>` | the shopper is signed in | Token from `auth.token` (login/register). Required on `/me*`, `/auth/logout`, `/cart/merge`, `POST /reviews`; optional elsewhere (cart, checkout, orders, products for `is_wishlisted`). An invalid/expired token on an optional route is **not ignored**: it answers `401 unauthenticated` — drop it and retry as a guest or re-login. |
| `X-Cart-Token: <40 chars>` | guest with a cart | Issued once by the first cart write (`cart.token` in the body **and** the `X-Cart-Token` response header). Send on every cart, shipping-methods, quote and `POST /orders` call while a guest. On `/auth/login` and `/auth/register` it merges the guest cart into the account. On `/cart/merge` it is required. When a valid bearer is sent, cart reads use the customer's cart. |
| `X-Order-Access: <32 chars>` | guest reading or acting on its order | `order.access_key` from the `POST /orders` response (returned once). Used by `GET /orders/{number}`, `/payment-proof`, `/cancel`, `/return-request`, and optionally `/orders/track` (to reveal the pickup code). Owners send the bearer instead. |
| `Idempotency-Key: <uuid>` | `POST /orders`, `POST /orders/{number}/pay` and `POST /orders/{number}/payment-method` (**required**); optional on `/payment-proof`, `/cancel`, `/return-request`, `POST /reviews` | 1–100 printable ASCII chars (else `422 idempotency_key_invalid`), UUID v4 recommended. Generate one per user action («تأكيد الطلب» press); reuse it on network retries and on `503 retry_same_request`; generate a **new** one after a `409 price_changed` / `price_lock_expired` (the body changes). Scope: the customer, else the cart token (a guest without `X-Cart-Token` gets no idempotency). |

Response headers worth reading: `X-Cart-Token` (new guest cart), `Idempotent-Replayed: true` (a replayed answer), `Retry-After` / `X-RateLimit-Limit` / `X-RateLimit-Remaining` (429), `Retry-After: 600` (503 maintenance), `Content-Language: ar`. All are CORS-exposed (§7).

## 4. Responses: envelope, numbers, dates, pagination

**Envelope** (not Laravel's `data` wrapper):

```jsonc
// single resource
{ "product": { ... }, "server_time": "2026-12-12T08:23:41+00:00" }
// list
{ "reviews": [ ... ], "meta": { "current_page": 1, "per_page": 10, "last_page": 3, "total": 27 }, "server_time": "..." }
```

- The top-level key names the resource (`store`, `cart`, `order`, `products`, …). Some endpoints add extra top-level keys (`facets`, `prices_at`, `summary`, `skipped`, `access_key`); they sit before `server_time`.
- `server_time` is on every 2xx JSON answer: use it for every countdown (§12).
- `204 No Content` (no body) for deletes, logout, password change, the visit beacon.
- **Numbers are JSON numbers**, never pre-formatted: money in EGP with up to 2 decimals (`24882.3`), grams up to 3 (`3.25`), percentages up to 2. There is no currency field per amount (`store.currency = "EGP"`).
- **Identifiers and data strings use Western digits** (`"WEB-1042"`, `"01022447789"`).
- **Timestamps** are ISO-8601 with offset (`"2026-12-12T08:23:00+00:00"`; the API currently answers in UTC). Parse them; do not string-compare. Dates without time are `YYYY-MM-DD`. `null` = not happened / not set.
- **Phones** are accepted as `01XXXXXXXXX`, `+201XXXXXXXXX`, `201XXXXXXXXX`, `00201XXXXXXXXX` (spaces/dashes ignored) and returned as `01XXXXXXXXX`. Store phones in `store.contacts` / `support_whatsapp` are returned as entered (often `+20…`).
- **Images** are absolute URLs (or `null`).
- **Pagination:** query `page` (≥ 1) and `per_page`. Defaults: products/search = the store's `store.per_page` (9 by default; max 48), reviews 10 (max 50), my orders 10 (max 50). A page past the end returns an empty list with correct `meta`. Wishlist, addresses, categories, pages are not paginated.
- **Query arrays** use repeated bracket keys: `category[]=khawatem&category[]=ghawayesh`, `karat[]=21&karat[]=18`. Booleans in queries: `1`/`0` (also `true`/`false`).

## 5. Errors

Every non-2xx body is JSON in one of two shapes. **Branch on whether `error` or `errors` is present.**

**Business refusal / conflict / auth / not found / rate limit:**

```json
{
  "message": "القطعة دي اتباعت أو محجوزة لطلب تاني.",
  "error": {
    "error": "item_unavailable",
    "code": "item_unavailable",
    "message": "القطعة دي اتباعت أو محجوزة لطلب تاني.",
    "message_ar": "القطعة دي اتباعت أو محجوزة لطلب تاني.",
    "items": [{ "product_slug": "khatem-solitaire-18", "reason": "sold" }]
  }
}
```

- `error.code` is the stable machine key (`error.error` repeats it). `message` = `error.message_ar` = Arabic text you can show as is. Extra keys per code are listed below.

**Validation (`422`)** — field rules failed; no `error` key:

```json
{
  "message": "الاسم لازم يكون 3 حرف على الأقل. (and 1 more error)",
  "errors": {
    "contact.name": ["الاسم لازم يكون 3 حرف على الأقل."],
    "contact.phone": ["رقم الموبايل مش صحيح."]
  }
}
```

Show `errors[field][0]` under the matching input (keys use dot paths: `shipping.address.details`, `product_slugs.0`, `karat.0`). Messages are Arabic.

Other shapes you may meet: framework `404 {"message": "..."}` for a path that does not exist, and `403 {"message": "Invalid signature."}` for an expired receipt link — no `error.code` in either.

### Error code catalog

| HTTP | `error.code` | When | Extra keys | What the UI should do |
|---|---|---|---|---|
| 401 | `unauthenticated` | Customer route without a valid token; token expired/revoked/of another storefront; account disabled; a bad token on an optional route; a guest placing an order while `features.guest_checkout` is false | — | Drop the token, show login (keep the cart token). For guest checkout off: ask to sign in. |
| 403 | `feature_disabled` | Any `/me/wishlist*` call while `features.wishlist` is off; `POST /reviews` while `features.reviews` is off | — | Hide the feature (read `store.features`). |
| 404 | `store_not_found` | Unknown handle, storefront off / not granted / revoked, suspended | — | Full-page "store unavailable". |
| 404 | `product_not_found` | Unknown slug, hidden/draft product, sold piece set to hide; `product=` filter on reviews with an unknown slug | — | 404 page; remove from local wishlist. |
| 404 | `page_not_found` | Unknown or hidden page slug | — | 404 page / hide the link. |
| 404 | `cart_not_found` | `X-Cart-Token` unknown, already converted to an order, abandoned or merged | — | Delete the stored cart token, call `GET /cart` again (empty cart). |
| 404 | `cart_item_not_found` | Line id not in this cart | — | Re-fetch the cart. |
| 404 | `address_not_found` | Address id not the customer's (also on `POST /orders` with `shipping.address_id`) | — | Re-fetch addresses. |
| 404 | `order_not_found` | Unknown number; another customer's order; a guest order without its valid `X-Order-Access`; tracking number/digits mismatch (same answer for all, never 403) | — | "Order not found"; for tracking: "check the number and last 4 digits". |
| 404 | `provider_not_found` | Per-store webhook for a gateway that is not configured | — | Not a frontend call. |
| 409 | `item_unavailable` | `POST /cart/items` for a sold / unpublished / switched-off product; `POST /orders` when a piece was sold meanwhile | `items[]` `{product_slug, reason}` (on placement) | Show which piece, offer to remove it from the cart. |
| 409 | `item_held` | The piece is held by another shopper's order (add to cart, or the placement race) | `items[]` `{product_slug}` | "Reserved right now" — suggest similar products. |
| 409 | `price_lock_expired` | `POST /orders` after `cart.lock.expires_at`. The cart was re-locked at current prices; nothing was created | `cart` (full Cart) | Replace the cart with `error.cart`, show the new totals, re-quote, ask to confirm again with a **new** Idempotency-Key. |
| 409 | `price_changed` | `POST /orders` with `expected_total` ≠ the server total (coupon dropped, shipping fee changed, product edited, the payment method's fee / discount not in the quote…); `POST /orders/{number}/payment-method` when the new method's fee / discount moves the total | `cart` (not on payment-method), `quote`, `reasons[]` ∈ `coupon_removed`, `shipping_changed`, `product_changed`, `payment_changed` | Show `error.quote.total`, explain by `reasons`, confirm again with `expected_total = error.quote.total` (re-check credit) and a **new** key. |
| 409 | `credit_changed` | `POST /orders` with `expected_credit` ≠ the credit the order would take now | `credit{available, applied}` | Re-quote with `use_credit`, show the new amount due, confirm again. |
| 409 | `cart_already_ordered` | The cart was already turned into an order (double submit with a new key — guest or signed-in, the latter within 15 minutes of placing) | `order_number` | Go to that order; drop the cart token. |
| 409 | `order_state_conflict` | Cancel when not allowed; proof on an order that is not awaiting a transfer; `POST /orders/{number}/pay` or `/payment-method` on an order that is paid (Flash re-checked first), expired, cancelled or not a gateway order; delete account with an open order | `status`, `payment_status` (cancel/proof/pay) | Refresh the order and show its real state; hide the action. |
| 409 | `review_exists` | The customer already reviewed this product | — | Show "already reviewed". |
| 409 | `return_exists` | The order already has a live (not rejected) return | — | Refresh the order (`return` block). |
| 409 | `idempotency_key_reused` | Same `Idempotency-Key` with a different body or path | — | Bug: generate a new key per action. |
| 409 | `idempotency_request_in_progress` | The first request with this key is still running | — | Wait ~1 s, resend the same request with the same key. |
| 409 | `duplicate_record` | Two requests raced on a unique value | — | Retry once / refresh. |
| 422 | (validation) | Field rules failed | `errors{}` | Show field messages. |
| 422 | `idempotency_key_required` | `POST /orders` without the header | — | Bug: always send it. |
| 422 | `idempotency_key_invalid` | Key longer than 100 chars | — | Bug. |
| 422 | `invalid_credentials` | Login phone/password wrong (one code for both) | — | Show `message`. |
| 422 | `account_disabled` | Login to a disabled account | — | Show `message` + WhatsApp contact. |
| 409 | `part_not_cancellable` | Cancel on a multi-part order: no part / not every named part can still be cancelled (also when they are all already cancelled) | `parts[] {number, store_id, status}` | Reload the order; show which parts are already on their way. |
| 422 | `part_invalid`, `part_required` | `parts[]` / `part` names a number not in the order; a return request on a multi-part order without `part` | `field` | Ask which store's part. |
| 422 | `phone_already_registered` | Register with a phone that already has an account in this storefront (any of its stores) | — | Offer login. |
| 422 | `current_password_incorrect` | Change password / delete account with a wrong current password | — | Field error on current password. |
| 422 | `terms_not_accepted` | Register or place order without `terms_accepted: true` | — | Highlight the checkbox. |
| 422 | `coupon_invalid` | Unknown, inactive, not started, expired, used up, coupons switched off, or a segment coupon the customer is not in (one answer for all) | — | "Invalid code". |
| 422 | `coupon_min_subtotal` | Cart below the coupon minimum | `min_subtotal` | "Needs a total of at least X". |
| 422 | `coupon_min_weight` | Cart's gross grams below the coupon minimum | `min_weight_grams` | "Needs at least X g". |
| 422 | `coupon_usage_limit` | The customer (or guest phone) used it the maximum times | — | Show `message`. |
| 422 | `coupon_not_applicable` | The cart has no making charges to discount | — | Show `message`. |
| 422 | `cart_empty` | Quote / lock / place order / coupon on an empty cart (or no cart) | — | Send to the cart page. |
| 422 | `cart_has_issues` | `POST /orders` while a line is not purchasable | `issues[]` (as `cart.issues`) | Show the issues; ask to remove those lines. |
| 422 | `qty_not_allowed` | `qty` > 1 on a piece, or > `max_qty` on made-to-order (all its size lines together) | `max_qty` | Clamp the stepper. |
| 422 | `option_required` | Made-to-order product with `size_options` added without `options.size` | `allowed[]` | Ask for a size. |
| 422 | `option_invalid` | `options.size` not in the product's `size_options` | `allowed[]` | Ask for a valid size. |
| 422 | `market_price_unavailable` | No gold price has ever been seen; nothing can be priced | — | "Prices unavailable, try later". |
| 422 | `shipping_not_available` | Method inactive / unknown, door without `governorate_code`, or the governorate is not served | — | Ask for another method/governorate. |
| 422 | `payment_method_unavailable` | Method disabled, or not allowed with the shipping type (§10.4 combinations). For COD and Flash, `error.reason` says why: `cod_max_order_total`, `cod_governorate`, `gateway_disabled` (store switched Flash off meanwhile), `gateway_min_amount` (amount due < 5 EGP), `nothing_due` (store credit covers everything) | `reason` | Re-render payment options. `gateway_disabled`: refresh `/payment-methods` and ask to choose again; `gateway_min_amount`: «أقل مبلغ للدفع بفلاش ٥ جنيه», offer another method; `nothing_due`: place it with another method. |
| 422 | `part_cancel_not_allowed` | Cancel with `parts[]` on an **unpaid** multi-store Flash order (it is cancelled whole until paid) | — | Hide per-part cancel buttons until the order is paid. |
| 502 | `gateway_unavailable` | `POST /orders/{number}/pay`: Flash cannot be reached right now; `POST /orders/{number}/payment-method`: Flash could not confirm the open payment is closed | `retryable: true` | «فلاش مش متاح دلوقتي، جرّب كمان شوية»; retry with the **same** Idempotency-Key after a few seconds. |
| 422 | `transfer_channel_required` | `payment.method = transfer` without an enabled `transfer_channel` | — | Ask for a channel. |
| 422 | `credit_unavailable` | `use_credit: true` from a guest, an account not linked to the store, or with no credit | `field: "use_credit"` | Hide the credit toggle. |
| 422 | `customer_unavailable` | Placing an order for a disabled/deleted account | — | Sign out. |
| 422 | `review_not_allowed` | Not a verified purchase (order not the customer's, not containing the product, or not delivered/completed) | — | Hide «اكتب تقييم» for that line. |
| 422 | `upload_invalid` | Proof not jpg/png/webp/pdf or larger than 5 MB | — | Field error on the file input. |
| 422 | `return_not_allowed` | Returns switched off in the store, or the order is not `delivered`/`completed` | `status` (when status is the reason) | Hide the return button (`can_request_return`). |
| 422 | `return_window_closed` | After the return window (default 14 days from delivery) | `window_days` | "Return window closed". |
| 422 | `return_reason_invalid` | `reason_code` not in the list | `field` | Bug. |
| 422 | `too_many_open_orders` | This signed-in customer (by account) / this guest phone (guest orders only) already has 2, or this IP 3, orders not yet confirmed by staff | — | "You already have orders being confirmed; contact us on WhatsApp". |
| 429 | `rate_limited` | A limiter was hit (§6) | `retry_after` (seconds) + header `Retry-After` | Disable the action for `retry_after` seconds; for the visit beacon just drop it. |
| 503 | `store_maintenance` | The store is in maintenance mode (every storefront route) | header `Retry-After: 600`; `message` = the store's maintenance text | Full-page maintenance screen with `message`; retry later. |
| 503 | `retry_same_request` | A database deadlock survived every retry; nothing was saved | `retryable: true` | Resend the **same** request (same Idempotency-Key) after `Retry-After`. |

## 6. Rate limits

Every limit answers `429 rate_limited` with `error.retry_after` and the `Retry-After` header. Every key starts with the storefront id: all stores of an organization's storefront share one budget, so «per store» below means per storefront.

| Limiter | Applies to | Limit |
|---|---|---|
| `ecommerce` | every storefront route | 300/min per storefront + IP («per store» below = per storefront) |
| `ecommerce-auth` | `POST /auth/login`, `/auth/register` | 5/min per store + phone + IP, and 20/min per store + IP (login/register) |
| `ecommerce-checkout` | `POST /orders`, `/checkout/quote`, `/cart/coupon`, `/orders/{number}/return-request`, `/orders/{number}/pay`, `/orders/{number}/payment-method` | 10/min per store + cart (bearer token, else `X-Cart-Token`, else IP) |
| `ecommerce-order` | `POST /orders` | 5 **placed** orders/hour per store + IP, whatever cart token is sent (a slot is taken before placing and given back if placement fails, so refusals and replays don't count and parallel requests cannot overshoot it) |
| `ecommerce-coupon` | `POST /cart/coupon` | 20 per 10 min per store + IP |
| `ecommerce-track` | `POST /orders/track` | 10/min per store + IP; plus 5 failed tries/hour per store + IP (whatever number; not per order number); the miss limit never blocks or counts a request with the owner's bearer or the order's `X-Order-Access` |
| `ecommerce-reviews` | `POST /reviews` | 5/hour per store + customer |
| `ecommerce-upload` | `POST /orders/{number}/payment-proof` | 10/hour per order + IP (only requests that passed the access check) |
| `ecommerce-account` | `PUT /me/password`, `DELETE /me` | 10/hour per store + customer |
| `ecommerce-visit` | `POST /visits` | 60/min per store + IP |

Not a rate limit but similar: **open-order caps** — at most 2 unconfirmed open orders per signed-in customer (by account; guest orders with the same phone don't count) or per guest phone (guest orders), and 3 per IP → `422 too_many_open_orders`. One client's placements run one after the other; one stuck behind another for over 10 s gets `503 retry_same_request` (resend the same request).

## 7. CORS and hosting

- CORS is enabled for `api/*` with `allowed_origins` from the server's `CORS_ALLOWED_ORIGINS` (`*` by default; production lists the storefront origin), all methods and headers, preflight cached 10 minutes.
- **No cookies / credentials**: `supports_credentials` is false. Authenticate with the `Authorization` header only; never `credentials: 'include'`.
- Exposed response headers: `X-Cart-Token`, `Idempotent-Replayed`, `Retry-After`, `X-RateLimit-Limit`, `X-RateLimit-Remaining`, `Content-Language`.
- The receipt is an HTML page on the API host (`receipt_url`); open it in a new tab.
- The webhook routes are server-to-server; never call them from the browser.

## 8. Credentials the client keeps

| What | From | Store in | Send as | Lifetime / drop when |
|---|---|---|---|---|
| Customer token | `auth.token` (login/register) | `localStorage` (with `token_expires_at`) | `Authorization: Bearer` | 30 days (90 with `remember: true`); drop on any `401 unauthenticated`. No refresh endpoint — log in again. |
| Guest cart token | `cart.token` / `X-Cart-Token` response header of the first cart write | `localStorage` | `X-Cart-Token` | Until the order is placed (`cart_already_ordered` / `cart_not_found` → drop), or merged at login. Keep it while signed in only until login/register has merged it. |
| Order access key | `order.access_key` of the `POST /orders` 201 (guests only) | `localStorage` map `{order_number: access_key}` | `X-Order-Access` | Forever (lets the guest reopen the order, upload proof, cancel, return). Shown once — never retrievable again. |
| Idempotency key | generated per action | memory (with the pending request) | `Idempotency-Key` | Reuse for retries of the same request; new key for a new attempt. |
| Visit session id | generated UUID | `sessionStorage` | body `session_id` | Per tab/session. |
| Guest wishlist | product slugs | `localStorage` | `POST /me/wishlist` after login | Clear after the push. |

## 9. Data models (TypeScript)

These are the exact shapes the API returns (2026-12-12). `Money` and `Grams` are plain numbers.

```ts
type Money = number;          // EGP, ≤ 2 decimals
type Grams = number;          // ≤ 3 decimals
type ISODateTime = string;    // "2026-12-12T08:23:00+00:00"
type ISODate = string;        // "1995-03-14"
type Karat = 18 | 21 | 24;

interface Envelope { server_time: ISODateTime }

// ── Store ────────────────────────────────────────────────────────────
interface StoreConfig {
  handle: string; name: string; tagline: string | null; description: string | null;
  currency: 'EGP'; locale: 'ar'; direction: 'rtl';
  logo: { light: string | null; dark: string | null };
  favicon: string | null; banner: string | null; cover: string | null;
  theme: {
    mode: 'light' | 'dark';
    palette: { primary: string; accent: string; background: string; success: string; secondary?: string; text?: string }; // #RRGGBB
    font: string; // "Cairo" (default), "Tajawal", "Almarai", "IBM Plex Sans Arabic"
  };
  announcement: string | null; address: string | null; working_hours: string | null;
  trust_items: { icon: 'hallmark'|'shipping'|'returns'|'secure'|'certificate'|'support'|'price'|'gift'; title: string; subtitle: string | null }[];
  contacts: { phone: string | null; email: string | null; website: string | null; whatsapp: string | null };
  social: { facebook: string | null; instagram: string | null; tiktok: string | null; youtube: string | null; x: string | null };
  showrooms: { name: string; address: string; hours: string | null; phone: string | null; geo: { lat: number; lng: number } | null }[];
  trust_badges: { key: 'hallmark'|'returns'|'insured_shipping'|'tax_invoice'|'cod'; label: string; icon: string }[];  // enabled only
  footer_columns: { title: string; links: { label: string; type: 'page'|'category'|'product'|'route'|'url'; target: string }[] }[];
  payment_labels: string[];          // derived from enabled payment methods
  price_lock_minutes: number;        // 15
  default_sort: ProductSort; per_page: number;
  checkout_note: string | null;
  features: { wishlist: boolean; coupons: boolean; reviews: boolean; budget_calculator: false; guest_checkout: boolean };
  seo: { title: string; description: string | null; og_image: string | null };
  policies: { slug: string; title: string }[]; // visible pages among shipping, returns, privacy, terms
}

interface GoldPrices {
  karats: { karat: Karat; price_per_gram: Money | null; label: string }[]; // label "عيار ٢١"
  updated_at: ISODateTime | null; is_stale: boolean;
}

interface Category {
  slug: string; name: string; image: string | null; description: string | null;
  product_count: number; seo: { title: string; description: string | null };
  children: Category[]; // max depth 2
}

interface HomeSection { type: string; id: number; title: string | null; config: Record<string, unknown> } // see §10.1

// ── Catalog ──────────────────────────────────────────────────────────
type Availability = 'available' | 'made_to_order' | 'backorder' | 'reserved' | 'sold_out';
type ProductSort = 'newest' | 'price_asc' | 'price_desc' | 'weight_asc' | 'weight_desc' | 'best_selling';
interface Offer { label: string; making_discount_pct: number; ends_at: ISODateTime | null }

interface ProductCard {
  id: number; slug: string | null; sku: string | null; name: string;
  type: 'piece' | 'made_to_order';
  image: { url: string; alt: string } | null;
  karat: Karat; gross_grams: Grams; net_grams: Grams; has_stones: boolean;
  price: Money | null;                 // live board price, discount applied; null = no gold price
  making_discount_pct: number;         // effective (product or running offer)
  badges: ('best_seller' | 'new' | 'making_discount')[];
  availability: Availability;
  rating: { average: number; count: number };
  is_wishlisted: boolean;              // false for guests
  offer: Offer | null;
  store: { id: number; name: string }; // the store holding the piece (org storefronts span several)
  pickup_available: boolean;           // that store has a pickup method
}

interface PriceBreakdown {
  gold: { karat: Karat; net_grams: Grams; price_per_gram: Money; amount: Money };
  making: { per_gram: Money; grams: Grams; amount: Money; discount_pct: number; discount_amount: Money };
  stones: { amount: Money; label: string; details: string | null } | null;
  total: Money; priced_at: ISODateTime;
}

interface ProductDetail {             // no `price` / `image` / `has_stones`: use price_breakdown.total and gallery
  id: number; slug: string; sku: string | null; name: string; type: 'piece' | 'made_to_order';
  karat: Karat; gross_grams: Grams; net_grams: Grams;
  badges: ProductCard['badges']; availability: Availability; rating: { average: number; count: number };
  is_wishlisted: boolean; offer: Offer | null;
  description: string | null;
  category: { slug: string; name: string; breadcrumb: { slug: string; name: string }[] } | null;
  gallery: { url: string; alt: string; is_primary: boolean }[];
  stone_grams: Grams;
  attributes: { key: string; label: string; value: string }[]; // ring_size, stone_carat, certificate…
  size_options: string[] | null;       // made-to-order only
  price_breakdown: PriceBreakdown | null; // null when sold_out or no price
  max_qty: number;                     // 1 for pieces
  lead_time_days: number | null;
  info_sections: { key: 'shipping' | 'hallmark'; title: string; page_slug: string }[];
  similar: ProductCard[];              // up to 4
  seo: { title: string; description: string | null };
}

interface Facets {
  categories: { slug: string; name: string; count: number }[];
  karats: { karat: Karat; count: number }[];
  weight: { min: number | null; max: number | null };
  price: { min: number | null; max: number | null };
  flags: { instant_delivery: number; has_making_discount: number; has_stones: number };
}

// ── Cart ─────────────────────────────────────────────────────────────
interface CartLine {
  id: number; qty: number; options: { size?: string } | null;
  product: { slug: string | null; name: string; sku: string | null; type: 'piece' | 'made_to_order'; image: string | null };
  karat: Karat; gross_grams: Grams; net_grams: Grams;
  price_per_gram: Money; gold_amount: Money; making_per_gram: Money; making_amount: Money;
  making_discount_pct: number; making_discount_amount: Money; stones_amount: Money;
  line_total: Money; availability: Availability; purchasable: boolean;
}
interface Totals {
  item_count: number; gross_grams: Grams; net_grams: Grams;
  gold_subtotal: Money; making_subtotal: Money; stones_subtotal: Money; discount_total: Money;
  offer_discount: Money; coupon_discount: Money; // discount_total split: product % / automatic offer + the cart coupon (B2)
  shipping_fee: Money | null;          // always null in the cart
  total: Money;                        // goods only in the cart
}
interface Cart {
  token: string | null;                // only in the response that created a guest cart
  item_count: number;
  lock: { prices: Record<'18' | '21' | '24', Money>; locked_at: ISODateTime; expires_at: ISODateTime;
          remaining_seconds: number; status: 'active' | 'renewed' } | null;   // null on an empty cart
  repriced: { previous_total: Money; new_total: Money; lines: { id: number; previous: Money; current: Money }[] } | null;
  lines: CartLine[];
  coupon: { code: string; making_discount_pct: number; free_shipping: boolean; description: string;
            discount_amount: Money } | null;   // discount_amount = the coupon's making discount in EGP (= totals.coupon_discount); 0 for a free-shipping-only code
  totals: Totals;
  issues: { line_id: number | null; code: 'item_unavailable' | 'item_held' | 'sold_out' | 'unavailable' | 'store_unavailable' | 'coupon_removed'; message_ar: string }[];
  can_checkout: boolean;
  parts: { store: { id: number; name: string }; lines: CartLine[]; goods_subtotal: Money; totals: Totals; shipping_methods: ShippingMethod[] }[]; // one per store, by store id
}

// A store's active method; in cart parts its fee is priced on that part's goods with no governorate (door = base fee, 0 over the free threshold).
// GET /shipping/methods adds `store: { id: number; name: string }` to each.
interface ShippingMethod { code: string; type: 'door' | 'pickup'; name: string; eta_text: string | null; insured: boolean; insurance_text: string | null;
  fee: Money; available: boolean; unavailable_reason?: string; pickup_location: { name: string; address: string | null; hours: string | null } | null }

interface Quote {
  gold_subtotal: Money; making_subtotal: Money; stones_subtotal: Money; discount_total: Money;
  offer_discount: Money; coupon_discount: Money;         // = discount_total (B2)
  shipping_fee: Money;
  payment_fee: Money; payment_discount: Money;           // the quoted payment.method's fee / discount (B1); 0 without payment.method
  total: Money;                                          // goods + shipping + payment_fee − payment_discount; send it as expected_total
  lock: { expires_at: ISODateTime; remaining_seconds: number } | null;
  credit_applied: Money; amount_due: Money;              // amount_due = total − credit_applied
  credit: { available: Money; applied: Money };
}

// ── Orders ───────────────────────────────────────────────────────────
type OrderStatus = 'pending_payment' | 'awaiting_confirmation' | 'confirmed' | 'preparing' | 'ready_for_pickup'
  | 'shipped' | 'delivered' | 'completed' | 'cancelled' | 'expired';
type PaymentStatus = 'unpaid' | 'pending' | 'paid' | 'failed' | 'refund_pending' | 'refunded';
interface TimelineStep { key: 'placed'|'confirmed'|'preparing'|'shipped'|'ready_for_pickup'|'delivered'|'cancelled'|'expired';
  label: string; at: ISODateTime | null; state: 'done' | 'current' | 'upcoming' }
interface OrderAddress { recipient_name: string; recipient_phone: string; governorate_code: string; governorate: string | null;
  city_code: string | null; city: string | null; details: string; landmark: string | null }

interface Order {
  number: string;                      // "WEB-1042"
  status: OrderStatus; status_label: string;
  payment_status: PaymentStatus; payment_status_label: string;
  placed_at: ISODateTime;
  contact: { name: string; phone: string; email: string | null };
  shipping: {
    type: 'door' | 'pickup'; method_code: string; method_name: string; eta_text: string | null; fee: Money; insured: boolean;
    address: OrderAddress | null;      // door only; several parts: the shared door address when any part is door
    pickup_location: { name: string; address: string | null; hours: string | null } | null;
    carrier: string | null; waybill: string | null; shipped_at: ISODateTime | null; delivered_at: ISODateTime | null;
    tracking_url: string | null; tracking_events: { text: string; at: ISODateTime }[];
  };
  pickup: { code: string; ready: boolean } | null;  // ready_for_pickup orders, owner/key holder only
  payment: {
    method: 'cod' | 'transfer' | 'pickup' | 'gateway'; method_label: string;
    provider: 'flash' | null;          // 'flash' for gateway orders
    transfer_channel: 'instaPay' | 'vodafoneCash' | 'bank' | null;
    transfer_account: Record<string, string> | null; // the channel's account block (handle / wallet_number / bank_name, account_name, iban)
    proof_uploaded: boolean;
    due_at: ISODateTime | null;        // transfer and gateway orders: pay before it or the order expires
    card_last4: string | null;         // the paying card's last 4 digits when Flash reported a card (B6); null for wallets / when Flash sends none
    can_pay: boolean;                  // show «ادفع دلوقتي» / «جرّب تاني» → POST /orders/{number}/pay
    action: { type: 'redirect'; url: string; expires_at: ISODateTime } | null; // open Flash payment page (new tab + QR on desktop)
  };
  lines: { product_slug: string | null; name: string; sku: string | null; image: string | null; type: 'piece' | 'made_to_order';
    qty: number; options: { size?: string } | null; karat: Karat; gross_grams: Grams; net_grams: Grams; price_per_gram: Money;
    gold_amount: Money; making_amount: Money; making_discount_amount: Money; stones_amount: Money; line_total: Money; can_review: boolean }[];
  totals: Omit<Totals, 'shipping_fee'> & { shipping_fee: Money; payment_fee: Money; payment_discount: Money; credit_applied: Money; amount_due: Money };
  coupon_code: string | null; prices_locked_at: ISODateTime | null;
  timeline: TimelineStep[];
  can_cancel: boolean; cancel_reason: string | null;
  return: { status: 'requested'|'received'|'inspected'|'approved'|'rejected'|'refunded'; status_label: string; requested_at: ISODateTime;
            refund_amount: Money | null; refund_method: 'original' | 'store_credit' | null; rejection_reason: string | null } | null;
  can_request_return: boolean;
  receipt_url: string;                 // signed, 24 h, regenerated on each read
  support_whatsapp: string | null;
  access_key?: string | null;          // only in the POST /orders response; non-null for guests
  partial: boolean; part_count: number; // several stores: one part per store
  parts: OrderPart[];                  // lines also carry part_number
}

interface OrderPart {
  number: string;                      // "WEB-1042-1" (a one-part order: the order number)
  store: { id: number; name: string };
  status: OrderStatus; status_label: string; payment_status: PaymentStatus; payment_status_label: string;
  items: Order['lines'];
  shipping: { method: string; method_name: string; type: 'door' | 'pickup'; eta_text: string | null; fee: Money;
    address: OrderAddress | null;      // door parts: the shared delivery address; pickup: null
    carrier: string | null;
    waybill: string | null; tracking_url: string | null; tracking_events: { text: string; at: ISODateTime }[];
    shipped_at: ISODateTime | null; delivered_at: ISODateTime | null };
  pickup_location: Order['shipping']['pickup_location']; pickup: Order['pickup'];
  payment: { status: PaymentStatus; amount_due: Money };
  totals: Order['totals']; timeline: TimelineStep[];
  can_cancel: boolean; cancel_reason: string | null; return: Order['return']; can_request_return: boolean;
}

interface OrderSummary { number: string; placed_at: ISODateTime; status: OrderStatus; status_label: string; payment_status: PaymentStatus;
  item_count: number; net_grams: Grams; total: Money; thumbnails: string[]; can_track: boolean; receipt_url: string }

interface Tracking { number: string; status: OrderStatus; status_label: string; item_count: number; total: Money; timeline: TimelineStep[];
  shipment: { type: 'door'|'pickup'; carrier: string | null; waybill: string | null; eta_text: string | null; insurance_text: string | null;
    pickup_location: Order['shipping']['pickup_location']; tracking_url: string | null; tracking_events: { text: string; at: ISODateTime }[] };
  pickup: { code: string; ready: boolean } | null;
  lines: { name: string; image: string | null; karat: Karat; gross_grams: Grams; line_total: Money }[];
  support_whatsapp: string | null;
  totals: { gold_subtotal: Money; making_subtotal: Money; discount_total: Money; stones_subtotal: Money; shipping_fee: Money; total: Money } }

// ── Customer ─────────────────────────────────────────────────────────
interface Customer { id: number; name: string; phone: string; phone_verified: false; email: string | null; birth_date: ISODate | null;
  member_since: ISODate; stats: { orders_count: number; total_spent: Money; grams_bought: Grams };
  must_change_password: boolean;  // true after a staff-issued temporary password, until PUT /me/password; ask for a new password after sign-in
  credit_by_store?: { store: { id: number; name: string }; available: Money }[] }  // always on GET/PATCH /me ([] when no store party is linked), absent from Auth.customer; one entry per linked store, by store id
interface Auth { token: string; token_expires_at: ISODateTime; customer: Customer }
interface Address { id: number; label: string; recipient_name: string; recipient_phone: string; governorate_code: string; governorate: string | null;
  city_code: string | null; city: string | null; details: string; landmark: string | null; is_default: boolean }
interface WishlistItem { product: ProductCard; price_at_save: Money | null; price_now: Money | null; change_pct: number | null; saved_at: ISODateTime }

// ── Reviews ──────────────────────────────────────────────────────────
interface Review { id: number; author: string | null; city: string | null; rating: 1|2|3|4|5; text: string | null; recommend: boolean | null;
  verified: boolean; product: { slug: string | null; name: string } | null; created_at: ISODateTime;
  status?: 'pending' | 'approved' | 'rejected' }  // status only on POST /reviews
interface ReviewSummary { average: number; count: number; distribution: Record<'1'|'2'|'3'|'4'|'5', number>; recommend_pct: number | null;
  avg_delivery_hours: number | null; dimensions: { quality: number | null; packaging: number | null; delivery: number | null; service: number | null } }
```

## 10. Endpoints

Auth column: **public** (no auth), **optional** (guest or customer; a sent bearer must be valid), **customer** (bearer required), **owner/key** (the order's customer bearer, or `X-Order-Access`), **signed** (the signed URL itself). Every path is under `/api/v1/ecommerce/{handle}`. Every endpoint can also answer `404 store_not_found`, `429 rate_limited`, `503 store_maintenance`.

Sample data: store «سوار» (`handle = sewar`); board 24K 7,579 · 21K 6,631 · 18K 5,684 EGP/g.

### 10.1 Store & content

#### `GET /store` — public
Store config for every page. Cache ~5 minutes client-side. Beside `store`, the response has top-level `stores[] = {id, name, city, pickup_points[{code, name, address, hours}]}` — the stores taking part in the storefront, by id (`store.name` is the organization's name when there are several). `city` is a string or null; `pickup_points` lists the store's active pickup methods (`[]` when none): `code` = the method code (the `method_code` to send), `name` = the showroom name (else the method name), `address` / `hours` string or null. Each `stores[]` entry also has `pickup_notices[{code, name, message, from, until}]`: a paused (or soon paused) pickup branch's message for the customer (`from` / `until` `YYYY-MM-DD` or null). `store.returns = {enabled, window_days, refunds_making, shipping_paid_by: "customer" | "store", excludes_engraved, excludes_bullion, note}` is the returns policy to show on the product page and the returns page.

```json
{
  "store": {
    "handle": "sewar", "name": "سوار", "tagline": "مجوهرات سوار للذهب", "description": null,
    "currency": "EGP", "locale": "ar", "direction": "rtl",
    "logo": { "light": "https://api.example.com/storage/ecommerce/12/logo-light.png", "dark": "https://api.example.com/storage/ecommerce/12/logo-dark.png" },
    "favicon": null, "banner": null, "cover": null,
    "theme": { "mode": "light", "palette": { "primary": "#1F1A16", "accent": "#DBA70F", "background": "#F7F5F0", "success": "#2E7D4F" }, "font": "Cairo" },
    "announcement": "شحن مؤمّن لكل محافظات مصر · استبدال خلال ١٤ يوم",
    "address": "شارع عبدالرحمن، حلوان — القاهرة", "working_hours": "يومياً من ١١ ص إلى ١٠ م",
    "trust_items": [{ "icon": "hallmark", "title": "مدموغ رسمياً", "subtitle": "مصلحة الدمغة والموازين" }],
    "contacts": { "phone": "+201033283368", "email": "hello@sewar.example", "website": null, "whatsapp": "+201033283368" },
    "social": { "facebook": "https://facebook.com/sewar", "instagram": null, "tiktok": null, "youtube": null, "x": null },
    "showrooms": [{ "name": "معرض حلوان", "address": "شارع عبدالرحمن على شارع المحطة، حلوان", "hours": "يومياً من ١١ ص إلى ١٠ م", "phone": "+201033283368", "geo": { "lat": 29.8494, "lng": 31.3342 } }],
    "footer_columns": [{ "title": "خدمة العملاء", "links": [{ "label": "الشحن والتوصيل", "type": "page", "target": "shipping" }, { "label": "تتبع الطلب", "type": "route", "target": "track" }] }],
    "payment_labels": ["انستا باي", "تحويل بنكي", "الدفع عند الاستلام", "الدفع في المعرض"],
    "price_lock_minutes": 15, "default_sort": "newest", "per_page": 9, "checkout_note": null,
    "features": { "wishlist": true, "coupons": true, "reviews": true, "budget_calculator": false, "guest_checkout": true },
    "seo": { "title": "سوار", "description": "مجوهرات سوار للذهب", "og_image": null },
    "policies": [{ "slug": "shipping", "title": "الشحن والتوصيل" }]
  },
  "server_time": "2026-12-12T08:23:41+00:00"
}
```

- `footer_columns[].links[].type`: `page` (target = page slug → `/pages/{slug}`), `category` (slug), `product` (slug), `route` (same keys as `GET /menus`), `url` (absolute `https://…` or a site path `/…`).
- `footer_columns` is the only footer (2026-12-24): edited on «الفوتر والثقة والفروع»; the old «الفوتر» menu was retired and copied into the columns. Links to draft pages, hidden categories and unpublished products are left out, and so is a column left with no links. `GET /menus` → `footer` serves the same columns as group headings.
- `trust_badges` (2026-12-24): the badges the store switched on, shown under «أضف للسلة» and in the footer, in this order: `hallmark` «دهب مدموغ من مصلحة الدمغة», `returns` «استرجاع خلال ١٤ يوم» (the store's return window), `insured_shipping` «شحن مؤمّن لحد باب البيت», `tax_invoice` «فاتورة ضريبية مع كل قطعة», `cod` «الدفع عند الاستلام». `icon` uses the `trust_items` icon keys.
- `showrooms` leaves out the branches the store hid.
- Empty `trust_items` / `showrooms` / `footer_columns` = not filled in by the store: fall back to categories, `policies` and `contacts`.
- `features` drive the UI: hide wishlist / coupon box / reviews when false; with `guest_checkout: false`, require login before checkout.
- `theme.palette` may lack `secondary` / `text` (stores never saved in the panel) — default them (§12).

#### `GET /gold-prices` — public
Ticker, hero chips, karat cards. Board **sell** price per gram; cached 30 s server-side — poll every 60 s.

```json
{
  "gold_prices": {
    "karats": [
      { "karat": 24, "price_per_gram": 7579, "label": "عيار ٢٤" },
      { "karat": 21, "price_per_gram": 6631, "label": "عيار ٢١" },
      { "karat": 18, "price_per_gram": 5684, "label": "عيار ١٨" }
    ],
    "updated_at": "2026-12-12T08:23:00+00:00", "is_stale": false
  },
  "server_time": "2026-12-12T08:23:41+00:00"
}
```

`is_stale` = the price is older than 30 min. No price ever: every `price_per_gram` is `null`, `is_stale: true`; catalog `price`s are `null` and cart writes answer `422 market_price_unavailable`.

#### `GET /home` — public
Visible home sections, in order, within their schedule window.

```json
{
  "sections": [
    { "type": "hero", "id": 1, "title": null, "config": { "image": "https://api.example.com/storage/h/hero.jpg", "headline": "أناقة الذهب بين يديك", "subtitle": "قطع مدموغة بسعر الذهب اللحظي", "show_karat_prices": true,
      "ctas": [{ "label": "تسوّق الآن", "link": { "type": "listing", "query": {} } }, { "label": "زيارة المعرض", "link": { "type": "page", "target": "showroom" } }] } },
    { "type": "categories", "id": 2, "title": "تسوّق حسب التصنيف", "config": { "categories": [{ "slug": "khawatem", "name": "خواتم", "image": null, "product_count": 124 }] } },
    { "type": "karats", "id": 3, "title": "تسوّق بالعيار", "config": { "karats": [{ "karat": 21, "price_per_gram": 6631, "product_count": 194, "tagline": "الأكثر طلباً في مصر", "highlight": null }] } },
    { "type": "best_sellers", "id": 4, "title": "الأكثر مبيعاً", "config": { "subtitle": "أكثر القطع طلباً خلال ٣٠ يوم", "category_chips": [{ "slug": "khawatem", "name": "خواتم" }], "products": ["<ProductCard>"] } },
    { "type": "new_arrivals", "id": 5, "title": "وصل حديثاً", "config": { "products": ["<ProductCard>"] } },
    { "type": "formula", "id": 6, "title": null, "config": { "sample": { "karat": 18, "grams": 3.2, "price_per_gram": 5684, "making_per_gram": 650 } } },
    { "type": "promo", "id": 7, "title": null, "config": { "badge": "لفترة محدودة", "title": "خصم ٥٠٪ على المصنعية", "body": "على كل الخواتم عيار ٢١", "image": null,
      "cta": { "label": "تسوّق العرض", "link": { "type": "listing", "query": { "category": ["khawatem"], "karat": [21], "has_making_discount": 1 } } } } },
    { "type": "showroom", "id": 8, "title": null, "config": { "showroom_index": 0 } },
    { "type": "reviews", "id": 9, "title": "آراء عملائنا", "config": { "summary": "<ReviewSummary>", "reviews": ["<Review>"] } },
    { "type": "banner", "id": 10, "title": null, "config": { "image": "https://api.example.com/storage/h/b.jpg", "link": { "type": "category", "target": "ghawayesh" } } }
  ],
  "server_time": "..."
}
```

- `type` ∈ `announcement`, `hero`, `gold_strip`, `trust`, `categories`, `karats`, `best_sellers`, `new_arrivals`, `featured_products`, `formula`, `promo`, `showroom`, `reviews`, `banner` (may grow — **skip unknown types**). The store orders them freely (an `announcement` bar is normally first).
- `hero.config.background`: `image` (default; use `config.image`) or `video` — then `config.video = { url, mime ("video/mp4"|"video/webm"), size, duration (seconds|null), poster (first-frame image URL|null) }`. Play it `muted loop autoplay playsinline`; on phones show `poster` (fall back to `config.image`) instead of downloading the video.
- `announcement.config`: `text` (one short line), optional `link` (same link shape).
- `gold_strip.config`: `prices[{ karat, price_per_gram }]` (24/21/18, board sell price, may be empty when there is no price) and `priced_at` (ISO or null). Refresh it with `GET /gold-prices`.
- `trust.config.items[{ icon, title, subtitle }]` — the same list as `store.trust_items` (when the store left that empty: its `trust_badges` as `{ icon, title }`), placed where the store put the section.
- `featured_products.config` (2026-12-24, «منتجات مختارة»): `products` = up to 12 product cards the store picked, in its order (unpublished ones left out), optional `subtitle`. Config keys a store did not fill are absent; code defensively.
- `link.type`: `listing` (`query` = `GET /products` params), `category` (`target` slug), `product` (slug), `page` (slug), `url` (absolute).
- Product sections hold up to 8 cards. Best-seller chips filter with `GET /products?category[]=…&sort=best_selling`. `showroom_index` indexes `store.showrooms`.

#### `GET /categories` — public
Visible categories (tree, max depth 2) with live counts of purchasable products.

```json
{
  "categories": [
    { "slug": "khawatem", "name": "خواتم ودبل", "image": "https://api.example.com/storage/c/khawatem.jpg", "description": null, "product_count": 124,
      "seo": { "title": "خواتم ودبل", "description": null },
      "children": [{ "slug": "deblat", "name": "دبل", "image": null, "description": null, "product_count": 40, "seo": { "title": "دبل", "description": null }, "children": [] }] }
  ],
  "server_time": "..."
}
```

Use `seo.title` / `seo.description` for the category page head.

#### `GET /pages` — public
```json
{ "pages": [{ "slug": "story", "title": "قصتنا" }, { "slug": "shipping", "title": "الشحن والتوصيل" }], "server_time": "..." }
```
Conventional slugs (a store may not have all — link only to existing ones): `story`, `showroom`, `hallmark`, `shipping`, `returns`, `faq`, `terms`, `privacy`, `contact`, `size-guide`.

#### `GET /pages/{slug}` — public
```json
{ "page": { "slug": "shipping", "title": "الشحن والتوصيل", "body_html": "<p>بنشحن لكل المحافظات خلال ٢–٤ أيام.</p>", "updated_at": "2026-12-01T10:00:00+00:00" }, "server_time": "..." }
```
`body_html` is sanitised server-side (p, h2–h4, ul/ol/li, strong, em, br, a, img, table…) — render it as HTML. Errors: `404 page_not_found`.

#### `GET /menus` — public
The store's navigation, edited in the dashboard («القوائم»). Cache like `GET /store`.

```json
{
  "menus": {
    "main": [
      { "label": "الرئيسية", "link": { "type": "route", "target": "home" }, "children": [] },
      { "label": "التصنيفات", "link": { "type": "route", "target": "categories" }, "children": [
        { "label": "خواتم ودبل", "link": { "type": "category", "target": "khawatem" }, "children": [] } ] },
      { "label": "تسوّق بالعيار", "link": { "type": "route", "target": "karats" }, "children": [] }
    ],
    "header": [{ "label": "تتبع الطلب", "link": { "type": "route", "target": "track" }, "children": [] }],
    "footer": [{ "label": "خدمة العملاء", "link": null, "children": [
      { "label": "الشحن والتوصيل", "link": { "type": "page", "target": "shipping" }, "children": [] } ] }]
  },
  "server_time": "..."
}
```

- `main` = the header navigation (also the mobile drawer: top items open their `children`), `header` = the small links beside the search, `footer` = groups of links (since 2026-12-24 built from `store.footer_columns`: one group per column). A menu with nothing to show is `null` — fall back to categories / `store.footer_columns`.
- Two levels at most. `link: null` = a group heading (footer); a group with no links left is not sent.
- `link.type`: `page` (slug → `/pages/{slug}`), `category` (slug), `product` (slug), `url` (absolute `https://…` or a path on your site starting with `/`), `route` (`home`, `categories`, `products`, `karats`, `new`, `offers`, `track`, `contact`, `account`, `wishlist` — your own routes).
- Links to draft pages, hidden categories and unpublished products are left out.

### 10.2 Catalog

#### `GET /products` — public (optional bearer fills `is_wishlisted`)
Listing for the shop page, category pages (`category[]`), offers (a promo's `link.query`) and search.

| Param | Type | Rule |
|---|---|---|
| `q` | string | 1–100; matches name, SKU, category name |
| `category[]` | slug[] | ≤ 50; includes sub-categories |
| `karat[]` | int[] | each 18, 21 or 24 |
| `weight_min`, `weight_max` | number | gross grams, ≥ 0, max ≥ min |
| `price_min`, `price_max` | number | EGP at live prices, ≥ 0, max ≥ min |
| `instant_delivery` | 0/1 | `1` = pieces available now |
| `has_making_discount` | 0/1 | effective making discount > 0 |
| `has_stones` | 0/1 | has stones |
| `sort` | enum | `newest`, `price_asc`, `price_desc`, `weight_asc`, `weight_desc`, `best_selling`; default `store.default_sort` (with one `category[]` and no `sort`, the category's own order) |
| `page`, `per_page` | int | default `store.per_page` (9), max 48 |

Only purchasable products are listed (`available`, `made_to_order`, `backorder`); sold and reserved pieces are not.

```json
{
  "products": [
    { "id": 3812, "slug": "khatem-solitaire-18", "sku": "SWS-6B5F353AAC", "name": "خاتم سوليتير ألماظ", "type": "piece",
      "image": { "url": "https://api.example.com/storage/ecommerce/12/products/3812-1.webp", "alt": "خاتم سوليتير ألماظ" },
      "karat": 18, "gross_grams": 3.25, "net_grams": 3.2, "has_stones": true, "price": 24882.3, "making_discount_pct": 0,
      "badges": ["best_seller", "new"], "availability": "available", "rating": { "average": 0, "count": 0 }, "is_wishlisted": false, "offer": null },
    { "id": 4101, "slug": "sewar-madfar-21", "sku": "SWS-91AC22F0B1", "name": "سوار مضفّر", "type": "piece", "image": null,
      "karat": 21, "gross_grams": 12.4, "net_grams": 12.4, "has_stones": false, "price": 86229.6, "making_discount_pct": 15,
      "badges": ["making_discount"], "availability": "available", "rating": { "average": 0, "count": 0 }, "is_wishlisted": false,
      "offer": { "label": "لفترة محدودة", "making_discount_pct": 15, "ends_at": "2026-12-20T00:00:00+00:00" } }
  ],
  "meta": { "current_page": 1, "per_page": 9, "last_page": 28, "total": 248 },
  "facets": {
    "categories": [{ "slug": "khawatem", "name": "خواتم", "count": 64 }],
    "karats": [{ "karat": 24, "count": 28 }, { "karat": 21, "count": 194 }, { "karat": 18, "count": 147 }],
    "weight": { "min": 3, "max": 25 }, "price": { "min": 15000, "max": 200000 },
    "flags": { "instant_delivery": 231, "has_making_discount": 57, "has_stones": 40 }
  },
  "prices_at": "2026-12-12T08:23:00+00:00",
  "server_time": "..."
}
```

- `price` = total at the **live** board price with the making discount applied; `null` when there is no gold price.
- Facets are disjunctive: each facet's counts apply every active filter except its own (ticking «خواتم» still shows other categories' counts).
- `badges`: `best_seller`, `new` (published ≤ 14 days), `making_discount` (show «خصم X٪ مصنعية» from `making_discount_pct`). `offer` = the automatic offer behind the discount (may end at `ends_at`).
- Errors: validation `422` (e.g. `sort` unknown, `karat.0` not 18/21/24).

#### `GET /products/{slug}` — public (optional bearer)

```json
{
  "product": {
    "id": 3812, "slug": "khatem-solitaire-18", "sku": "SWS-6B5F353AAC", "name": "خاتم سوليتير ألماظ", "type": "piece",
    "description": "خاتم عيار ١٨ بفص ألماظ ٠٫٢٥ قيراط، شغل إيطالي، مدموغ.",
    "category": { "slug": "khawatem", "name": "خواتم", "breadcrumb": [{ "slug": "khawatem", "name": "خواتم" }] },
    "gallery": [{ "url": "https://api.example.com/storage/ecommerce/12/products/3812-1.webp", "alt": "خاتم سوليتير ألماظ", "is_primary": true }],
    "karat": 18, "gross_grams": 3.25, "stone_grams": 0.05, "net_grams": 3.2,
    "attributes": [{ "key": "ring_size", "label": "المقاس", "value": "16" }, { "key": "stone_carat", "label": "وزن الفص", "value": "0.25 قيراط" }],
    "size_options": null,
    "price_breakdown": {
      "gold": { "karat": 18, "net_grams": 3.2, "price_per_gram": 5684, "amount": 18188.8 },
      "making": { "per_gram": 650, "grams": 3.25, "amount": 2112.5, "discount_pct": 0, "discount_amount": 0 },
      "stones": { "amount": 4581, "label": "فص ألماظ", "details": "0.25 قيراط" },
      "total": 24882.3, "priced_at": "2026-12-12T08:23:00+00:00"
    },
    "availability": "available", "max_qty": 1, "lead_time_days": null,
    "badges": ["best_seller"], "rating": { "average": 0, "count": 0 }, "is_wishlisted": false,
    "info_sections": [{ "key": "shipping", "title": "الشحن والاستبدال", "page_slug": "shipping" }],
    "similar": ["<ProductCard>"],
    "seo": { "title": "خاتم سوليتير ألماظ", "description": "خاتم عيار ١٨ بفص ألماظ…" },
    "offer": null
  },
  "server_time": "..."
}
```

- The product page has **no `price` / `making_discount_pct` fields**: show `price_breakdown.total` as the price and `price_breakdown.making.discount_pct` for the discount badge (`offer` explains a running offer).
- Formula card («السعر اتحسب إزاي؟»): gold = net × price_per_gram; making = gross × per_gram; discount = making × pct; total = gold + making − discount + stones.
- A piece's ring size is a fixed attribute (`attributes[key=ring_size]`), not a selector. Only made-to-order products may have `size_options` (then `options.size` is required when adding to cart). Stepper max = `max_qty` (1 for pieces).
- `availability: "sold_out"` → 200 with `price_breakdown: null` (piece sold but the store shows the label); `"reserved"` → held by another order (shown with its price, cannot be added). Hidden/sold-and-hidden → `404 product_not_found`.
- The product page is never cached; availability is live.

#### `GET /search` — public (optional bearer)
Same params, response and facets as `GET /products`, but `q` is required (1–100). Adds `"query": "خاتم"` and `"matched_categories": [{"slug": "khawatem", "name": "خواتم"}]`. No results → `products: []`, `meta.total: 0`.

#### `GET /search/suggest?q=` — public
`q` 2–100 chars. Up to 6 products and 3 categories.

```json
{ "suggestions": { "products": [{ "slug": "khatem-solitaire-18", "name": "خاتم سوليتير ألماظ", "image": "https://api.example.com/storage/ecommerce/12/products/3812-1.webp", "karat": 18, "price": 24882.3 }],
                   "categories": [{ "slug": "khawatem", "name": "خواتم" }] }, "server_time": "..." }
```

### 10.3 Cart

Every cart endpoint answers the **full Cart object** (`{"cart": Cart, "server_time"}`). Auth: optional (guest with `X-Cart-Token`, or customer bearer), except `/cart/merge` (customer).

Cart example (guest, two pieces, 15 % making discount on the bracelet):

```json
{
  "cart": {
    "token": null, "item_count": 2,
    "lock": { "prices": { "18": 5684, "21": 6631, "24": 7579 }, "locked_at": "2026-12-12T08:23:00+00:00", "expires_at": "2026-12-12T08:38:00+00:00", "remaining_seconds": 740, "status": "active" },
    "repriced": null,
    "lines": [
      { "id": 501, "qty": 1, "options": null,
        "product": { "slug": "sewar-madfar-21", "name": "سوار مضفّر", "sku": null, "type": "piece", "image": "https://api.example.com/storage/ecommerce/12/products/4101-1.webp" },
        "karat": 21, "gross_grams": 12.4, "net_grams": 12.4, "price_per_gram": 6631, "gold_amount": 82224.4, "making_per_gram": 380, "making_amount": 4712,
        "making_discount_pct": 15, "making_discount_amount": 706.8, "stones_amount": 0, "line_total": 86229.6, "availability": "available", "purchasable": true },
      { "id": 502, "qty": 1, "options": null,
        "product": { "slug": "khatem-solitaire-18", "name": "خاتم سوليتير ألماظ", "sku": null, "type": "piece", "image": "https://api.example.com/storage/ecommerce/12/products/3812-1.webp" },
        "karat": 18, "gross_grams": 3.25, "net_grams": 3.2, "price_per_gram": 5684, "gold_amount": 18188.8, "making_per_gram": 650, "making_amount": 2112.5,
        "making_discount_pct": 0, "making_discount_amount": 0, "stones_amount": 4581, "line_total": 24882.3, "availability": "available", "purchasable": true }
    ],
    "coupon": null,
    "totals": { "item_count": 2, "gross_grams": 15.65, "net_grams": 15.6, "gold_subtotal": 100413.2, "making_subtotal": 6824.5, "stones_subtotal": 4581,
                "discount_total": 706.8, "offer_discount": 706.8, "coupon_discount": 0, "shipping_fee": null, "total": 111111.9 },
    "issues": [], "can_checkout": true
  },
  "server_time": "2026-12-12T08:25:40+00:00"
}
```

- `token`: the guest cart token, **only** in the response that created the cart (also in the `X-Cart-Token` response header). `null` afterwards and for customer carts.
- `lock`: `null` on an empty cart. `expires_at − locked_at` = `price_lock_minutes`. `status: "renewed"` means this request re-locked (then `repriced` holds `previous_total`, `new_total` and changed `lines`).
- `totals.shipping_fee` is always `null` in the cart («يتحدد في الخطوة الجاية»); `totals.total` excludes shipping. Get the fee from `/checkout/quote`.
- `issues[]`: a line that cannot be bought (`item_unavailable`, `item_held`, `sold_out`, `unavailable`) has `purchasable: false`, is excluded from `totals`, and `can_checkout` is `false` until the shopper removes it. Lines are never removed silently. `{"line_id": null, "code": "coupon_removed"}` is informational (the coupon stopped applying and was dropped).
- `making_discount_pct` per line = product/offer % + coupon %, capped at 100.
- `totals.offer_discount` + `totals.coupon_discount` = `totals.discount_total` (additive): the products' own % / automatic offers, and what the cart coupon added on top. Show «لقد وفرت» from `offer_discount` and the coupon row («كود X −…») from `coupon_discount` / `coupon.discount_amount`.
- Empty cart: `lines: []`, `lock: null`, all totals `0`, `can_checkout: false`.

#### `GET /cart` — optional
No token and no customer → an empty cart (nothing created). An expired lock is renewed by this read (`lock.status: "renewed"`, `repriced`). Errors: `404 cart_not_found` (drop the token).

#### `POST /cart/items` — optional
Body: `{"product_slug": "khatem-solitaire-18", "qty": 1, "options": {"size": "16"}}` — `product_slug` required (≤ 160); `qty` 1–99, default 1; `options.size` ≤ 20, only for made-to-order with `size_options`.

- `201` when this call created the cart (guest: read `cart.token`), else `200`.
- The first item of an empty cart starts the lock; later adds reuse it and **do not extend** it.
- Adding a piece already in the cart: no change (200). A made-to-order product already in the cart with the same `options`: that line's qty increases (capped at `max_qty`); another size → a separate line. `max_qty` counts all the product's lines (no room for a new size → `422 qty_not_allowed`). PATCHing a line to a size already in the cart merges it into that line.
- Does not reserve the piece.
- Errors: `404 product_not_found`, `409 item_unavailable`, `409 item_held`, `422 qty_not_allowed` (`max_qty`), `option_required` / `option_invalid` (`allowed[]`), `market_price_unavailable`, validation.

#### `PATCH /cart/items/{line}` — optional
Body: `{"qty": 2}` and/or `{"options": {"size": "18"}}` (`qty` 1–99). Errors: `404 cart_item_not_found`, `422 qty_not_allowed`, `option_invalid`.

#### `DELETE /cart/items/{line}` — optional
Returns the cart (`200`, not 204). Removing the last line clears the lock. Errors: `404 cart_item_not_found`.

#### `POST /cart/lock` — optional
No body. Re-locks the whole cart at **current** board prices for a fresh `price_lock_minutes`, expired or not. Returns the cart with `lock.status: "renewed"` and `repriced`. Errors: `422 cart_empty`, `market_price_unavailable`.

#### `POST /cart/coupon` — optional
Body: `{"code": "GOLD15"}` (trimmed, case-insensitive, ≤ 40). One coupon per cart; a new code replaces the old. Coupons discount **making only** — the coupon shows as a making percentage even when the store set a fixed amount.

```json
{ "cart": { "...": "...", "coupon": { "code": "GOLD15", "making_discount_pct": 15, "free_shipping": false, "description": "خصم 15٪ على المصنعية", "discount_amount": 706.8 }, "...": "..." }, "server_time": "..." }
```

- `coupon.discount_amount` (EGP, additive): the coupon's making discount on the purchasable lines, = `totals.coupon_discount` («الكود اتفعّل — خصم X ج.م على المصنعية»). It is the amount on top of the products' own discounts (capped at 100% of making).
- `coupon.free_shipping: true`: a free-shipping code. It has no making discount (`making_discount_pct: 0`, `discount_amount: 0`); it sets the shipping fee to 0 in the quote and the order («شحن مجاني بالكود»).

Errors: `422 coupon_invalid`, `coupon_min_subtotal` (`min_subtotal`), `coupon_min_weight` (`min_weight_grams`), `coupon_usage_limit`, `coupon_not_applicable`, `cart_empty`, `429`. The coupon is re-checked on every cart read and at placement (dropped → `issues[]` `coupon_removed`).

#### `DELETE /cart/coupon` — optional
Returns the cart.

#### `POST /cart/merge` — customer + `X-Cart-Token` (required)
No body. Moves the guest cart into the customer's cart (duplicates collapse; made-to-order qty capped). The guest token stops working. Lock: the guest cart's if active, else the customer cart's if active, else renewed. Coupon: the guest's wins, re-validated. Login and register already merge when `X-Cart-Token` is sent; use this for a guest token found after login (another tab). Errors: `404 cart_not_found` (bad or already merged token → drop it, `GET /cart`).

### 10.4 Checkout

#### `GET /shipping/locations` — public
All 27 governorates; cities only for Cairo, Giza, Alexandria (elsewhere `city_code` is optional and the address `details` carries the rest). Cache 24 h.

```json
{ "governorates": [
    { "code": "C", "name": "القاهرة", "served": true, "cities": [{ "code": "C-NASR", "name": "مدينة نصر" }, { "code": "C-HELIO", "name": "مصر الجديدة" }] },
    { "code": "GZ", "name": "الجيزة", "served": true, "cities": [{ "code": "GZ-DOKKI", "name": "الدقي" }] },
    { "code": "ASN", "name": "أسوان", "served": false, "cities": [] }
  ], "server_time": "..." }
```

Codes are ISO 3166-2:EG suffixes (`C`, `GZ`, `ALX`, …); city codes `{gov}-{SLUG}`. `served: false` = no door method delivers there (pickup still possible).

#### `GET /shipping/methods` — optional (+ `X-Cart-Token`)
Params `governorate_code` (optional) and `city_code` (optional, a city of that governorate from `/shipping/locations`: a shipping zone can price a city apart from its governorate — send it whenever the shopper picked «المنطقة»). The fee uses the current cart's goods total for free shipping.

```json
{ "shipping_methods": [
    { "code": "door_insured", "type": "door", "name": "شحن مؤمّن للباب", "eta_text": "٢–٣ أيام عمل", "insured": true, "insurance_text": "على القيمة كاملة", "fee": 0, "available": true, "pickup_location": null },
    { "code": "showroom_pickup", "type": "pickup", "name": "استلام من المعرض", "eta_text": "جاهز خلال ساعتين", "insured": false, "insurance_text": null, "fee": 0, "available": true,
      "pickup_location": { "name": "معرض حلوان", "address": "شارع عبدالرحمن، حلوان — القاهرة", "hours": "يومياً من ١١ ص إلى ١٠ م" } }
  ], "server_time": "..." }
```

Each method also carries `store {id, name}`, and the response has top-level `stores[] = {store, shipping_methods}` (one entry per store of the storefront): for a multi-store cart show one method picker per cart part. Door `fee` = the governorate's rate (else the base fee); `0` once the cart reaches the method's free-shipping threshold. A governorate not served → `available: false` + `unavailable_reason`. Without `governorate_code` the door fee is the base fee.

#### `GET /payment-methods` — public

```json
{ "payment_methods": [
    { "code": "cod", "name": "الدفع عند الاستلام", "available": true, "allowed_shipping_types": ["door"], "description": "ادفع كاش للمندوب وقت الاستلام", "max_order_total": 50000, "governorates": ["C", "GZ"] },
    { "code": "transfer", "name": "تحويل (انستا باي / محفظة / بنك)", "available": true, "allowed_shipping_types": ["door", "pickup"], "payment_window_hours": 48, "proof_required": false,
      "channels": [
        { "code": "instaPay", "name": "انستا باي", "account": { "handle": "sewar@instapay" } },
        { "code": "vodafoneCash", "name": "فودافون كاش", "account": { "wallet_number": "01033283368" } },
        { "code": "bank", "name": "تحويل بنكي", "account": { "bank_name": "البنك الأهلي المصري", "account_name": "سوار للمجوهرات", "iban": "EG380019000500000000263180002" } } ] },
    { "code": "pickup", "name": "الدفع في المعرض", "available": true, "allowed_shipping_types": ["pickup"], "description": "ادفع وقت استلام القطعة من المعرض" },
    { "code": "gateway", "name": "فلاش (محفظة / كارت)", "available": true, "provider": "flash", "allowed_shipping_types": ["door", "pickup"],
      "brands": ["flash", "meeza", "visa", "mastercard"], "min_amount": 5, "payment_window_minutes": 30,
      "description": "ادفع بمحفظة فلاش أو أي كارت ميزة / فيزا / ماستركارد" }
  ], "server_time": "..." }
```

Methods the store disabled are omitted, except `gateway` (always listed). Only enabled transfer channels are listed.

Payment price adjustments (additive, B1): every method has `fee` (EGP; COD «مصاريف التحصيل», else `0`) and `discount` (`{"amount": 200, "label": "خصم 200 ج.م من المصنعية"}` on `gateway` — «خصم الدفع بالبطاقة», taken off the making — else `null`). Both are `0` / `null` unless the store set them. Show the COD badge «+50 ج.م» from `fee` and the card line from `discount.label`; the real figures come from the quote with `payment.method` (the discount never exceeds the making left after other discounts).

`gateway` is **Flash** ([FLASH-STOREFRONT.md](FLASH-STOREFRONT.md) §2): `available: false` (with `unavailable_reason`) when the store has Flash switched off or the platform is not configured — render it disabled, or hide it. `provider` is `"flash"` (pick the logo by it), or `"paymob"` / `"fawry"` / `"kashier"` when the store selected a gateway that is not integrated yet — then always `available: false` with `unavailable_reason` «الدفع بـ… هيتاح قريب», `name` «الدفع أونلاين — …», no `min_amount` / `description`: show it disabled, or hide it; `brands` are the logos under the option, in this order; `min_amount` (EGP): hide or disable the option when `quote.amount_due` (after store credit) is below it; `payment_window_minutes`: how long the shopper has to pay after placing («عندك ٣٠ دقيقة تدفع»). Valid with `door` and `pickup`.

COD limits (additive): `max_order_total` (EGP, `null` = no limit) and `governorates` (codes; `[]` = every governorate). Placing a COD order above the limit or to a governorate outside the list answers `422 payment_method_unavailable` with `error.reason` `cod_max_order_total` / `cod_governorate` — hide COD (or explain) in those cases. Transfer `proof_required: true` means staff confirm the transfer only after the shopper uploads the proof (`POST /orders/{number}/payment-proof`): make the upload step mandatory in the UI.

**Valid combinations** (`allowed_shipping_types`):

| Shipping \ Payment | `cod` | `transfer` | `pickup` | `gateway` |
|---|---|---|---|---|
| `door` | yes | yes | no | yes (Flash) |
| `pickup` | no | yes | yes | yes (Flash) |

Anything else → `422 payment_method_unavailable`.

#### Multi-store carts: `shipping.parts[]`
When the cart has lines from more than one store (`cart.parts.length > 1`), quote and place send one shipping choice per store instead of `shipping.method_code`:

```json
{ "shipping": { "parts": [ {"store_id": 3, "method_code": "door_insured"}, {"store_id": 7, "method_code": "pickup_main"} ],
                "governorate_code": "C" } }
```

`store_id` distinct, `method_code` from that store's `GET /shipping/methods` list (`stores[]`). One door address serves every door part; each part may be picked up at a different branch; the door fee is per part. `shipping.method_code` alone is accepted only for a one-store cart (else `422` on `shipping.parts`). The quote adds `parts[] {store, method_code, shipping_type, subtotals, shipping_fee, total, credit_applied}`; its top-level figures are the whole order (send `quote.total` as `expected_total`). Store credit applies per store (each part uses its own store's credit).

#### `POST /checkout/quote` — optional (+ `X-Cart-Token`)
Prices the cart with a shipping choice; creates nothing. Call it whenever the method, governorate or credit toggle changes.

Body: `{"shipping": {"method_code": "door_insured", "governorate_code": "C", "city_code": "C-NASR"}, "payment": {"method": "cod"}, "use_credit": false}` — `method_code` required (≤ 30); `governorate_code` required for door methods (else `422 shipping_not_available`); `city_code` optional (≤ 16; zones may price a city apart from its governorate, as `GET /shipping/methods`); `payment.method` optional (`cod` | `transfer` | `pickup` | `gateway`: adds that method's `payment_fee` / `payment_discount`; omitted → both 0); `use_credit` optional (signed-in customers only).

```json
{ "quote": { "gold_subtotal": 100413.2, "making_subtotal": 6824.5, "stones_subtotal": 4581, "discount_total": 706.8, "offer_discount": 706.8, "coupon_discount": 0,
             "shipping_fee": 0, "payment_fee": 0, "payment_discount": 0, "total": 111111.9,
             "lock": { "expires_at": "2026-12-12T08:38:00+00:00", "remaining_seconds": 610 },
             "credit_applied": 0, "amount_due": 111111.9, "credit": { "available": 0, "applied": 0 } },
  "server_time": "..." }
```

- **Send `quote.total` as `expected_total`** when placing the order. Re-quote with `payment.method` whenever the shopper changes the payment option: with a store COD fee or card discount the total depends on it, and a quote without the chosen method answers `409 price_changed` (`reasons: ["payment_changed"]`) at placement.
- `payment_fee` / `payment_discount` (B1): the chosen method's «مصاريف التحصيل» / «خصم الدفع بالبطاقة», inside `total` (`total = goods + shipping_fee + payment_fee − payment_discount`). A multi-store order is charged one fee / given one discount, split over `parts[]` (fee by goods, discount by making left; each part's `payment_fee` / `payment_discount` / `total` include its share).
- `offer_discount` + `coupon_discount` = `discount_total` (B2).
- Store credit: `credit.available` > 0 → offer «استخدم رصيدك (X ج.م)». With `use_credit: true`, `credit.applied` = min(available, goods total less `payment_discount`; never the shipping or payment fee) and `amount_due = total − credit_applied` (what COD collects / what to transfer). Send `credit.applied` as `expected_credit`.
- Errors: `422 cart_empty`, `422 cart_has_issues` (no line can be bought; `issues[]`), `404 cart_not_found`, `422 shipping_not_available`, `422 credit_unavailable`, validation.

#### `POST /orders` — optional (+ `X-Cart-Token` for guests) — `Idempotency-Key` **required**
Places the order from the cart.

| Field | Type | Rule |
|---|---|---|
| `contact.name` | string | required, 3–150 |
| `contact.phone` | string | required, Egyptian mobile (§4) |
| `contact.email` | string | optional, email, ≤ 190 |
| `shipping.method_code` | string | required unless `shipping.parts` is sent (one-store carts only) |
| `shipping.parts[]` | array | `{store_id, method_code}` per store of the cart (see «Multi-store carts») |
| `shipping.address_id` | int | door, signed-in: a saved address. Cannot be sent with `shipping.address` |
| `shipping.address.recipient_name` | string | optional (defaults to contact name), ≤ 150 |
| `shipping.address.recipient_phone` | string | optional mobile (defaults to contact phone) |
| `shipping.address.governorate_code` | string | required with `address`; a served governorate |
| `shipping.address.city_code` | string | optional (must belong to the governorate) |
| `shipping.address.details` | string | required with `address`, 10–500 |
| `shipping.address.landmark` | string | optional, ≤ 190 (as a saved address) |
| `shipping.save_address` | bool | signed-in only: also save the inline address (label «عنوان جديد») |
| `payment.method` | enum | `cod` \| `transfer` \| `pickup` \| `gateway`; available and allowed with the shipping type. Its fee / discount (B1) is part of the total compared with `expected_total` |
| `payment.transfer_channel` | enum | required for `transfer`: `instaPay` \| `vodafoneCash` \| `bank` (enabled) |
| `note` | string | optional, ≤ 500 |
| `expected_total` | number | required, ≥ 0: the quote's `total` the shopper saw |
| `terms_accepted` | bool | required, must be `true` |
| `use_credit` | bool | optional: apply the customer's store credit |
| `expected_credit` | number | optional: the quote's `credit.applied`; when sent and different → `409 credit_changed` |

A door method needs `address_id` or `address` (missing → validation `422` on `shipping.address`). Pickup ignores the address.

Example body (guest, COD, door):

```json
{
  "contact": { "name": "منى أحمد", "phone": "01022447789", "email": "mona@example.com" },
  "shipping": { "method_code": "door_insured",
                "address": { "governorate_code": "C", "city_code": "C-NASR", "details": "١٢ شارع مكرم عبيد، الدور ٤", "landmark": "جنب سيتي ستارز" } },
  "payment": { "method": "cod" },
  "note": "ياريت الاتصال قبل التوصيل",
  "expected_total": 111111.9,
  "terms_accepted": true
}
```

Server order of checks: cart (`cart_empty`, `cart_already_ordered`) → lock (`409 price_lock_expired` + `cart`, cart re-locked) → lines (`422 cart_has_issues`, a line held by another order included) → shipping / payment / credit → total vs `expected_total` (`409 price_changed` + `cart`, `quote` (Quote shape, credit keys included), `reasons`) → atomically hold every piece (`409 item_unavailable` / `item_held`; the cart is kept) → create the order, convert the cart.

Response **`201`** — the full Order object plus the guest access key:

```json
{
  "order": {
    "number": "WEB-1042", "status": "awaiting_confirmation", "status_label": "مستني التأكيد",
    "payment_status": "unpaid", "payment_status_label": "لسه مدفعش", "placed_at": "2026-12-12T08:31:12+00:00",
    "contact": { "name": "منى أحمد", "phone": "01022447789", "email": "mona@example.com" },
    "shipping": { "type": "door", "method_code": "door_insured", "method_name": "شحن مؤمّن للباب", "eta_text": "٢–٣ أيام عمل", "fee": 0, "insured": true,
      "address": { "recipient_name": "منى أحمد", "recipient_phone": "01022447789", "governorate_code": "C", "governorate": "القاهرة", "city_code": "C-NASR", "city": "مدينة نصر",
                   "details": "١٢ شارع مكرم عبيد، الدور ٤", "landmark": "جنب سيتي ستارز" },
      "pickup_location": null, "carrier": null, "waybill": null, "shipped_at": null, "delivered_at": null, "tracking_url": null, "tracking_events": [] },
    "pickup": null,
    "payment": { "method": "cod", "method_label": "الدفع عند الاستلام", "transfer_channel": null, "transfer_account": null, "proof_uploaded": false,
                 "due_at": null, "card_last4": null, "action": null },
    "lines": [
      { "product_slug": "sewar-madfar-21", "name": "سوار مضفّر", "sku": null, "image": "https://api.example.com/storage/ecommerce/12/products/4101-1.webp", "type": "piece",
        "qty": 1, "options": null, "karat": 21, "gross_grams": 12.4, "net_grams": 12.4, "price_per_gram": 6631, "gold_amount": 82224.4, "making_amount": 4712,
        "making_discount_amount": 706.8, "stones_amount": 0, "line_total": 86229.6, "can_review": false },
      { "product_slug": "khatem-solitaire-18", "name": "خاتم سوليتير ألماظ", "sku": null, "image": "https://api.example.com/storage/ecommerce/12/products/3812-1.webp", "type": "piece",
        "qty": 1, "options": null, "karat": 18, "gross_grams": 3.25, "net_grams": 3.2, "price_per_gram": 5684, "gold_amount": 18188.8, "making_amount": 2112.5,
        "making_discount_amount": 0, "stones_amount": 4581, "line_total": 24882.3, "can_review": false }
    ],
    "totals": { "item_count": 2, "gross_grams": 15.65, "net_grams": 15.6, "gold_subtotal": 100413.2, "making_subtotal": 6824.5, "stones_subtotal": 4581,
                "discount_total": 706.8, "offer_discount": 706.8, "coupon_discount": 0, "shipping_fee": 0, "payment_fee": 0, "payment_discount": 0,
                "total": 111111.9, "credit_applied": 0, "amount_due": 111111.9 },
    "coupon_code": null, "prices_locked_at": "2026-12-12T08:23:00+00:00",
    "timeline": [
      { "key": "placed", "label": "اتسجّل الطلب", "at": "2026-12-12T08:31:12+00:00", "state": "done" },
      { "key": "confirmed", "label": "اتأكد الطلب", "at": null, "state": "current" },
      { "key": "preparing", "label": "بيتجهّز في المعرض", "at": null, "state": "upcoming" },
      { "key": "shipped", "label": "خرج للتوصيل", "at": null, "state": "upcoming" },
      { "key": "delivered", "label": "اتسلّم", "at": null, "state": "upcoming" }
    ],
    "can_cancel": true, "cancel_reason": null, "return": null, "can_request_return": false,
    "receipt_url": "https://api.example.com/api/v1/ecommerce/sewar/orders/WEB-1042/receipt?expires=1765614672&signature=…",
    "support_whatsapp": "+201033283368",
    "access_key": "q4L8v0c2mJ7tRz1Hk9NwB3sYd6Pf5XaE"
  },
  "access_key": "q4L8v0c2mJ7tRz1Hk9NwB3sYd6Pf5XaE",
  "server_time": "2026-12-12T08:31:12+00:00"
}
```

- `order.access_key`: guests only (`null` for customers), only in this response. **Store it now** with the order number (§8). The top-level `access_key` repeats it.
- Initial state: `cod` / `pickup` → `awaiting_confirmation` + `unpaid`; `transfer` → `pending_payment` + `unpaid` + `payment.due_at` (+48 h) + `payment.transfer_account` (where to pay); `gateway` (Flash) → `pending_payment` + `unpaid` + `payment.due_at` (+`payment_window_minutes`) + `payment.provider: "flash"`, `payment.can_pay: true` and `payment.action = {type: "redirect", url, expires_at}` (the Flash payment page; §11.4a). `payment.action` can be `null` on a 201 when Flash could not be reached at that moment: show «ادفع دلوقتي» → `POST /orders/{number}/pay`. One Flash payment covers the whole order (every store part) for `totals.amount_due`.
- A retry with the same key returns this same 201 with `Idempotent-Replayed: true` (for Flash: the server opens **one** Flash payment per key, so a retry never charges twice).
- Errors: everything in the check order above plus `401 unauthenticated` (guest while guest checkout is off), `404 address_not_found`, `422 payment_method_unavailable` (Flash reasons `gateway_disabled` / `gateway_min_amount` / `nothing_due`), `transfer_channel_required`, `terms_not_accepted`, `credit_unavailable`, `too_many_open_orders`, `market_price_unavailable`, `idempotency_key_required`, `409 idempotency_*`, `409 credit_changed`, `429`, validation.

### 10.5 Orders & tracking

#### `GET /orders/{number}` — owner/key
The full Order object (as above, without `access_key`). Used by the confirmation page, order detail and the account. `404 order_not_found` for anyone else (never 403).

- `pickup`: `{"code": "482913", "ready": true}` while a pickup order is `ready_for_pickup` (show it big: «كود الاستلام»), else `null`.
- `shipping.tracking_url` (carrier page) and `tracking_events[]` (route steps typed by staff, oldest first) appear once shipped.
- `payment.due_at`: transfer orders — pay and upload proof before it, or the order expires; Flash orders — pay before it (same moment as `payment.action.expires_at`).
- Flash orders: poll this every 4 s while waiting for the payment (§11.4a). While a Flash payment is open, a read also asks Flash itself (at most every 15 s per order), so a poll can turn `paid` even when Flash's callback is late; polling faster than every 3 s gains nothing.
- `lines[].can_review`: `true` for the owner once delivered/completed and not yet reviewed.
- `receipt_url`: signed, valid 24 h, new on each read.
- **Several stores** (`part_count > 1`): the top level is the whole order (`number`, aggregate `status`/`payment_status` — `refund_pending` whenever any part, even a cancelled one, awaits a refund — `totals`, all `lines` with `part_number`); `partial: true` while parts differ. Show `parts[]` per store (status, items, shipping/tracking, pickup code, `can_cancel`, `can_request_return`). Top-level `shipping` keeps only what every part agrees on (`fee` = total shipping); `pickup` and `return` are per part (top level `null`). One-part orders: `parts[0]` mirrors the top level.

#### `POST /orders/{number}/payment-proof` — owner/key (optional `Idempotency-Key`)
`multipart/form-data`: `file` (required; jpeg/png/webp/pdf, ≤ 5 MB), `reference` (optional transfer reference, ≤ 80), `paid_at` (optional date-time).

- Only for `payment.method = transfer`, order `pending_payment`, `payment_status` `unpaid`, `pending` (re-upload replaces the file) or `failed` (staff rejected the last proof), before `payment.due_at`.
- Sets `payment_status: "pending"` («بنراجع الدفع»), `payment.proof_uploaded: true`. The first proof extends `due_at` to at least 24 h from now. Staff then confirm (→ `awaiting_confirmation` / `confirmed`, `paid`) or reject (`failed`).
- One upload covers the whole order: the proof goes to every part still waiting for the transfer, and staff confirm it once for all parts.
- Returns `200 {"order": Order}`. Errors: `409 order_state_conflict`, `422 upload_invalid`, `404 order_not_found`, `429` (`ecommerce-upload`).

```js
const fd = new FormData();
fd.append('file', fileInput.files[0]);
fd.append('reference', 'IP-55821');
await fetch(`${base}/orders/${number}/payment-proof`, { method: 'POST', body: fd,
  headers: { Accept: 'application/json', 'X-Order-Access': accessKey, 'Idempotency-Key': crypto.randomUUID() } }); // no Content-Type: the browser sets the boundary
```

#### `POST /orders/{number}/pay` — owner/key — `Idempotency-Key` **required**
Flash orders only. No body. Opens a **new** Flash payment for the order (all its parts) and cancels the previous unpaid one. Use it when `payment.can_pay` is `true` and the shopper presses «ادفع دلوقتي» (`action` is `null`) or «جرّب تاني» (`payment_status: "failed"`, or the previous link stopped working).

- Allowed while `status = pending_payment`, `payment_status` is `unpaid` or `failed`, and `payment.due_at` has not passed. The new link expires at the same `due_at` (retrying never extends the time).
- **`200`** `{"order": Order, "server_time": "..."}` with a fresh `payment.action`.
- Errors: `409 order_state_conflict` (already paid, expired, cancelled, or not a gateway order; `status`, `payment_status` in the body) → refresh and show the real state; `502 gateway_unavailable` (`retryable: true`) → «فلاش مش متاح دلوقتي، جرّب كمان شوية», retry with the **same** key after a few seconds; `404 order_not_found`; `429` (`ecommerce-checkout`, 10/min).
- Each «جرّب تاني» press gets a **new** Idempotency-Key; network retries of the same press reuse it.

#### `POST /orders/{number}/payment-method` — owner/key — `Idempotency-Key` **required**
Switches an unpaid Flash order to another method — the «أو اختار الدفع عند الاستلام» path after a failed (or abandoned) Flash payment ([FLASH-STOREFRONT.md](FLASH-STOREFRONT.md) §5b). The pieces stay held; nothing is re-placed.

Body: `{"method": "cod", "transfer_channel": null, "expected_total": 111161.9}` — `method` required: `cod` | `transfer` | `pickup`; `transfer_channel` for `transfer` (`instaPay` | `vodafoneCash` | `bank`, enabled); `expected_total` optional — **required** when the store has a COD fee / card discount that moves the total (the cart is converted, so there is no quote: send the switch without it and confirm with `error.quote.total` from the `409 price_changed`).

- Allowed on the same orders as `/pay`: `payment.method = gateway`, `status = pending_payment`, `payment_status` `unpaid` or `failed`, before `payment.due_at` (i.e. while `payment.can_pay`).
- The server first asks Flash: a payment that already went through is applied and the switch refused (`409 order_state_conflict`, the order now `paid`); otherwise the open Flash payment is cancelled (if Flash cannot confirm that, `502 gateway_unavailable`, retry with the **same** key). Then the method's usual rules apply (shipping type, transfer channel, COD limits on the new total).
- **`200`** `{"order": Order}`: `cod` / `pickup` → `awaiting_confirmation` (staff call to confirm); `transfer` → `pending_payment` with a new `due_at` (the transfer window) and `transfer_account`. `payment.can_pay` becomes `false`; `due_at` / the hold time restart from now by the new method; `totals.payment_fee` / `payment_discount` / `total` are re-priced (the card discount is dropped, a COD fee added).
- Errors: `409 order_state_conflict` (`status`, `payment_status`), `409 price_changed` (`quote`, `reasons: ["payment_changed"]` — confirm with `expected_total = error.quote.total` and a **new** key), `422 payment_method_unavailable` (`reason` `cod_max_order_total` / `cod_governorate`, or the method / shipping combination), `422 transfer_channel_required`, `502 gateway_unavailable` (`retryable`), `404 order_not_found`, `429` (`ecommerce-checkout`), validation.

#### `POST /orders/{number}/cancel` — owner/key (optional `Idempotency-Key`)
Body: `{"reason": "غيّرت رأيي"}` (optional, ≤ 300). Allowed while `can_cancel` (`pending_payment` / `awaiting_confirmation`). Releases the pieces; a paid transfer becomes `refund_pending`. A Flash order's open payment is cancelled at Flash; if the shopper had already paid, the order becomes `refund_pending` and the store refunds to the same Flash wallet or card from the dashboard. Returns the order (`status: "cancelled"`, `cancel_reason`, timeline ending with `cancelled`). Errors: `409 order_state_conflict` (`status`, `payment_status`).
Multi-part orders: cancels every part that can still be cancelled (a shipped part keeps going; `partial: true`); optional `"parts": ["WEB-1042-2"]` cancels only those, all-or-nothing. `409 part_not_cancellable` (`error.parts[] {number, store_id, status}`) when none / not every named part can be cancelled (all already cancelled included); `422 part_invalid` for a number not in the order; `422 part_cancel_not_allowed` for `parts[]` on an **unpaid** Flash order (cancelled whole until paid — hide per-part cancel buttons). A one-part order already cancelled → `409 order_state_conflict` «الطلب ده اتلغى خلاص.».

#### `GET /orders/{number}/receipt` — signed
Printable HTML receipt (RTL, `text/html`). Open `order.receipt_url` in a new tab («تحميل الفاتورة»); never build the URL. Expired/bad signature → `403 {"message": "Invalid signature."}` → re-read the order for a fresh URL.

#### `POST /orders/track` — public (optional `X-Order-Access` / bearer)
Body: `{"number": "WEB-1042", "phone_last4": "7789"}` — `number` ≤ 32 (case-insensitive), `phone_last4` exactly 4 digits.

```json
{
  "tracking": {
    "number": "WEB-1042", "status": "shipped", "status_label": "خرج للتوصيل", "item_count": 2, "total": 111111.9,
    "timeline": ["<TimelineStep>"],
    "shipment": { "type": "door", "carrier": "Bosta", "waybill": "EG-77420193", "eta_text": "٢–٣ أيام عمل", "insurance_text": "على القيمة كاملة", "pickup_location": null,
                  "tracking_url": "https://bosta.co/tracking-shipments?shipment-number=EG-77420193", "tracking_events": [{ "text": "خرجت من المعرض", "at": "2026-12-13T09:10:00+00:00" }] },
    "pickup": null,
    "lines": [{ "name": "سوار مضفّر", "image": "https://api.example.com/storage/ecommerce/12/products/4101-1.webp", "karat": 21, "gross_grams": 12.4, "line_total": 86229.6 }],
    "support_whatsapp": "+201033283368",
    "totals": { "gold_subtotal": 100413.2, "making_subtotal": 6824.5, "discount_total": 706.8, "stones_subtotal": 4581, "shipping_fee": 0, "total": 111111.9 }
  },
  "server_time": "..."
}
```

No contact, address or payment details (the caller proved only 4 digits). `pickup` is filled only when the request also carries the owner's bearer or the order's `X-Order-Access`. Wrong number or digits → `404 order_not_found`; 5 misses/hour from one IP (any numbers) → `429` with `Retry-After` — never for a request with the owner's bearer or `X-Order-Access`.

#### `GET /me/orders` — customer
Params: `status` = `all` (default) | `active` (not delivered/finished) | `delivered` (delivered or completed); `page`; `per_page` (10, max 50). Newest first.

```json
{ "orders": [{ "number": "WEB-1042", "placed_at": "2026-12-12T08:31:12+00:00", "status": "preparing", "status_label": "بيتجهّز", "payment_status": "unpaid",
               "item_count": 2, "net_grams": 15.6, "total": 111111.9, "thumbnails": ["https://api.example.com/storage/ecommerce/12/products/4101-1.webp"],
               "can_track": true, "receipt_url": "https://api.example.com/api/v1/ecommerce/sewar/orders/WEB-1042/receipt?expires=…&signature=…" }],
  "meta": { "current_page": 1, "per_page": 10, "last_page": 1, "total": 7 }, "server_time": "..." }
```

Rows are orders (groups) with `partial`, `part_count` and `parts[]`. Detail: `GET /orders/{number}` with the bearer (a part number opens its order).

### 10.6 Returns

#### `POST /orders/{number}/return-request` — owner/key (optional `Idempotency-Key`)
Whole-**part** return (no partial returns of a part). An order with several parts needs `"part": "WEB-1042-1"` (`422 part_required` / `part_invalid`); each store handles its own part. Body: `{"reason_code": "wrong_size", "note": "المقاس صغير"}` — `reason_code` ∈ `wrong_size` («المقاس مش مظبوط»), `not_as_described` («مش زي الصور أو الوصف»), `damaged` («القطعة فيها عيب»), `changed_mind` («غيرت رأيي»), `other` («سبب تاني»); `note` optional ≤ 500.

- Allowed when `can_request_return` is `true` (returns on in the store, order `delivered`/`completed`, inside the window — default 14 days from delivery — no live return).
- `201 {"order": Order}` with `return` filled: `{"status": "requested", "status_label": "طلب استرجاع", "requested_at": "...", "refund_amount": null, "refund_method": null, "rejection_reason": null}` and `can_request_return: false`.
- Then staff receive and inspect the piece, and approve (refund by the original method or as store credit; making charges may be kept, so `refund_amount` can be below `total`) or reject (`rejection_reason`). Follow `return.status`: `requested` («طلب استرجاع») → `received` («القطعة وصلت») → `inspected` («مستني القرار») → `approved` («مستني رد الفلوس») → `refunded` («اترد الفلوس»), or `rejected` («الاسترجاع اترفض»).
- Errors: `404 order_not_found`, `422 return_not_allowed`, `return_window_closed` (`window_days`), `return_reason_invalid`, `409 return_exists`, `429`, validation.

### 10.7 Customer auth

Phone + password only (no OTP, no social login in v1). No forgot-password endpoint: «نسيت كلمة المرور؟» opens WhatsApp to `store.contacts.whatsapp`; staff set a temporary password.

#### `POST /auth/register` — public (+ optional `X-Cart-Token`)

| Field | Rule |
|---|---|
| `name` | required, 3–150 |
| `phone` | required, Egyptian mobile; one account per phone per store |
| `email` | optional, email ≤ 190, unique per store |
| `password` | required, 8–72, at least one letter and one digit |
| `terms_accepted` | must be `true` (else `422 terms_not_accepted`) |
| `remember` | optional bool → 90-day token |

`201`:

```json
{
  "auth": { "token": "17|xYc0mP…", "token_expires_at": "2027-01-11T08:40:00+00:00",
            "customer": { "id": 9021, "name": "منى أحمد", "phone": "01022447789", "phone_verified": false, "email": "mona@example.com", "birth_date": null,
                          "member_since": "2026-12-12", "stats": { "orders_count": 0, "total_spent": 0, "grams_bought": 0 } } },
  "cart": "<Cart — the merged guest cart, or null when no X-Cart-Token was sent>",
  "server_time": "..."
}
```

Earlier guest orders with the same phone are **not** attached to the new account. Errors: `422 phone_already_registered`, `terms_not_accepted`, validation (incl. `email` taken), `429`.

#### `POST /auth/login` — public (+ optional `X-Cart-Token`)
Body: `{"phone": "01022447789", "password": "secret123", "remember": true}`. `200`, same shape as register (`cart` = merged guest cart or `null`). Other devices stay signed in. Errors: `422 invalid_credentials`, `account_disabled`, `429`.

#### `POST /auth/logout` — customer
Revokes the token in use. `204`.

### 10.8 Account & addresses

#### `GET /me` — customer
`{"customer": Customer, "server_time"}`. `stats` count delivered/completed orders; `grams_bought` sums net grams.

#### `PATCH /me` — customer
Body (all optional): `name` (3–150), `email` (email or `null`, unique per store), `birth_date` (`YYYY-MM-DD`, before today, or `null`). Sending `phone` → validation error (the phone cannot change). Returns `{"customer": ...}`.

#### `PUT /me/password` — customer
Body: `{"current_password": "…", "password": "…"}` (new password: 8–72, letter + digit). Revokes every other token; the current one stays. `204`. Errors: `422 current_password_incorrect`, validation, `429`.

#### `DELETE /me` — customer
Body: `{"password": "…"}`. Refused with `409 order_state_conflict` while an order is still open (not completed/cancelled/expired). Otherwise anonymises the account, deletes addresses, wishlist and tokens; orders stay. `204` → clear all local credentials. Errors: `422 current_password_incorrect`, `429`.

#### Addresses — customer

Address: `{"id": 31, "label": "البيت", "recipient_name": "منى أحمد", "recipient_phone": "01022447789", "governorate_code": "C", "governorate": "القاهرة", "city_code": "C-NASR", "city": "مدينة نصر", "details": "١٢ شارع مكرم عبيد، الدور ٤", "landmark": "جنب سيتي ستارز", "is_default": true}`

| Endpoint | Body / notes | Answer |
|---|---|---|
| `GET /me/addresses` | default first; max 10 | `200 {"addresses": [...]}` |
| `POST /me/addresses` | `label` (req, ≤ 40), `recipient_name` (req, 2–150), `recipient_phone` (req, mobile), `governorate_code` (req, case-insensitive), `city_code` (opt, belongs to the governorate), `details` (req, 10–500), `landmark` (opt, ≤ 190), `is_default` (opt). The first address becomes default; an 11th → validation 422 | `201 {"address": ...}` |
| `PATCH /me/addresses/{address}` | any subset of the POST fields | `200 {"address": ...}` |
| `DELETE /me/addresses/{address}` | if it was default, the newest remaining becomes default; past orders keep their copy | `204` |
| `POST /me/addresses/{address}/default` | no body | `200 {"addresses": [...]}` |

Errors: `404 address_not_found` (also another customer's id), validation (`city_code`: «المدينة دي مش تبع المحافظة المختارة.»).

### 10.9 Wishlist — customer

Every call answers `403 feature_disabled` while `store.features.wishlist` is false. Guests keep a local list of slugs and push it after login.

#### `GET /me/wishlist`

```json
{
  "wishlist": [{ "product": "<ProductCard with is_wishlisted: true>", "price_at_save": 24300, "price_now": 24882.3, "change_pct": 2.4, "saved_at": "2026-12-01T20:10:00+00:00" }],
  "summary": { "count": 1, "avg_change_pct": 2.4 },
  "server_time": "..."
}
```

Newest first, not paginated (max 100). Sold/unpublished products stay listed with their `availability`, `price_now: null`, `change_pct: null`; a deleted product has `product.slug: null`.

#### `POST /me/wishlist`
Body: `{"product_slugs": ["khatem-solitaire-18", "sewar-madfar-21"]}` (1–50). Existing entries keep their original `price_at_save`. Unknown slugs are skipped. Returns the whole wishlist plus `"skipped": ["…"]`.

#### `DELETE /me/wishlist/{slug}` — `204` (also when absent). `DELETE /me/wishlist` — clears all, `204`.

### 10.10 Reviews

Reviews are moderated (pending until staff approve) and only from verified buyers. With `features.reviews` off, `GET /reviews` is empty and the summary zeroed; `POST /reviews` → `403 feature_disabled`.

#### `GET /reviews/summary` — public
Optional `product=<slug>` (unknown → `404 product_not_found`).

```json
{ "review_summary": { "average": 4.9, "count": 624, "distribution": { "5": 590, "4": 25, "3": 5, "2": 2, "1": 2 }, "recommend_pct": 98, "avg_delivery_hours": 48,
                      "dimensions": { "quality": 4.8, "packaging": 4.9, "delivery": 4.7, "service": null } }, "server_time": "..." }
```

`avg_delivery_hours` is `null` with fewer than 5 recent deliveries; each `dimensions` value `null` when no review rated it.

#### `GET /reviews` — public
Params: `product` (slug), `rating` (1–5), `page`, `per_page` (10, max 50). Approved only, newest first.

```json
{ "reviews": [{ "id": 77, "author": "سارة ع.", "city": "مدينة نصر", "rating": 5, "text": "القطعة زي الصورة بالظبط والوزن مظبوط.", "recommend": true, "verified": true,
                "product": { "slug": "khatem-solitaire-18", "name": "خاتم سوليتير ألماظ" }, "created_at": "2026-12-09T18:02:00+00:00" }],
  "meta": { "current_page": 1, "per_page": 10, "last_page": 63, "total": 624 }, "server_time": "..." }
```

`author` = first name + initial; `city` = delivery city (null for pickup); `product.slug` is `null` once the product is no longer on sale.

#### `POST /reviews` — customer (optional `Idempotency-Key`)

| Field | Rule |
|---|---|
| `product_slug` | required (≤ 190) |
| `order_number` | required (≤ 32): the customer's delivered/completed order containing the product |
| `rating` | required, 1–5 |
| `text` | optional, 10–1000 |
| `recommend` | optional bool (default true) |
| `ratings.quality` / `ratings.packaging` / `ratings.delivery` / `ratings.service` | optional, each 1–5 or null |

`201`:

```json
{ "review": { "id": 78, "author": "منى أ.", "city": "مدينة نصر", "rating": 5, "text": "القطعة زي الصورة بالظبط والوزن مظبوط.", "recommend": true, "verified": true,
              "product": { "slug": "sewar-madfar-21", "name": "سوار مضفّر" }, "status": "pending", "created_at": "2026-12-14T10:00:00+00:00" }, "server_time": "..." }
```

Show «تقييمك هيظهر بعد المراجعة». Errors: `422 review_not_allowed`, `409 review_exists`, `403 feature_disabled`, `429` (5/hour), validation.

### 10.11 Analytics

#### `POST /visits` — public
Page-view beacon for the store dashboard. Body: `{"session_id": "8b0d3a5e-3f0e-4c8e-9a3b-6c0b0d2d9f11", "path": "/products/khatem-solitaire-18", "referrer": "https://www.google.com/"}` — `session_id` a UUID per tab (`sessionStorage`), `path` required (query strings are dropped), `referrer` optional ≤ 2048. `204`, no body. Send once per route change, fire-and-forget (`navigator.sendBeacon` cannot set headers — use `fetch(..., {keepalive: true})`); on `429` drop it. Nothing personal is stored.

### 10.12 Webhooks

#### `POST /api/v1/ecommerce/webhooks/flash` — Flash signature
The Flash callback (one URL for every storefront; each store sends `https://<api-host>/api/v1/ecommerce/webhooks/flash` to Flash, as shown on its «بوابة الدفع» page). Server-to-server, not the frontend. The payment is found by Flash's `aggregatorOrderId` (no session → `unknown_payment`), then the `signature` header is checked against that store's own HMAC secret over the raw body (D37 per-store keys), and a "paid" callback is re-checked with Flash's API before the order is marked paid. Answers `200 {"received": true, "result": "..."}`, `200 {"received": true, "duplicate": true}`, `401 webhook_signature_invalid`, `422 webhook_payload_invalid`. Limiter 600/min. Details: [03-api-contract.md](03-api-contract.md) §2.11.

#### `POST /api/v1/ecommerce/webhooks/{provider}/{handle}` — provider signature
For per-store payment gateways, not the frontend. None is registered: every call answers `404 provider_not_found`.

## 11. End-to-end flows

`api(path, init)` below = `fetch(BASE + path)` with `Accept: application/json`, the bearer if signed in, and `X-Cart-Token` if a guest cart token is stored.

### 11.1 App start (every page load)
1. `GET /store` → set `<html dir="rtl" lang="ar">`, theme CSS variables, logo, header/footer, `features`. On `404 store_not_found` / `503 store_maintenance` show a full-page screen.
2. `GET /gold-prices` → ticker; poll every 60 s while the tab is visible.
3. `POST /visits` with the route path (and on every route change).
4. If a customer token is stored: `GET /me` (on `401` drop the token).
5. `GET /cart` (badge count). On `404 cart_not_found` drop the cart token.

### 11.2 Browse → product → cart
1. Home: `GET /home`; listing: `GET /products?category[]=khawatem&sort=newest&page=1` (+ `facets` for filters); search box: `GET /search/suggest?q=` (debounce 250 ms, ≥ 2 chars) then `GET /search?q=`.
2. Product page: `GET /products/{slug}`. Disable «أضف للسلة» unless `availability` ∈ `available`, `made_to_order`, `backorder`; require a size when `size_options` is set.
3. `POST /cart/items {"product_slug": "...", "qty": 1}`. If the answer is `201` and `cart.token` is set → store it (guest). Update the badge with `cart.item_count`.
4. Show the lock countdown (§12) from `cart.lock`.
5. `409 item_unavailable` / `item_held` → "اتباعت / محجوزة" + similar products.

### 11.3 Price-lock countdown
1. On every cart / quote response: `offsetMs = Date.parse(server_time) − Date.now()`; `expiresAt = Date.parse(lock.expires_at)`.
2. Each second: `remaining = expiresAt − (Date.now() + offsetMs)`; render `mm:ss`.
3. At 0: `POST /cart/lock` (or `GET /cart`, which renews automatically). If `lock.status === "renewed"` and `repriced` is set, show «الأسعار اتحدّثت» with `previous_total → new_total` and the changed lines. Then re-quote if on checkout.

### 11.4 Checkout → place order (COD / transfer / pickup / Flash)
1. `GET /cart` — block checkout unless `can_checkout`; list `issues[]` with a «شيل» button (`DELETE /cart/items/{line}`).
2. If `store.features.guest_checkout` is false and no token → login first (§11.6).
3. `GET /shipping/locations` (cache 24 h), `GET /payment-methods`, `GET /shipping/methods?governorate_code=C`.
4. Signed-in: `GET /me/addresses` → pick one (`shipping.address_id`) or enter a new one.
5. On every change of method/governorate/credit: `POST /checkout/quote {"shipping": {"method_code": "...", "governorate_code": "C"}, "use_credit": false}` → show `quote.total` (and `amount_due`). Filter payment methods by `allowed_shipping_types` of the chosen method's `type`. A cart with several `parts[]` (stores) picks a method per part and sends `shipping.parts[]` instead of `method_code` (§10.4 «Multi-store carts»).
6. On «تأكيد الطلب»: `key = crypto.randomUUID()`; `POST /orders` with `Idempotency-Key: key`, body as §10.4 and `expected_total = quote.total` (`expected_credit = quote.credit.applied` when using credit).
7. Network error / timeout / `503 retry_same_request` / `409 idempotency_request_in_progress` → resend the **same body with the same key**.
8. `409 price_lock_expired` → replace the cart with `error.cart`, re-quote, show the new total, wait for a new press → **new key**.
9. `409 price_changed` → show `error.quote.total` and `reasons`; on the new press send `expected_total = error.quote.total` with a **new key**.
10. `409 item_unavailable` / `item_held` → show `error.items`; send the shopper to the cart to remove them.
11. `201` → read `order.number` and (guest) `order.access_key`: save `{number: access_key}` in `localStorage`; delete the cart token (the cart is converted); route to `/orders/{number}` (confirmation), passing the order object to avoid a re-fetch.
12. Transfer orders: the confirmation shows `payment.transfer_account` (where to pay), `totals.amount_due`, and the deadline `payment.due_at`, with an «ارفع إيصال التحويل» action (§11.7).
13. Pickup orders: show `shipping.pickup_location`; once `ready_for_pickup`, `pickup.code` appears on the order page.
14. Flash orders (`payment.method = "gateway"`): continue with §11.4a.

### 11.4a Paying with Flash (open the link, poll, retry)
Full guide with the order-page states and Arabic copy: [FLASH-STOREFRONT.md](FLASH-STOREFRONT.md).
1. Offer `gateway` only when `available` and `quote.amount_due >= min_amount`. Place the order as in §11.4 with `"payment": {"method": "gateway"}`; store the guest `access_key` at once.
2. 201 with `payment.action.type === "redirect"`: open `action.url` in a **new tab** (`window.open(url, '_blank', 'noopener')`). Desktop: also show it as a QR code and a countdown to `action.expires_at`. Mobile: if the pop-up is blocked, show a big «ادفع بفلاش» button. Never navigate the storefront tab away: **Flash does not redirect back**.
3. While waiting: `GET /orders/{number}` every **4 s** while the tab is visible, and once immediately on `visibilitychange` back to visible. Stop when `payment_status === "paid"` («تم الدفع ✓ — الطلب اتأكد», status is now `confirmed`), when `status` is `expired` / `cancelled`, or when `payment_status === "failed"` («الدفع منجحش»). When `payment.due_at` passes, poll once more, then show expired.
4. `payment.action === null` with `can_pay: true` («ادفع دلوقتي»), or `payment_status: "failed"` («جرّب تاني»): `POST /orders/{number}/pay` with a **new** Idempotency-Key per press → a fresh `payment.action`; go back to step 2. `502 gateway_unavailable` → wait a few seconds and retry with the same key; `409 order_state_conflict` → refresh the order.
4b. «أو اختار الدفع عند الاستلام» (while `can_pay: true`): `POST /orders/{number}/payment-method {"method": "cod"}` (or `transfer` + `transfer_channel`, `pickup` for pickup orders) with a new key → the order is now a COD / transfer / pickup order (§10.5). With a store COD fee / card discount, the first call answers `409 price_changed`: show `error.quote.total` and confirm with it as `expected_total` and a new key.
5. Returning from the Flash tab proves nothing: only `payment_status: "paid"` from this API means paid.

### 11.5 Confirmation & tracking
1. Confirmation / order page: `GET /orders/{number}` with the bearer (owner) or `X-Order-Access: <stored key>` (guest). Render `timeline`, `status_label`, `payment_status_label`, `lines`, `totals`, `receipt_url`, `support_whatsapp` (link `https://wa.me/<digits>`).
2. Cancel button only when `can_cancel`: `POST /orders/{number}/cancel {"reason": "..."}`. With several parts, show each part (`parts[]`) with its own store, status, tracking and pickup code.
3. Guest without the key (other device): «تتبع الطلب» form → `POST /orders/track {"number", "phone_last4"}`.
4. Signed-in list: `GET /me/orders?status=active`.

### 11.6 Guest → register / login with cart merge
1. Guest has a cart token `T` (and maybe a local wishlist).
2. `POST /auth/login {"phone", "password", "remember": true}` with header `X-Cart-Token: T` (or `/auth/register` with `terms_accepted: true`).
3. Save `auth.token` (+ `token_expires_at`). If `cart` is not null it is the merged customer cart: render it and **delete `T`**. If `cart` is null (no token sent) call `GET /cart`.
4. Push the local wishlist: `POST /me/wishlist {"product_slugs": [...]}`, then clear it.
5. A guest token found later (another tab): `POST /cart/merge` with bearer + `X-Cart-Token`; `404 cart_not_found` → just drop it.

### 11.7 Transfer proof upload
1. Order `payment.method === "transfer"`, `status === "pending_payment"`, `payment_status` ∈ `unpaid` / `failed` / `pending`.
2. Show the channel account (`payment.transfer_account`), `totals.amount_due`, countdown to `payment.due_at`.
3. `POST /orders/{number}/payment-proof` (multipart `file`, optional `reference`, `paid_at`) with bearer or `X-Order-Access`.
4. `200` → `payment_status: "pending"` («بنراجع الدفع»). Poll `GET /orders/{number}` occasionally; `failed` → allow re-upload; `paid` + `awaiting_confirmation`/`confirmed` → done.
5. `422 upload_invalid` → show the file error; `409 order_state_conflict` → refresh the order.

### 11.8 Return request
1. Order page shows «طلب استرجاع» only when `can_request_return`.
2. Form: `reason_code` (5 options, §10.6) + optional `note`.
3. `POST /orders/{number}/return-request` (bearer or `X-Order-Access`, optional `Idempotency-Key`) → `201` with the order; render `return.status_label`; hide the button.

### 11.9 Wishlist
1. Hide everything when `features.wishlist` is false.
2. Guest: toggle slugs in `localStorage`. Signed-in: heart → `POST /me/wishlist {"product_slugs": [slug]}` / `DELETE /me/wishlist/{slug}`; cards come with `is_wishlisted` when the bearer is sent.
3. Wishlist page: `GET /me/wishlist` (show `change_pct` arrows and `summary.avg_change_pct`); «مسح الكل» → `DELETE /me/wishlist`.

### 11.10 Reviews
1. Product page / home: `GET /reviews/summary?product=slug`, `GET /reviews?product=slug`.
2. Order page (owner): for lines with `can_review`, «اكتب تقييم» → `POST /reviews {"product_slug", "order_number", "rating", "text", "ratings": {...}}`.
3. `201` → «تقييمك هيظهر بعد المراجعة»; `409 review_exists` / `422 review_not_allowed` → hide the button.

### 11.11 Visits beacon
`fetch(BASE + '/visits', {method: 'POST', keepalive: true, headers: {'Content-Type': 'application/json', Accept: 'application/json'}, body: JSON.stringify({session_id, path: location.pathname, referrer: document.referrer || null})}).catch(() => {})` on each route change.

### 11.12 SEO: redirects, 404 report, sitemap (SEO round 2)
- **Before rendering your 404 page**, call `GET /redirects/resolve?path=/old-link` (query strings and a trailing `/` are ignored).
  `200 {redirect: {from: "/faqs", to: "/pages/faq", status: 301, type: "page"|"category"|"product"|"home"}, server_time}`
  → answer the browser with a **301** to `redirect.to` (server-side if you SSR; `location.replace` otherwise). Each call counts one visit
  for the panel's «دخول آخر ٢٨ يوم». `404 redirect_not_found` → render your 404 and report it:
- `POST /not-found` `{path, referrer?}` → `204` (throttled like `/visits`; fire-and-forget with `keepalive`). Paths that open a live page or
  are already redirected are ignored. These feed the panel's «لينكات مش بتفتح».
- `GET /sitemap.xml` → `application/xml` (published products, visible categories, visible pages, home; `lastmod` = last update).
  Serve it at your own `/sitemap.xml` (proxy or copy) and list it in `robots.txt`. `404 sitemap_unavailable` while the storefront has no
  domain/base URL. `GET /sitemap` returns the same as JSON: `{sitemap: {base_url, count, urls: [{type, path, loc, lastmod}]}}`.
- Google descriptions written in the panel (by hand or with the AI writer) arrive through the existing `seo.title` / `seo.description`
  fields of products and categories; nothing new to read.

## 12. UI rules

- **RTL & Arabic.** `<html dir="rtl" lang="ar">` from `store.direction` / `store.locale`. Use logical CSS properties (`margin-inline-start`, `inset-inline-end`). Wrap phone numbers, order numbers, SKUs, IBANs and waybills in `<bdi>` (or `unicode-bidi: isolate`). Show server messages (`message`, labels) as they are.
- **Digits: Western (Latin) digits** for prices, weights and counts (house style, D17): `new Intl.NumberFormat('ar-EG-u-nu-latn', {maximumFractionDigits: 2})`. Arabic labels the server sends (e.g. `"عيار ٢١"`) are shown as received.
- **Money:** amount + « ج.م» (e.g. `111,111.9 ج.م` → format with 0–2 decimals). Never round or add amounts yourself for anything you send back; display the server's `total`/`amount_due`. Grams: up to 2–3 decimals («3.25 جرام»).
- **Theme tokens → CSS variables** (from `GET /store`):

```js
const p = store.theme.palette, root = document.documentElement;
root.dir = store.direction; root.lang = store.locale; root.dataset.theme = store.theme.mode;
root.style.setProperty('--color-primary',    p.primary    ?? '#1F1A16');
root.style.setProperty('--color-secondary',  p.secondary  ?? '#6B5B4B');
root.style.setProperty('--color-accent',     p.accent     ?? '#DBA70F');
root.style.setProperty('--color-background', p.background ?? '#F7F5F0');
root.style.setProperty('--color-text',       p.text       ?? p.primary ?? '#1F1A16');
root.style.setProperty('--color-success',    p.success    ?? '#2E7D4F');
root.style.setProperty('--font-family', `'${store.theme.font}', system-ui, sans-serif`); // load the font from Google Fonts
```

  `mode: "dark"` → derive surfaces from the palette. Head: `store.seo.title/description`, `store.favicon`, `og:image` = `store.seo.og_image`.
- **Availability states** (cards, product page, cart lines):

| `availability` | Label | Add to cart |
|---|---|---|
| `available` | «متاح للتسليم الفوري» | yes |
| `made_to_order` | «تصنيع خلال {lead_time_days} يوم» | yes |
| `backorder` | «طلب مسبق — {lead_time_days} يوم» | yes |
| `reserved` | «محجوزة حالياً» | no (`409 item_held`) |
| `sold_out` | «اتباعت» | no (`409 item_unavailable`) |

- **Feature switches** (`store.features`): `wishlist` (hide hearts and wishlist page), `coupons` (hide the coupon box), `reviews` (hide stars/reviews/write-review), `guest_checkout` (false → login before checkout), `budget_calculator` (always false in v1 — hide).
- **Countdowns** always from `server_time` offsets, never raw device time.
- **Quantity stepper** disabled for pieces (`max_qty: 1`); made-to-order up to `max_qty`.
- **Unknown values:** skip unknown home section types; show `status_label` for unknown statuses; ignore unknown fields.
- **Flash tile (`gateway`):** show the Flash logo and `brands`; disabled (with `unavailable_reason`) when `available` is false, and disabled with «أقل مبلغ للدفع بفلاش ٥ جنيه» when `quote.amount_due < min_amount`. Never collect card data: the shopper pays on Flash's page (§11.4a).

## 13. Status values

**Order `status`:**

| Value | `status_label` | Meaning for the shopper | Next |
|---|---|---|---|
| `pending_payment` | مستني الدفع | Transfer order: pay and upload proof before `payment.due_at`. Flash order: pay on `payment.action.url` before `payment.due_at` | `awaiting_confirmation`/`confirmed` (staff; Flash paid → `confirmed`), `cancelled`, `expired` |
| `awaiting_confirmation` | مستني التأكيد | We will call to confirm | `confirmed`, `cancelled`, `expired` |
| `confirmed` | اتأكد | Confirmed; the piece is reserved | `preparing`, `cancelled` (staff) |
| `preparing` | بيتجهّز | Being prepared | `shipped` / `ready_for_pickup`, `cancelled` (staff) |
| `ready_for_pickup` | جاهز للاستلام | Come to the pickup location (show `pickup.code`) | `delivered`, `cancelled` (no-show) |
| `shipped` | خرج للتوصيل | With the carrier (`carrier`, `waybill`, `tracking_url`) | `delivered` |
| `delivered` | اتسلّم | Received | `completed` |
| `completed` | اتسلّم | Same label; the sale is booked | — (staff void only) |
| `cancelled` | اتلغى | Cancelled (`cancel_reason`) | terminal |
| `expired` | انتهت المهلة | Payment/confirmation window passed; pieces released | terminal |

Timeline keys: `placed`, `confirmed`, `preparing`, `shipped` (door) or `ready_for_pickup` (pickup), `delivered`; a cancelled/expired order ends with `cancelled` («اتلغى») / `expired` («انتهت المهلة»). `state`: `done` | `current` | `upcoming`.

**`payment_status`:** `unpaid` («لسه مدفعش»), `pending` («بنراجع الدفع» — proof uploaded), `paid` («مدفوع»), `failed` («الدفع فشل» — proof rejected, re-upload while `pending_payment`; or a Flash payment failed, «جرّب تاني» while `can_pay`), `refund_pending` («جاري استرداد المبلغ»), `refunded` («اترد المبلغ»). On a multi-part order the top-level `payment_status` is `refund_pending` whenever **any** part awaits a refund, a cancelled part included.

**Holds (how long a placed order keeps the piece unconfirmed):** transfer without confirmed payment → `payment.due_at` (48 h; the first proof extends it to ≥ 24 h from upload); Flash unpaid → `payment.due_at` (`payment_window_minutes`, 30 by default); COD/pickup by a customer → 24 h; COD/pickup by a guest → 6 h; confirmed pickup → +3 days to collect; confirmed door orders → until delivered or cancelled. Then `expired`.

## 14. Gotchas

1. **Never send prices.** The only money you send is `expected_total` (the quote's `total`) and optionally `expected_credit`. Discounts, shipping and totals are always the server's.
2. **Re-quote on `409 price_changed` / `price_lock_expired`** and confirm again with a **new** `Idempotency-Key`; on a network retry keep the **same** key and body.
3. **Store `order.access_key` immediately** after `POST /orders` (guests). It is returned once; without it the guest can only use tracking (number + last 4 digits).
4. **`404 order_not_found` also means "not yours"** (wrong customer or missing/wrong `X-Order-Access`). Don't show "access denied"; check you sent the right credential.
5. **The lock does not reserve the piece.** Say «السعر مثبت ١٥ دقيقة» — not «القطعة محجوزة لك».
6. **Lock countdown from `server_time`**, and remember adding items does not extend the lock.
7. **Drop the cart token** on `404 cart_not_found`, `409 cart_already_ordered`, after a successful order, and after login/register returned a merged `cart`.
8. **`cart.token` appears only once** (the creating response). Read it (or the `X-Cart-Token` response header) at that moment.
9. **A bad bearer is not ignored** on optional routes: `401` → drop it and retry as guest.
10. **Branch errors on `error.code`**, never on `message` text. Validation errors have `errors`, not `error`.
11. **Cart `totals.shipping_fee` is `null`**; the shipping fee and final total come from `/checkout/quote`.
12. **Lines with issues block checkout** (`can_checkout: false`); they are never removed silently.
13. **Coupon codes are making-only** and one per cart; they can be dropped later (`issues[].code = coupon_removed`) — expect totals to change.
14. **Pieces have no size selector**; ring size is an attribute. Only made-to-order products with `size_options` require `options.size`.
15. **`receipt_url` expires after 24 h**: always take it from a fresh order read.
16. **Payment/shipping combinations** are restricted (COD only door, pay-at-pickup only pickup).
17. **Timestamps are UTC with offset** — convert to local (Africa/Cairo) for display.
18. **Multipart uploads**: don't set `Content-Type` manually; the browser adds the boundary.
19. **CORS without credentials**: bearer header only, no cookies.
20. **Rate limits**: debounce search suggestions; disable buttons while a request is in flight (especially coupon, quote and place order).
21. **Never treat returning from Flash as paid.** Flash does not redirect back; poll `GET /orders/{number}` until `payment_status` is `paid` (§11.4a).

## 15. Not in v1 (hide in the UI)

| Feature | Note |
|---|---|
| OTP / SMS (register verification, OTP login, SMS password reset, phone change) | `phone_verified` is always `false`; register logs in directly |
| Self-service password reset | WhatsApp the store; staff set a temporary password |
| Google / Apple login | — |
| InstaPay through Flash, other card gateways | `gateway` is Flash wallet + cards only ([FLASH-STOREFRONT.md](FLASH-STOREFRONT.md)) |
| Budget calculator, `POST /cart/bundle` | `features.budget_calculator` always false |
| Price-drop / gold-price alerts, notifications feed | wishlist has no alerts |
| Newsletter / daily price email | home never returns `newsletter` / `budget_teaser` |
| Reorder («اطلبه تاني») | unique pieces |
| English / LTR | `Accept-Language` ignored |
| Partial returns within a part / exchanges online | a return covers a whole part (one store's share); exchange in-store |
| Custom domains | handle URLs only |
| ETA e-receipt for online orders | the receipt is a printable HTML page |

## 16. Endpoint index (58)

| # | Method | Path | Auth | Tag |
|---|---|---|---|---|
| 1 | GET | `/store` | public | Store & content |
| 2 | GET | `/gold-prices` | public | Store & content |
| 3 | GET | `/home` | public | Store & content |
| 4 | GET | `/categories` | public | Store & content |
| 5 | GET | `/pages` | public | Store & content |
| 6 | GET | `/pages/{slug}` | public | Store & content |
| 6a | GET | `/menus` | public | Store & content |
| 7 | GET | `/products` | optional | Catalog |
| 8 | GET | `/products/{slug}` | optional | Catalog |
| 9 | GET | `/search` | optional | Catalog |
| 10 | GET | `/search/suggest` | public | Catalog |
| 11 | GET | `/cart` | optional | Cart |
| 12 | POST | `/cart/items` | optional | Cart |
| 13 | PATCH | `/cart/items/{line}` | optional | Cart |
| 14 | DELETE | `/cart/items/{line}` | optional | Cart |
| 15 | POST | `/cart/lock` | optional | Cart |
| 16 | POST | `/cart/coupon` | optional | Cart |
| 17 | DELETE | `/cart/coupon` | optional | Cart |
| 18 | POST | `/cart/merge` | customer + X-Cart-Token | Cart |
| 19 | GET | `/shipping/locations` | public | Checkout |
| 20 | GET | `/shipping/methods` | optional | Checkout |
| 21 | GET | `/payment-methods` | public | Checkout |
| 22 | POST | `/checkout/quote` | optional | Checkout |
| 23 | POST | `/orders` | optional + Idempotency-Key | Checkout |
| 24 | GET | `/orders/{number}` | owner/key | Orders & tracking |
| 25 | POST | `/orders/{number}/payment-proof` | owner/key | Orders & tracking |
| 26 | POST | `/orders/{number}/cancel` | owner/key | Orders & tracking |
| 27 | GET | `/orders/{number}/receipt` | signed | Orders & tracking |
| 28 | POST | `/orders/track` | public | Orders & tracking |
| 29 | GET | `/me/orders` | customer | Orders & tracking |
| 30 | POST | `/orders/{number}/return-request` | owner/key | Returns |
| 31 | POST | `/auth/register` | public | Customer auth |
| 32 | POST | `/auth/login` | public | Customer auth |
| 33 | POST | `/auth/logout` | customer | Customer auth |
| 34 | GET | `/me` | customer | Account & addresses |
| 35 | PATCH | `/me` | customer | Account & addresses |
| 36 | PUT | `/me/password` | customer | Account & addresses |
| 37 | DELETE | `/me` | customer | Account & addresses |
| 38 | GET | `/me/addresses` | customer | Account & addresses |
| 39 | POST | `/me/addresses` | customer | Account & addresses |
| 40 | PATCH | `/me/addresses/{address}` | customer | Account & addresses |
| 41 | DELETE | `/me/addresses/{address}` | customer | Account & addresses |
| 42 | POST | `/me/addresses/{address}/default` | customer | Account & addresses |
| 43 | GET | `/me/wishlist` | customer | Wishlist |
| 44 | POST | `/me/wishlist` | customer | Wishlist |
| 45 | DELETE | `/me/wishlist/{slug}` | customer | Wishlist |
| 46 | DELETE | `/me/wishlist` | customer | Wishlist |
| 47 | GET | `/reviews/summary` | public | Reviews |
| 48 | GET | `/reviews` | public | Reviews |
| 49 | POST | `/reviews` | customer | Reviews |
| 50 | POST | `/visits` | public | Analytics |
| 51 | POST | `/api/v1/ecommerce/webhooks/{provider}/{handle}` | provider | Webhooks |
| 52 | GET | `/redirects/resolve` | public | SEO (§11.12) |
| 53 | POST | `/not-found` | public | SEO (§11.12) |
| 54 | GET | `/sitemap` | public | SEO (§11.12) |
| 55 | GET | `/sitemap.xml` | public | SEO (§11.12) |
| 56 | POST | `/orders/{number}/pay` | owner/key + Idempotency-Key | Orders & tracking (Flash) |
| 57 | POST | `/api/v1/ecommerce/webhooks/flash` | Flash signature | Webhooks |
