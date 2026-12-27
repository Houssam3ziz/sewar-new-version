# Flash payments: storefront integration guide

**Contract for the web storefront.** It covers paying an online order with Flash (wallet or card). The backend is being built to exactly these names and shapes on branch `flash-gateway`, and any change will be made here first. Everything not mentioned here works as in [WEB-API.md](WEB-API.md): same base URL, handle, headers, envelope, error format, and guest `X-Order-Access` key.

> Status (2026-12-23): contract fixed, backend in progress, not deployed. Until it is live, `GET /payment-methods` keeps answering `gateway` with `available: false`, so the storefront can ship this UI early and it stays hidden.

---

## 1. How it works

1. The shopper picks **«فلاش (محفظة / كارت)»** at checkout (`payment.method = "gateway"`).
2. `POST /orders` places the order as `pending_payment` and, in the same call, opens a Flash payment. The 201 response carries `payment.action.url`, a Flash payment page.
3. The storefront sends the shopper to that page. They pay with the Flash app, a wallet, or a card.
4. **Flash does not redirect back to the storefront.** The server learns about the payment from Flash directly (a signed callback). The storefront finds out by **polling** `GET /orders/{number}` until `payment_status` is `paid`.
5. The order then moves to `confirmed`, and the rest of its life is like any other order: preparing, shipped or ready for pickup, delivered.

The storefront **never** decides that an order is paid. Coming back from the Flash page proves nothing. Only `payment_status: "paid"` from our API does.

```
Checkout ──POST /orders──► 201 {status: pending_payment, payment.action.url}
   │
   ├─ open action.url (new tab / redirect) ──► shopper pays on Flash
   │                                                │
   │                                Flash ──callback──► our server marks paid
   │
   └─ poll GET /orders/{number} every 4 s ──► payment_status: "paid" ──► success page
```

---

## 2. `GET /payment-methods`: the gateway entry

```json
{ "code": "gateway", "name": "فلاش (محفظة / كارت)", "available": true,
  "provider": "flash",
  "allowed_shipping_types": ["door", "pickup"],
  "brands": ["flash", "meeza", "visa", "mastercard"],
  "min_amount": 5,
  "payment_window_minutes": 30,
  "description": "ادفع بمحفظة فلاش أو أي كارت ميزة / فيزا / ماستركارد" }
```

| Field | Meaning |
|---|---|
| `available` | `false` when the store has Flash switched off or has not connected its own Flash account yet (each store enters its own Flash keys on the dashboard, D37 2026-12-23). Then `unavailable_reason` (Arabic text, e.g. «الدفع بفلاش مش متاح في المتجر ده دلوقتي») is present. Render the method disabled, or hide it. Nothing else changes for the storefront. |
| `provider` | `"flash"`, or `"paymob"` / `"fawry"` / `"kashier"` when the store selected a gateway that is not integrated yet (see below). Use it to pick the logo. |
| `brands` | Logos to show under the option, in this order. |
| `min_amount` | EGP. Flash refuses payments below 5 EGP, so hide or disable the option when the amount due (`quote.amount_due`, i.e. after store credit) is below it. |
| `payment_window_minutes` | How long the shopper has to pay after placing the order (the order expires after that). Shown as «عندك ٣٠ دقيقة تدفع». |

Valid with both `door` and `pickup` shipping.

A store has ONE active gateway (D37). When it selected a Paymob / Fawry / Kashier account that is not integrated for checkout yet, the entry is that gateway, always `available: false`:

```json
{ "code": "gateway", "name": "الدفع أونلاين — باي موب", "available": false,
  "unavailable_reason": "الدفع بـباي موب هيتاح قريب",
  "provider": "paymob",
  "allowed_shipping_types": ["door", "pickup"],
  "brands": ["visa", "mastercard", "meeza", "wallets"],
  "payment_window_minutes": 30 }
```

No `min_amount` and no `description` then. Show it disabled with `unavailable_reason` («قريباً»), or hide it; placing it is refused with `payment_method_unavailable`, `reason: gateway_disabled`.

