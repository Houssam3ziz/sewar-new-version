# Storefront API changes: 2026-12-23 / 24 (what the web storefront must pick up)

One page for the frontend team. Every item is additive unless marked **CHANGED**. Full shapes are in [WEB-API.md](WEB-API.md), with Flash in [FLASH-STOREFRONT.md](FLASH-STOREFRONT.md). The new 3-step checkout design is mapped to the API in [CHECKOUT-3-STEPS-GAPS.md](CHECKOUT-3-STEPS-GAPS.md).

## Payments and checkout

| What | Where | Frontend action |
|---|---|---|
| **Online payment with Flash** (wallet / card on Flash's hosted page) | `GET /payment-methods` `gateway` entry: `provider`, `brands`, `min_amount`, `payment_window_minutes`; Order `payment.provider`, `can_pay`, `action {type:'redirect', url, expires_at}`; `POST /orders/{number}/pay` | Open `action.url` in a new tab (QR on desktop). Poll `GET /orders/{number}` every 4 s until `payment_status = paid`. Show «جرّب تاني» when `can_pay`. Flash never redirects back. See FLASH-STOREFRONT.md. |
| **Gateway entry can name another provider** | `gateway.provider` may be `paymob` / `fawry` / `kashier` with `available:false` and `unavailable_reason` («الدفع بـ… هيتاح قريب») | Show it disabled with the reason, or hide it. |
| **Switch method after a failed card** (ف٤ب «أو اختار الدفع عند الاستلام») | `POST /orders/{number}/payment-method` `{method: cod\|transfer\|pickup, transfer_channel?, expected_total?}`, Idempotency-Key required | Offer it next to «جرّب تاني» on a failed or unpaid Flash order. Errors: 409 `order_state_conflict`, 502 `gateway_unavailable` (retryable), 422 `payment_method_unavailable`. |
| **COD fee / card discount** (design «مصاريف التحصيل +٥٠» / «خصم الدفع بالبطاقة −٢٠٠») | `GET /payment-methods`: `fee`, `discount {amount, label}`; `POST /checkout/quote` accepts `payment.method` and returns `payment_fee`, `payment_discount` (both included in `total`); Order totals carry them | Re-quote when the shopper changes the payment method, then send `quote.total` as `expected_total`. A mismatch gives `409 price_changed`, reason `payment_changed`. Both are 0 until a store sets them. |
| **Discount breakdown** | `cart.coupon.discount_amount` (EGP); `offer_discount` + `coupon_discount` on cart, quote (and `parts[]`) and order totals; they sum to `discount_total` | Show the coupon line in EGP as the design draws it. |
| **Card last 4** | `payment.card_last4` from the paid payment | Show «بطاقة تنتهي بـ ••••» only when it isn't null (Flash rarely sends it). |

## Customers

| What | Where | Frontend action |
|---|---|---|
| **Temporary password** set by staff (ع٧ب) | Customer object `must_change_password: true` | After login, when true, force the change-password screen (`PUT /me/password`) before anything else. The flag clears on change. |

## Store content

| What | Where | Frontend action |
|---|---|---|
| **Trust badges** | `GET /store` → `trust_badges[]` (on/off flags; the returns badge carries the store's return window) | Render the badges strip. The old free-text trust strip is still served when it's set. |
| **CHANGED: footer** | `GET /store` `footer_columns` and `GET /menus` `footer` both come from the footer columns now (the «الفوتر» menu is retired); links to hidden or deleted targets are dropped | Keep reading either. They're now the same data. |
| **Hidden branches** | `GET /store` `showrooms` no longer lists branches hidden from the site | None. |
| **New home section** | `GET /home` section type `featured_products` («منتجات مختارة») | Render it like the existing product rails. |
| **Return policy** | `GET /store` `store.returns` (window 0–30 days, 0 = no returns; who pays return shipping; engraved / bullion exclusions; note) | Show it on the policy page and in the order's return section. |
| **Pickup pause notices** | `GET /store` `stores[].pickup_notices[]` (message + from / until) | Show it on pickup shipping options and the branch page. |
| **Shipping methods per zone** | `GET /shipping/methods` and quote: methods can be limited to one zone with their own price / free-over / ETA. `city_code` is documented | Nothing new to send. The list already returns only what applies. |
| **Gift card / box** | packaging settings: gift card shown as not selectable yet; a gift box price of 0 means free | Show as drawn, not selectable. |

## Not changed / not done (so the design copy should change)
- No emails or SMS are sent to shoppers. Copy like «هنبعتلك … على البريد» / «بعتنالك تأكيد على الموبايل» must change.
- Accounts sign in with phone + password, not email. Don't do an email-first "has account?" check.