---

## 3. Placing the order: `POST /orders`

Same body as any order, with `"payment": { "method": "gateway" }`. No other payment fields are needed.

```json
{
  "contact": { "name": "منى أحمد", "phone": "01022447789" },
  "shipping": { "method_code": "door_insured", "address_id": 12 },
  "payment": { "method": "gateway" },
  "expected_total": 111111.9,
  "terms_accepted": true
}
```

`Idempotency-Key` is required, as always. Reuse it on network retries. The server opens **one** Flash payment per key, so a retry never charges twice.

### Response `201`: the Order, with a gateway payment block

```json
{
  "order": {
    "number": "WEB-1042",
    "status": "pending_payment", "status_label": "مستني الدفع",
    "payment_status": "unpaid", "payment_status_label": "لسه مدفعش",
    "payment": {
      "method": "gateway", "method_label": "فلاش (محفظة / كارت)",
      "provider": "flash",
      "transfer_channel": null, "transfer_account": null, "proof_uploaded": false,
      "due_at": "2026-12-23T15:31:12+00:00",
      "card_last4": null,
      "can_pay": true,
      "action": {
        "type": "redirect",
        "url": "https://pay.useflash.app/k0vShDEFgui",
        "expires_at": "2026-12-23T15:31:12+00:00"
      }
    },
    "totals": { "total": 111111.9, "credit_applied": 0, "amount_due": 111111.9 },
    "access_key": "q4L8v0c2mJ7tRz1Hk9NwB3sYd6Pf5XaE"
  },
  "access_key": "q4L8v0c2mJ7tRz1Hk9NwB3sYd6Pf5XaE",
  "server_time": "2026-12-23T15:01:12+00:00"
}
```

(The order is shortened here. It is the full Order object from WEB-API §10.4.)

- **Guests:** store `access_key` immediately, exactly as for other methods. Every later call (poll, `/pay`, cancel) needs it as `X-Order-Access`.
- `payment.action` can be **`null`** even on a 201. This happens when the order was saved but Flash could not be reached at that moment. Then `can_pay: true`: show «ادفع دلوقتي» and call `POST /orders/{number}/pay` (§5). The order and its pieces are held either way until `due_at`.
- The amount charged on Flash is `totals.amount_due`, the total minus any store credit.
- **Multi-store orders:** one Flash payment covers the whole order (every part). Show one pay button, not one per store.

### New errors on `POST /orders`

| HTTP | `error.code` | `error.reason` | When | UI |
|---|---|---|---|---|
| 422 | `payment_method_unavailable` | `gateway_disabled` | Store switched Flash off meanwhile | Refresh payment methods and ask the shopper to choose again |
| 422 | `payment_method_unavailable` | `gateway_min_amount` | Amount due < 5 EGP | «أقل مبلغ للدفع بفلاش ٥ جنيه» and offer another method |
| 422 | `payment_method_unavailable` | `nothing_due` | Store credit covers everything | Ask to place it with another method (nothing to pay online) |

Every other `POST /orders` error is unchanged.

---

## 4. Sending the shopper to Flash and waiting

When `payment.action.type === "redirect"`:

- **Desktop:** open `action.url` in a **new tab** (`window.open(url, '_blank', 'noopener')`) and keep the order page open in a "waiting for payment" state. Also render `action.url` as a **QR code**, so the shopper can scan it with the Flash app on their phone. Show a countdown to `action.expires_at`.
- **Mobile web:** open `action.url` in a new tab too. If the browser blocks pop-ups, show a big «ادفع بفلاش» button the shopper taps (user gesture). Don't navigate the storefront tab away: there is no return URL, so the shopper would have no way back.

### Polling

While the order page shows "waiting for payment":

- Call `GET /orders/{number}` (with `X-Order-Access` for guests) **every 4 seconds while the tab is visible**. Poll **once immediately** on `visibilitychange` when the tab becomes visible again (the shopper comes back from the Flash tab).
- Stop when any of these happens:
  - `payment_status === "paid"`: success. Show «تم الدفع ✓» and the normal confirmation (status is now `confirmed`).
  - `status` is `expired` or `cancelled`: show «انتهت مهلة الدفع» / «اتلغى الطلب» and drop the QR.
  - `payment_status === "failed"`: show «الدفع منجحش» and the «جرّب تاني» button (`can_pay` is `true`), see §5.
  - `payment.due_at` has passed: do one last poll, then show expired.
- The server also checks Flash itself when the order is read, so a poll can turn `paid` even if Flash's callback was slow. Polling more often than every 3 s gains nothing (it is throttled server-side).

### Order page states for `payment.method = "gateway"`

| `status` | `payment_status` | `payment.action` | Show |
|---|---|---|---|
| `pending_payment` | `unpaid` | object | «مستني الدفع»: the Flash button, the QR on desktop, the countdown to `expires_at`, polling |
| `pending_payment` | `unpaid` | `null`, `can_pay: true` | «ادفع دلوقتي» → `POST /orders/{number}/pay` |
| `pending_payment` | `failed` | object or `null`, `can_pay: true` | «الدفع منجحش»: «جرّب تاني» → `POST /orders/{number}/pay`, «أو اختار الدفع عند الاستلام» → `POST /orders/{number}/payment-method` (§5b) |
| `confirmed` (and later) | `paid` | `null` | Normal order tracking. «بطاقة تنتهي بـ {card_last4}» only when `payment.card_last4` is not `null` (Flash sent a card number; wallets never have one), else `payment.method_label` |
| `expired` | `unpaid` | `null` | «انتهت مهلة الدفع»: pieces released, nothing charged |
| `cancelled` | `unpaid` | `null` | «اتلغى الطلب» |
| `cancelled` | `refund_pending` / `refunded` | `null` | «جاري استرداد المبلغ» / «اترد المبلغ»: the money goes back to the same Flash wallet or card |

---

## 5. Paying again: `POST /orders/{number}/pay` (new)

Owner (bearer) or key (`X-Order-Access`). **`Idempotency-Key` required.** No body.

Opens a **new** Flash payment for the order and cancels the previous unpaid one. Use it when `can_pay` is `true` and the shopper presses «ادفع دلوقتي» / «جرّب تاني», or when the previous link stopped working.

- Allowed while `status = pending_payment`, `payment_status` is `unpaid` or `failed`, and `payment.due_at` has not passed. The new link expires at the same `due_at`, so retrying does not extend the time.
- **200** returns `{ "order": Order, "server_time": ... }` with a fresh `payment.action`.
- Errors:

| HTTP | `error.code` | When | UI |
|---|---|---|---|
| 409 | `order_state_conflict` | Already paid, expired, cancelled, or not a gateway order (`status`, `payment_status` in the body) | Refresh the order and show its real state |
| 502 | `gateway_unavailable` | Flash unreachable right now (`retryable: true`) | «فلاش مش متاح دلوقتي، جرّب كمان شوية». Retry with the **same** Idempotency-Key after a few seconds |
| 404 | `order_not_found` | As everywhere | |
| 429 | rate limited | `ecommerce-checkout` bucket (10/min) | Wait for `Retry-After` |

Each «جرّب تاني» press gets a **new** Idempotency-Key. Network retries of the same press reuse it.

### 5b. Switching to another method: `POST /orders/{number}/payment-method` (new, D38)

The ف٤ب «البطاقة اترفضت» screen's «أو اختار الدفع عند الاستلام» (CHECKOUT-3-STEPS-GAPS.md G13): the order already exists, so the shopper switches it instead of placing a new one. Offer it while `can_pay` is `true` (failed, or still unpaid after closing the Flash tab).

Owner (bearer) or key (`X-Order-Access`). **`Idempotency-Key` required.** Body:

```json
{ "method": "cod", "transfer_channel": null, "expected_total": 33755 }
```

- `method`: `cod` (door orders), `pickup` (pickup orders), or `transfer` with `transfer_channel` (`instaPay` | `vodafoneCash` | `bank`, from `GET /payment-methods`).
- `expected_total`: needed only when the store has a COD fee («مصاريف التحصيل») or a card discount («خصم الدفع بالبطاقة»), since dropping the discount / adding the fee changes the total. The cart is already converted, so there is no quote to take it from: send the switch without it, and on `409 price_changed` show `error.quote.total` («الإجمالي هيبقى X ج.م») and confirm with `expected_total = error.quote.total` and a **new** key.
- The server asks Flash first. If the payment actually went through, it is applied and the switch is refused (`409 order_state_conflict`, the order is now `paid`: show «تم الدفع ✓»). Otherwise the open Flash payment is cancelled, so the old Flash tab can no longer take money. If Flash cannot confirm that right now → `502 gateway_unavailable`: retry with the **same** key after a few seconds.
- **200** `{ "order": Order }`: `payment.method` is the new one, `can_pay: false`, `action: null`. COD / pickup → `awaiting_confirmation` («هنكلمك نأكد الطلب»); transfer → `pending_payment` with `transfer_account` and a new `due_at`. The pieces stay held; the hold time restarts by the new method.

| HTTP | `error.code` | When | UI |
|---|---|---|---|
| 409 | `order_state_conflict` | Paid meanwhile, expired, cancelled, or not a gateway order | Refresh the order and show its real state |
| 409 | `price_changed` | The COD fee / card discount moves the total (`quote`, `reasons: ["payment_changed"]`) | Show the new total, confirm with `expected_total` + new key |
| 422 | `payment_method_unavailable` | Method off, wrong for the shipping type (COD on pickup, pickup on door), or COD limits (`reason` `cod_max_order_total` / `cod_governorate`) | Hide that option; keep «جرّب تاني» |
| 422 | `transfer_channel_required` | `transfer` without an enabled channel | Ask for the channel |
| 502 | `gateway_unavailable` | Flash could not confirm the open payment is closed (`retryable: true`) | Retry with the same key |

---

## 6. Cancel and refunds

- **Cancel** (`POST /orders/{number}/cancel`) works as today while `can_cancel` is true (`pending_payment`). The server cancels the open Flash payment. If the shopper had already paid, the order becomes `refund_pending` and the money is returned through Flash.
- **Multi-store gateway orders:** while unpaid, the whole order is cancelled together. Sending `parts` to cancel only some stores answers `422 part_cancel_not_allowed`: hide per-part cancel buttons until the order is paid.
- **Refunds** are done by the store from the dashboard (to the original Flash wallet or card). The storefront only shows `payment_status` `refund_pending` («جاري استرداد المبلغ») → `refunded`. No storefront action is needed.

---

## 7. TypeScript additions

```ts
type PaymentMethodCode = 'cod' | 'transfer' | 'pickup' | 'gateway';

interface GatewayPaymentMethod {
  code: 'gateway'; name: string; available: boolean; unavailable_reason?: string;
  provider: 'flash' | 'paymob' | 'fawry' | 'kashier'; // non-flash: always available: false («قريباً»)
  allowed_shipping_types: ShippingType[];
  brands: Array<'flash' | 'meeza' | 'visa' | 'mastercard' | 'wallets'>;
  min_amount?: number;              // EGP; Flash only
  payment_window_minutes: number;
  description?: string;
}

interface PaymentAction {
  type: 'redirect';
  url: string;                      // Flash payment page; also render as QR on desktop
  expires_at: ISODateTime;
}

interface OrderPayment {            // existing fields kept; new ones marked
  method: PaymentMethodCode; method_label: string;
  provider: 'flash' | null;         // new: 'flash' for gateway orders
  transfer_channel: string | null; transfer_account: object | null; proof_uploaded: boolean;
  due_at: ISODateTime | null;       // now also set for gateway orders
  card_last4: string | null;       // D38 (B6): filled only when Flash's notification carries a card number
  can_pay: boolean;                 // new: show «ادفع دلوقتي / جرّب تاني» → POST /orders/{number}/pay
  action: PaymentAction | null;     // new content: filled for an unpaid gateway order with an open Flash payment
}
```

New error codes for the catalog: `gateway_unavailable` (502, retryable), `part_cancel_not_allowed` (422), plus the `payment_method_unavailable` reasons `gateway_disabled`, `gateway_min_amount`, `nothing_due`.

New endpoints for the index: `POST /orders/{number}/pay` and `POST /orders/{number}/payment-method` (§5b, D38), owner/key, `Idempotency-Key` required.

D38 additions on `GET /payment-methods`: the gateway entry has `discount: {amount, label} | null` («خصم الدفع بالبطاقة», off the making) and every entry `fee` (COD «مصاريف التحصيل»); quote with `payment.method: "gateway"` to get `payment_discount` inside `total`.

---

## 8. UI copy (Arabic)

| Where | Text |
|---|---|
| Method name | فلاش (محفظة / كارت) |
| Method hint | ادفع بمحفظة فلاش أو أي كارت ميزة / فيزا / ماستركارد |
| After placing | الطلب اتسجّل — كمّل الدفع على فلاش |
| Pay button | ادفع بفلاش |
| QR caption | امسح الكود بتطبيق فلاش أو كاميرا الموبايل |
| Waiting | مستنيين تأكيد الدفع… متقفلش الصفحة |
| Countdown | فاضل {mm:ss} على انتهاء مهلة الدفع |
| Paid | تم الدفع ✓ — الطلب اتأكد |
| Failed | الدفع منجحش |
| Retry button | جرّب تاني |
| No link yet | ادفع دلوقتي |
| Gateway down | فلاش مش متاح دلوقتي، جرّب كمان شوية |
| Expired | انتهت مهلة الدفع والطلب اتلغى — مفيش أي مبلغ اتخصم |
| Min amount | أقل مبلغ للدفع بفلاش ٥ جنيه |

---

## 9. Testing on staging

Once the backend is on staging, Flash's sandbox accepts these **test** values (provided by Flash for testing only):

- Card: `5123456789012346`, expiry `01/39`, CVV `123`
- Wallet: `01010101010`, MPIN `123456`, OTP `123456`

Cases to check:
1. Pay with the test card, and the order page turns «تم الدفع» within a few seconds without a manual refresh.
2. Pay from the QR on desktop with the phone, and the desktop tab updates by itself.
3. Close the Flash tab without paying. «جرّب تاني» opens a new link, and the old one no longer works.
4. Let the window run out. The order becomes `expired` and the link stops working.
5. Cancel before paying. The order becomes `cancelled` and nothing is charged.
6. Guest checkout. Polling works with `X-Order-Access` after a page reload (key from localStorage).
7. Multi-store cart. One payment covers the whole order, and there are no per-store cancel buttons while unpaid.
8. Amount due under 5 EGP (with store credit). Flash is disabled with the minimum-amount message.

---

## 10. Frontend checklist

- [ ] Payment methods: render `gateway` with Flash logo and `brands`; respect `available`, `unavailable_reason`, `min_amount` vs `quote.amount_due`.
- [ ] Place order with `payment.method = "gateway"`. Store the guest `access_key`.
- [ ] Open `payment.action.url` in a new tab, with a pop-up-blocked fallback button. QR + countdown on desktop.
- [ ] Poll `GET /orders/{number}` every 4 s while visible, and once on tab focus. Stop on paid, expired, cancelled, or failed.
- [ ] «ادفع دلوقتي» / «جرّب تاني» → `POST /orders/{number}/pay` with a new Idempotency-Key per press.
- [ ] Handle `502 gateway_unavailable` (retry same key), `409 order_state_conflict` (refresh), and the three `payment_method_unavailable` reasons.
- [ ] Order page states table (§4) including refund states.
- [ ] Hide per-part cancel on unpaid multi-store gateway orders.
- [ ] Never treat returning from Flash as paid.
