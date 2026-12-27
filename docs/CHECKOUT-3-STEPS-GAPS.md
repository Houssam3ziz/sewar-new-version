# 3-step checkout (Figma) vs the storefront API: gaps and what to do

**Source design:** Figma file `GX1IdpMTaKgjwyQnKX7RWF`, section `3415:34337` «فلو الدفع — Checkout ٣ خطوات» (12 screens + flow map).
**Checked against:** [WEB-API.md](WEB-API.md) (storefront guide), [FLASH-STOREFRONT.md](FLASH-STOREFRONT.md) (Flash contract), and the code on `dev` (`routes/ecommerce/*.php`, `app/Http/Controllers/Api/Ecommerce`, `app/Http/Requests/Ecommerce/Checkout`, `app/Services/Ecommerce/*`), 2026-12-23.

**Short answer.** Most of the flow fits the current API with **frontend-only** work: step state, client validation, mapping fields, re-quoting. Four things in the design are not in the API:

1. the COD collection fee («مصاريف التحصيل +٥٠ ج.م»);
2. the card-payment discount («خصم الدفع بالبطاقة −٢٠٠ ج.م»);
3. switching a placed Flash order to COD after a failed card («أو اختار الدفع عند الاستلام» on ف٤ب);
4. the coupon's EGP amount («كود SAWAR500 −٥٠٠ ج.م»).

Each one needs either a backend change or a design change; the owner decides which. Several screens also need **design changes** because our only online gateway, Flash, works differently from what they show: the Flash page opens in a new tab, and the storefront polls the order.

**Update 2026-12-23 (D38, branch `ckout`):** backend items B1, B2, B3, B6 and B7 are built — see **§6 Resolved**. The four missing pieces above now have API support (B1 is off until a store sets its fee / discount). B5 and B8 are not built.

Legend for resolutions: **(a)** frontend-only · **(b)** backend change · **(c)** ask the designer / owner.

---

## 1. Screen by screen

The same layout appears on every screen. The left column is «ملخص الطلب» (order summary + coupon box + «إجمالي قيمة الطلب»). The right column holds three collapsible step cards: «العميل» ١, «الشحن» ٢, «الدفع» ٣. A finished step shows a green tick, a one-line summary and «تعديل». The page head has «العودة إلى الحقيبة» and the title «الدفع».

### Shared: order summary column (all screens)

| Design element | API source |
|---|---|
| Item rows «خاتم سوليتير كلاسيك — عيار ١٨», «٩٢٬٥٣٥ ج.م», «الكمية: ١», thumbnail | `GET /cart` → `cart.lines[]`: `product.name`, `karat`, `line_total`, `qty`, `product.image` (§10.3) |
| «الإجمالي الفرعي» | No single field. Before the quote: `cart.totals.total` (goods after all discounts). See **G15** |
| «لقد وفرت — خصم على المصنعية» (−) | `totals.discount_total` (cart / quote). It mixes offer + coupon discount: see **G15** |
| «كود SAWAR500 — على المصنعية» (−٥٠٠) row (ف٣ج) | Not available as an amount: see **G14** |
| «خصم الدفع بالبطاقة — على المصنعية» (−٢٠٠) row (ف٣ب, ف٤ب) | Not in the API: see **G10** |
| «رسوم التوصيل»: «—» before shipping is chosen, «مجاناً» after | `cart.totals.shipping_fee` is always `null` (show «—»); after a method is chosen → `quote.shipping_fee` (`0` → «مجاناً») (§10.4 `POST /checkout/quote`) |
| «مصاريف التحصيل» «٠ ج.م» / «٥٠ ج.م» | Not in the API: see **G9** |
| Coupon box «قسيمة شراء أو كود خصم», input «اكتب الكود», «تفعيل» / «إزالة» | `POST /cart/coupon`, `DELETE /cart/coupon` (§10.3). Hide when `store.features.coupons` is false |
| «إجمالي قيمة الطلب» | Before the quote: `cart.totals.total`. After: `quote.total` (or `quote.amount_due` when store credit is used) |

### ف١ «العميل — البريد» (3415:34338)

- **The shopper sees:** step 1 open, with field «البريد الإلكتروني» (placeholder `name@example.com`) and helper text «هنبعتلك تأكيد الطلب وتحديثات الشحن على البريد ده». The primary button is «المتابعة للشحن». Beside it: «عندك حساب قبل كده؟» + «تسجيل الدخول». Steps 2 and 3 are collapsed.
- **API:** nothing is called on «المتابعة للشحن». The email is kept on the client and sent later as `contact.email` on `POST /orders`. It is optional on the server (`email`, ≤ 190; `PlaceOrderRequest`). On page load: `GET /store` (`features.guest_checkout`, `features.coupons`) and `GET /cart` (`can_checkout`, `issues[]`).
- Gaps: **G1**, **G2**, **G3**.

### ف١ب «البريد غلط» (3415:34463)

- Value `ahmed.hamed@mail`, red info icon, message «اكتب بريد إلكتروني صحيح — زي name@example.com».
- **API:** none. This is client-side validation only. On placement, the server's `422 errors["contact.email"]` would carry its own Arabic message; show that if it ever comes back. Flow map: «بريد غلط» ف١ → ف١ب → ف٢ (arrow «صحّح البريد وكمّل»).

### ف٢ «الشحن — فاضي» (3415:34595)

- Step 1 is collapsed to `ahmed.hamed@mail.com` + «تعديل». Step 2 «الشحن» is open with:
  - «عنوان الشحن»: «الاسم الأول» (مثال: أحمد), «الاسم الأخير» (مثال: حامد السيد), «رقم الموبايل» with a fixed «+٢٠» prefix and helper «المندوب هيكلمك عليه قبل التوصيل»;
  - «العنوان» (اسم الشارع ورقم العمارة), «شقة / دور / مبنى (اختياري)» (مثال: الدور ٣ — شقة ٧);
  - selects «المنطقة», «المدينة», «البلد» (= مصر).
- Below that is «طريقة الشحن», with the empty state «اكتب عنوان الشحن الأول عشان نعرضلك تكلفة الشحن». Button: «المتابعة للدفع».
- **API:**
  - `GET /shipping/locations` (governorates + cities, cache 24 h) fills the selects.
  - Once a governorate is chosen: `GET /shipping/methods?governorate_code=…` (also accepts `city_code`, see G5).
  - Then `POST /checkout/quote` for the fee (§10.4).
- Gaps: **G4**, **G5**, **G6**, **G8**.

### ف٢ب «حقول ناقصة» (3415:34776)

- Filled fields get a green tick. The missing ones are red, with messages «اكتب الاسم الأول», «اكتب العنوان», «اختار المنطقة». The method area is still empty. Flow map: ف٢ → ف٢ب («المتابعة وفيه حقول ناقصة») → ف٢ج («كمّل الحقول»).
- **API:** none. The server validates the address only at `POST /orders` (`422 errors["shipping.address.details"]`, …). See **G6**.

### ف٢ج «الشحن — متكمل» (3415:34998)

- All fields are ticked (المعادي / القاهرة / مصر). «طريقة الشحن» shows one radio option: «شحن مجاني» — «٢–٣ أيام عمل · بشركة شحن مؤمّنة» — «مجاناً». The summary changes «رسوم التوصيل» to «مجاناً».
- **API:** `GET /shipping/methods?governorate_code=C&city_code=C-MAADI` → `shipping_methods[]` fields `name`, `eta_text`, `insurance_text`, `fee` (0 → «مجاناً»), `available` / `unavailable_reason`. Then `POST /checkout/quote {"shipping": {"method_code", "governorate_code", "city_code"}}` → `quote.shipping_fee`, `quote.total`.
- Gaps: **G8** (pickup, multi-store, saved addresses).

### ف٣ «الدفع — عند الاستلام» (3415:35208)

- Steps 1 and 2 are collapsed with summaries: «أحمد حامد السيد», «+٢٠ ١٠٩ ٢٧٢ ٧٧١٩», the address line «… — المعادي، القاهرة», «شحن مجاني · ٢–٣ أيام عمل».
- Step 3 has two options:
  - «الدفع عند الاستلام», «بتدفع للمندوب كاش أو بالبطاقة», badge «+٥٠ ج.م» (selected);
  - «بطاقة ائتمان أو خصم» with Visa / Mastercard logos and «ادفع بالبطاقة واحصل على خصم ٢٠٠ ج.م من المصنعية».
- Then «كل المعاملات آمنة ومشفّرة», button «إنشاء الطلب» (lock icon), and the line «بالضغط على «إنشاء الطلب» انت موافق على الشروط والأحكام وسياسة الخصوصية». The summary shows «مصاريف التحصيل ٥٠ ج.م» and the total «١٣٥٬٩٢٥» (= ١٣٥٬٨٧٥ + ٥٠).
- **API:**
  - `GET /payment-methods` gives `cod`, `transfer`, `pickup`, `gateway` (Flash), each with `available`, `allowed_shipping_types`, COD `max_order_total` / `governorates`, gateway `min_amount` / `brands` / `provider`.
  - Filter by the chosen method's `type`.
  - «إنشاء الطلب» → `POST /orders` with `Idempotency-Key`, `payment.method`, `expected_total = quote.total`, `terms_accepted: true`.
- Gaps: **G9**, **G10**, **G11**, **G18**, **G20**.

### ف٣ب «الدفع — بالبطاقة» (3415:35386)

- The card option is selected. A note reads «بعد «إنشاء الطلب» هتتحول لصفحة الدفع الآمنة تكتب فيها بيانات البطاقة». The summary adds «خصم الدفع بالبطاقة −٢٠٠ ج.م», «مصاريف التحصيل ٠ ج.م», and the total «١٣٥٬٦٧٥».
- **There is no card form in the design.** The card is entered on a hosted page, which matches Flash.
- Flow map row «الدفع بالبطاقة»: ف٣ → ف٣ب → «صفحة الدفع الآمنة» → ف٥ تم الطلب (arrow «صفحة الدفع الآمنة ← الدفع نجح»).
- **API:** `POST /orders` with `"payment": {"method": "gateway"}` → 201 with `payment.action.url` → Flash page in a **new tab** + polling `GET /orders/{number}` (FLASH-STOREFRONT §3–4).
- Gaps: **G10**, **G11**, **G12**.

### ف٣ج «كود الخصم اتفعّل» (3415:35578)

- The input shows `SAWAR500` with a tick, and the button becomes «إزالة». Message: «الكود اتفعّل — خصم ٥٠٠ ج.م على المصنعية». A new summary row reads «كود SAWAR500 — على المصنعية −٥٠٠ ج.م». Total «١٣٥٬٤٢٥».
- **API:** `POST /cart/coupon {"code": "SAWAR500"}` → `cart.coupon {code, making_discount_pct, free_shipping, description}` and new `cart.totals`. Then re-call `POST /checkout/quote` (the summary on step 3 comes from the quote). «إزالة» → `DELETE /cart/coupon`, then re-quote.
- Gap: **G14** (no EGP amount), **G15**.

### ف٣د «كود الخصم غلط» (3415:35768)

- The input shows `SAWAR50` in red, with «الكود ده مش صالح أو انتهى». The button stays «تفعيل». Flow map row «كود الخصم»: ف٣ → ف٣ج / ف٣د → ف٣ (arrows «فعّل كود خصم صحيح», «كتب كود غلط»).
- **API:** `422 coupon_invalid` (one answer for unknown / expired / used up / switched off). The other codes, `coupon_min_subtotal` (`min_subtotal`), `coupon_min_weight` (`min_weight_grams`), `coupon_usage_limit` and `coupon_not_applicable`, need their own messages: show `error.message`. There is also `429 rate_limited` (20 tries / 10 min).
- Design note: this frame contains a stray raster «image 2» (3466:47653) that duplicates the whole screen below it (frame height 2252). It is a leftover and should be deleted (**G22**).

### ف٤ «جاري إنشاء الطلب» (3415:35954)

- COD is selected and the button reads «جاري إنشاء الطلب…» with a spinner (disabled). Flow map: «الدفع عند الاستلام ← إنشاء الطلب».
- **API:** the in-flight `POST /orders`. Generate one `Idempotency-Key` per press. Resend the **same** key + body on a network error / `503 retry_same_request` / `409 idempotency_request_in_progress` (§11.4 steps 6–7). Error states are not designed: **G17**.

### ف٤ب «البطاقة اترفضت» (3415:36126)

- The checkout is back on step 3 with the card selected. A red banner reads «البنك رفض البطاقة ومفيش أي فلوس اتخصمت» / «جرّب بطاقة تانية، أو اختار الدفع عند الاستلام.». The «صفحة الدفع» note, «إنشاء الطلب» and the card discount row are still there.
- Flow map row «البطاقة اترفضت»: ف٣ب → ف٤ب → «بطاقة تانية ← صفحة الدفع / عند الاستلام ← ف٤» (arrows «البنك رفض البطاقة», «غيّر للدفع عند الاستلام»).
- **API reality:** by the time a payment fails, **the order already exists** (`pending_payment`, the cart converted). Pressing «إنشاء الطلب» again would answer `409 cart_already_ordered`. See **G13**.

### تم الطلب — Order Confirmed (3418:5055), = «ف٥ تم الطلب» in the map

- Tick illustration, «تم استلام طلبك», «بعتنالك تأكيد على الموبايل. هنجهّز القطع ونتواصل معاك قبل الشحن.».
- Meta strip: «رقم الطلب» `ZT-10428` · «طريقة الدفع» «بطاقة تنتهي بـ ٩٩٠١» · «التوصيل المتوقع» «خلال ٢–٣ أيام عمل».
- Card «ملخص الطلب»: items, each with name, «عيار ٢١ — ١٨٫٦ جم», price and image. Then «الإجمالي المدفوع» with the line «ذهب ٤٢٢٬٣٨٢ + مصنعية ٤٢٬٢٥٨ − خصم ٦٬٣٣٩».
- Card «عنوان الشحن»: «سمر عبد الله · ٠١٠ ٢٢٤٤ ٧٧٨٩», «القاهرة — مدينة نصر — شارع عباس العقاد — عمارة ١٢ — الدور ٣ — شقة ٧».
- Buttons «تتبع الطلب», «تحميل الفاتورة», «تسوّق تاني».
- **API:** the `POST /orders` 201 body (or `GET /orders/{number}` with bearer / `X-Order-Access`):

| Shown | Order field |
|---|---|
| رقم الطلب | `order.number` (format is `WEB-1042`, not `ZT-…`) |
| طريقة الدفع | `payment.method_label`; «بطاقة تنتهي بـ …» needs `payment.card_last4`, which is **always `null` today** (G16) |
| التوصيل المتوقع | `shipping.eta_text` (pickup: `shipping.pickup_location`) |
| Item name / karat / grams / price / image | `lines[].name`, `karat`, `gross_grams`, `line_total`, `image` |
| ذهب + مصنعية − خصم | `totals.gold_subtotal`, `totals.making_subtotal`, `totals.discount_total` (+ `stones_subtotal`, `shipping_fee` when non-zero) |
| الإجمالي | `totals.total`; what is still to pay = `totals.amount_due` |
| عنوان الشحن | `shipping.address.recipient_name`, `recipient_phone`, `governorate`, `city`, `details`, `landmark` |
| تحميل الفاتورة | open `receipt_url` in a new tab (signed, 24 h; re-read the order for a fresh one) |
| تتبع الطلب | the order page `GET /orders/{number}` (guest: stored `access_key`); without the key, `POST /orders/track` |
| تسوّق تاني | route to home; nothing to call |

- Gaps: **G3**, **G16**.

### Flow map «خريطة الفلو — الدفع» (3416:35066) + arrows (3416:35065)

| Row | Path in the design | Covered by |
|---|---|---|
| المسار الأساسي | ف١ العميل → ف٢ الشحن → ف٢ج → ف٣ الدفع → ف٤ إنشاء الطلب → ف٥ تم الطلب | §11.4 |
| بريد غلط | ف١ → ف١ب → ف٢ | client validation (G1) |
| حقول ناقصة | ف٢ → ف٢ب → ف٢ج | client validation (G6) |
| كود الخصم | ف٣ → ف٣ج / ف٣د → ف٣ | `/cart/coupon` (G14) |
| الدفع بالبطاقة | ف٣ → ف٣ب → صفحة الدفع الآمنة → ف٥ | Flash new tab + polling (G12); there is **no** return redirect |
| البطاقة اترفضت | ف٣ب → ف٤ب → بطاقة تانية ← صفحة الدفع / عند الاستلام ← ف٤ | `/orders/{number}/pay`; switching to COD is **missing** (G13) |
| تعديل خطوة خلصت | أي خطوة ✓ → زرار «تعديل» → تتفتح تاني والباقي يتقفل | client state (G7) |
| عندك حساب | ف١ → «تسجيل الدخول» → صفحة الدخول → ترجع على ف٢ والبريد متكمل | `/auth/login` with phone, not email (G2) |

---

## 2. Gaps and resolutions

### G1 — Email-first step 1 · (a), optional (c)

The design's step 1 asks only for an email. The API has no customer step: `contact` is sent once on `POST /orders` (`name` and `phone` required, `email` optional).

- **Frontend:** keep the email in checkout state and validate the format on the client (the ف١ب message). Send it as `contact.email` on `POST /orders`.
- Before showing step 1, read `store.features.guest_checkout`. If it is `false` and there is no bearer, step 1 must be the login (`401 unauthenticated` otherwise).
- **Signed-in shopper:** pre-fill from `GET /me` (`customer.email`). Because `email` can be `null`, keep step 1 open (still editable) in that case. Otherwise mark it done.
- **(c) optional:** the server treats email as optional. If the owner wants email mandatory, the frontend can enforce it; no backend change is needed.

### G2 — «عندك حساب قبل كده؟» / login returns with the email filled · (a) + (c)

The design implies an email account. Our accounts are **phone + password** (`POST /auth/login {phone, password, remember}`); there is no email login and no "does this email have an account?" endpoint. Such an endpoint should not be added, because it would let anyone probe which emails have accounts.

- **Frontend:** «تسجيل الدخول» opens the login page with return-to-checkout. Send `X-Cart-Token` with login so the guest cart merges (§11.6). Drop the cart token when `cart` comes back.
- On return, pre-fill step 1 from `customer.email` (when not null) and step 2 from `customer.name`, `customer.phone` and the default address (`GET /me/addresses`). Then land on ف٢ as the map says.
- **(c)** Tell the designer that the login page is phone + password («رقم الموبايل» + «كلمة المرور»), and that «نسيت كلمة المرور؟» opens WhatsApp (§10.7).

### G3 — Copy promises messages we don't send · (c) (or (b), large)

- ف١ says «هنبعتلك تأكيد الطلب وتحديثات الشحن على البريد ده». The backend sends **no** emails to shoppers: `contact_email` is only stored and shown to staff.
- The confirmation page says «بعتنالك تأكيد على الموبايل». No SMS is sent (OTP / SMS are not in v1, §15). COD orders are `awaiting_confirmation` and staff **call** the shopper.

**Recommended (c):** change the copy.

- ف١ helper: «هنستخدمه لو احتجنا نتواصل معاك بخصوص الطلب».
- Confirmation by method:
  - COD / pickup: «هنكلمك على الموبايل نأكد الطلب قبل التجهيز»;
  - Flash paid: «تم الدفع ✓ — الطلب اتأكد»;
  - transfer: «حوّل المبلغ وارفع الإيصال».

The alternative **(b)** is to build shopper emails (order placed / confirmed / shipped / delivered to `contact.email`). That is a separate project (mail transport, templates, opt-out), proposed as backend item B5 only if the owner wants it.

### G4 — First name / last name · (a)

The API has one `contact.name` (3–150) and an optional `shipping.address.recipient_name`.

- **Frontend:** `contact.name = (first + ' ' + last).trim()`. Validate each part as non-empty, and the joined name as ≥ 3 characters.
- Phone field with the fixed «+٢٠»: send `"+20" + digits`, or `"0" + digits`. Both are accepted and returned as `01XXXXXXXXX` (§4). Validate as an Egyptian mobile on the client (10 digits starting with 1 after +20).
- The design shows the phone in Arabic-Indic digits; see G19.

### G5 — Address fields vs the address model · (a), (c) for the «المنطقة» rule, optional config

| Design field | API field | Notes |
|---|---|---|
| «البلد» = مصر | — | Egypt only: render it fixed / disabled |
| «المدينة» (e.g. القاهرة) | `shipping.address.governorate_code` | from `GET /shipping/locations` → `governorates[]` (27). Disable `served: false` entries for door methods |
| «المنطقة» (e.g. المعادي) | `shipping.address.city_code` | `cities[]` exist **only for Cairo (9), Giza (6), Alexandria (6)**; elsewhere there is no list and `city_code` must be omitted |
| «العنوان» (street + building) | `shipping.address.details` | server rule: **10–500 chars**. «اكتب العنوان» covers empty only; add a min-length message |
| «شقة / دور / مبنى (اختياري)» | — (no field) | append to `details`: `details = street + ' — ' + unit`. The confirmation design already shows it as one string («عمارة ١٢ — الدور ٣ — شقة ٧») |
| — | `shipping.address.landmark` | optional, ≤ 190; not in the design (could be «علامة مميزة (اختياري)») |

- `GET /shipping/methods` and `POST /checkout/quote` also accept `city_code` (zones can price a city apart from its governorate: `ShippingMethodsRequest`, `QuoteRequest`). WEB-API.md §10.4 doesn't list it yet. Send it.
- **(c)** The design makes «المنطقة» required («اختار المنطقة»). For governorates without a city list it must be hidden or optional; otherwise the shopper is stuck. For Cairo / Giza / Alex areas missing from the short list, offer «منطقة تانية» and ask for it inside «العنوان».
- Optional backend B8: extend `config/ecommerce/egypt_locations.php` with more areas (config only).

### G6 — Per-step validation («المتابعة للشحن», «المتابعة للدفع») · (a)

There is no "validate this step" endpoint. Only `POST /orders` validates contact + address.

- **Frontend:** mirror the server rules on the client:
  - `contact.name` 3–150;
  - mobile format;
  - email format;
  - `governorate_code` in the list;
  - `city_code` belongs to the governorate;
  - `details` 10–500;
  - landmark ≤ 190.
- On «المتابعة للدفع», call `POST /checkout/quote`. This validates the shipping part server-side: `422 shipping_not_available`, `cart_has_issues`, `cart_empty`. Only open step 3 on a 200.
- If `POST /orders` later returns `422 errors{}` for `contact.*` / `shipping.address.*`, reopen the step that owns the field and show `errors[field][0]` under it.
- No backend change is needed. A `POST /checkout/validate` would only duplicate these rules.

### G7 — Saving partial checkout / «تعديل» on a finished step · (a)

There is no server-side checkout draft, and none is needed.

- Keep the step state in memory, plus `sessionStorage` (email, names, address, chosen method, chosen payment) so a reload does not lose it. Guests get no saved address on the server.
- «تعديل» re-opens that step and collapses the others (map row «تعديل خطوة خلصت»). Any change to governorate / city / method / credit invalidates the quote: re-call `POST /checkout/quote` before step 3 is usable again.
- The 15-minute price lock runs across all steps. Show its countdown and handle renewal (§11.3; see G17).

### G8 — Shipping step only designs "door + one method" · (c) + (a)

The design has no state for:

1. **Pickup methods** (`type: "pickup"`, `pickup_location {name, address, hours}`). A pickup choice needs no address, so the address form should not block it. Today the empty state says «اكتب عنوان الشحن الأول…».
2. **Several methods**: the design shows one «شحن مجاني» radio. With several, each should show `name`, `eta_text`, `insurance_text` and the fee or «مجاناً».
3. **`available: false`** methods with `unavailable_reason` (governorate not served).
4. **Multi-store carts** (organization storefronts): `cart.parts.length > 1` needs **one method picker per store** and `shipping.parts[]` in the quote / order (§10.4 «Multi-store carts»).
5. **Signed-in shoppers' saved addresses**: a picker from `GET /me/addresses` → `shipping.address_id`, plus a «احفظ العنوان» checkbox → `shipping.save_address`.

**(c)** Ask the designer for:

- method cards above (or beside) the address form, with pickup shown even before an address is entered;
- a per-store grouping variant;
- a saved-address picker variant.

**(a)** Until then, the frontend renders these with the existing option-card component.

### G9 — «مصاريف التحصيل» COD fee (+٥٠ ج.م) · (b) or (c)

The API has **no** payment-method fee. `GET /payment-methods` `cod` has no fee, `quote` has no payment input, and Order `totals` has no fee field. Totals are server-only: the client must never add the 50 itself and send `expected_total`, or the order is refused with `409 price_changed`.

- **Owner decision:** keep a COD fee or not.
  - If **no**: (c) remove the «+٥٠ ج.م» badge and the «مصاريف التحصيل» row from the design.
  - If **yes**: backend item **B1**.

### G10 — «خصم الدفع بالبطاقة» card discount (−٢٠٠ ج.م on making) · (b) or (c)

Same situation as G9: there is no payment-method-dependent price. Coupons discount making, but they are typed codes, not tied to the payment method.

- In our setup, "card" means the Flash `gateway` method: wallet **or** card. A "card" discount would also apply to Flash wallet payments.
- **Owner decision:** if kept, implement it with G9 in backend item **B1**. Otherwise (c) remove «ادفع بالبطاقة واحصل على خصم ٢٠٠ ج.م من المصنعية» and the summary row.

### G11 — Payment options in the design don't match `GET /payment-methods` · (c) + (a)

The design shows only «الدفع عند الاستلام» and «بطاقة ائتمان أو خصم» (Visa / Mastercard). The API can return four methods, and the frontend must render whatever comes back, filtered by `allowed_shipping_types` of the chosen shipping `type`:

- `cod`: name «الدفع عند الاستلام». Its description is «ادفع كاش للمندوب وقت الاستلام»; the design's «…أو بالبطاقة» promises card-on-delivery, which the API does not state, so use the API `description`.
  - Limits: `max_order_total` (e.g. 50 000) and `governorates`. The design's order (١٣٥٬٩٢٥) would be **over** a 50 000 COD limit, so COD needs a disabled state with a reason («الدفع عند الاستلام متاح لحد X ج.م»). Placement otherwise fails with `422 payment_method_unavailable`, `reason: cod_max_order_total` / `cod_governorate`.
- `transfer` (InstaPay / Vodafone Cash / bank): needs a **channel picker** (`channels[]` → `payment.transfer_channel`, else `422 transfer_channel_required`) and, after placing, the transfer + proof-upload flow (§11.7). Not designed.
- `pickup` (pay at the showroom): only with pickup shipping. Not designed.
- `gateway` (Flash):
  - the name is «فلاش (محفظة / كارت)», not «بطاقة ائتمان أو خصم»;
  - logos come from `brands` in order (`flash`, `meeza`, `visa`, `mastercard`), so Meeza and the Flash wallet must appear;
  - disabled states:
    - `available: false` + `unavailable_reason`;
    - `quote.amount_due < min_amount` → «أقل مبلغ للدفع بفلاش ٥ جنيه»;
    - a non-Flash `provider` (paymob / fawry / kashier) → «قريباً».
  - Show «عندك ٣٠ دقيقة تدفع» from `payment_window_minutes`.

**(c)** Ask for option-card variants: transfer with channel picker, pay at pickup, disabled-with-reason, and the Flash tile with wallet + Meeza logos and the wallet wording.

### G12 — Card entry and "redirect to the secure page" vs Flash · (a) + small (c)

**Good news:** ف٣ب has **no** in-page card form. The card is typed on «صفحة الدفع الآمنة», which is exactly Flash's hosted page. Do **not** build card fields: we never collect card data (§12 «Flash tile»).

**What differs:** Flash **does not redirect back** (FLASH-STOREFRONT §1, §4). The design's «هتتحول لصفحة الدفع» and the map's «صفحة الدفع الآمنة ← الدفع نجح → ف٥» assume a return.

Map it like this:

1. «إنشاء الطلب» → `POST /orders` `{"payment": {"method": "gateway"}}` (Idempotency-Key) → 201.
2. Store the guest `access_key` at once. Drop the cart token. Route the storefront tab to the order page `/orders/{number}`.
3. If `payment.action.type === "redirect"`: `window.open(action.url, '_blank', 'noopener')`. If the pop-up is blocked, show a big «ادفع بفلاش» button. On desktop, also show `action.url` as a QR code («امسح الكود بتطبيق فلاش أو كاميرا الموبايل») and a countdown to `action.expires_at` («فاضل {mm:ss} على انتهاء مهلة الدفع»).
4. If `payment.action === null` and `can_pay: true`, show «ادفع دلوقتي» → `POST /orders/{number}/pay` (new Idempotency-Key per press) → a fresh `action`.
5. Poll `GET /orders/{number}` every **4 s** while the tab is visible, plus once on `visibilitychange`. Stop on:
   - `payment_status: "paid"` → show **ف٥** («تم الدفع ✓ — الطلب اتأكد»);
   - `status: "expired"` / `"cancelled"` → «انتهت مهلة الدفع والطلب اتلغى — مفيش أي مبلغ اتخصم»;
   - `payment_status: "failed"` → the ف٤ب state (G13).
6. Never treat the return from the Flash tab as paid.

**(c)** The design needs one new screen, «مستنيين تأكيد الدفع… متقفلش الصفحة», with the Flash button, QR, countdown and spinner. That is the step between ف٤ and ف٥ for gateway orders. Also change the ف٣ب note to «بعد «إنشاء الطلب» هتتفتح صفحة دفع فلاش الآمنة في تاب جديد، وهنأكدلك الدفع هنا أول ما يتم».

### G13 — «البطاقة اترفضت» (ف٤ب): retry vs switch to COD · (a) for retry, (b) or (c) for switching

The design shows the checkout again with «إنشاء الطلب». In our flow the order **already exists**: `pending_payment`, the pieces held until `payment.due_at` (30 min), and the cart converted.

- **Retry with another card — (a).** Show the ف٤ب banner on the order page (or a checkout-styled order page) when `payment_status === "failed"` and `can_pay: true`.
  - Replace «إنشاء الطلب» with **«جرّب تاني»** → `POST /orders/{number}/pay` (new Idempotency-Key per press; same key on network retry). This gives a fresh `payment.action.url`; open it as in G12.
  - `502 gateway_unavailable` → «فلاش مش متاح دلوقتي، جرّب كمان شوية» (retry with the same key).
  - `409 order_state_conflict` → re-read the order.
- **Banner wording — (c).** The API only reports `payment_status: "failed"` (internally `failure_code: gateway_failed`). It cannot tell a bank decline from a wallet failure or a timeout. Use «الدفع منجحش ومفيش أي فلوس اتخصمت» / «جرّب تاني، أو …» instead of «البنك رفض البطاقة».
  - The shopper may also simply close the Flash tab without paying. Then nothing fails: the order stays `unpaid` until `due_at`. The design needs an «لسه مدفعتش؟ افتح صفحة الدفع تاني» state (same «جرّب تاني» call).
- **«أو اختار الدفع عند الاستلام» — not possible today.** There is no endpoint to change a placed order's payment method. The only path is `POST /orders/{number}/cancel` (releases the pieces) and then rebuilding the cart from scratch, which is not acceptable UX.
  - Either **(b) backend item B3** (switch a pending gateway order to COD / transfer / pickup), **or (c)** drop that half of the message and of the map row («عند الاستلام ← ف٤»), leaving «جرّب تاني» + «إلغاء الطلب» (`can_cancel`).

### G14 — Coupon states: EGP amount, removal, later drops · (a) + small (b)

- **Covered by the API:**
  - apply: `POST /cart/coupon`;
  - remove («إزالة»): `DELETE /cart/coupon`;
  - error: `422 coupon_invalid` → «الكود ده مش صالح أو انتهى»; other codes → show `error.message`;
  - after either call, **re-quote** when a shipping method is already chosen.
  - Hide the box when `features.coupons` is false, and disable «تفعيل» while the request is in flight (rate limits).
- **Missing:**
  - The **amount** in «الكود اتفعّل — خصم ٥٠٠ ج.م على المصنعية» and the row «كود SAWAR500 −٥٠٠ ج.م». `cart.coupon` has only `code`, `making_discount_pct`, `free_shipping` and `description`. A fixed-amount coupon is shown as a percentage of making; the auto description is «خصم X٪ على المصنعية» unless staff typed one. The coupon's money is mixed into `totals.discount_total` with offer discounts.
  - **Frontend for now (a):** success text = `cart.coupon.description`, and no separate coupon row (fold it into «لقد وفرت»).
  - **Backend B2** adds the amount.
- **Not designed — (c) + (a):**
  - the coupon being dropped later (`cart.issues[]` `{line_id: null, code: "coupon_removed"}`, or `409 price_changed` with `reasons: ["coupon_removed"]`): show «الكود اتشال: …» and the new total;
  - free-shipping coupons (`coupon.free_shipping: true`, not yet in WEB-API.md's Cart type);
  - the min-subtotal / min-weight messages.

### G15 — Summary figures «الإجمالي الفرعي» / «لقد وفرت» · (a) now, (b) B2 for exact rows

- In the design, «الإجمالي الفرعي» (١٣٥٬٨٧٥) already **equals** the total before shipping and payment adjustments. «لقد وفرت» is informational, and coupon / card / COD rows then move the total.
- The API gives `gold_subtotal`, `making_subtotal`, `stones_subtotal`, `discount_total` (offer + coupon together), `shipping_fee` and `total` (+ `credit_applied`, `amount_due` on the quote).
- **(a)** Display-only mapping:
  - «الإجمالي الفرعي» = `totals.total` (cart) or `quote.total − quote.shipping_fee`;
  - «لقد وفرت» = `discount_total`;
  - «رسوم التوصيل» = `quote.shipping_fee`;
  - «إجمالي قيمة الطلب» = `quote.total` (`amount_due` with credit).
  - Never compute a figure you send back; `expected_total` is always `quote.total`.
- To show «لقد وفرت» and the coupon row separately, as designed, **B2** splits `discount_total` into `offer_discount` + `coupon_discount`.

### G16 — Order-confirmed page data · (a) + (c), small optional (b)

| Design | Status |
|---|---|
| «طريقة الدفع: بطاقة تنتهي بـ ٩٩٠١» | `payment.card_last4` is declared but **always `null`**: `OrderPresenter` hard-codes `'card_last4' => null`, and the Flash webhook parser passes no card digits. **(a)** Show `payment.method_label` («فلاش (محفظة / كارت)», «الدفع عند الاستلام», «تحويل — انستا باي»…), and «بطاقة تنتهي بـ X» only when `card_last4` is non-null. Optional **B6** |
| «الإجمالي المدفوع» | Correct only for a **paid** Flash order. **(c)** Label by state: COD / pickup → «المطلوب عند الاستلام» (`totals.amount_due`); transfer → «المطلوب تحويله» + account + `due_at` + «ارفع إيصال التحويل»; Flash paid → «الإجمالي المدفوع» |
| «تم استلام طلبك» for every method | Flash orders reach ف٥ only once `payment_status === "paid"` (G12). COD / pickup are `awaiting_confirmation`; transfer is `pending_payment`. **(c)** Copy / variant per method (see G3); transfer needs its own confirmation variant (§11.4 step 12, §11.7) |
| Order number `ZT-10428` | Real format `WEB-1042`; render `order.number` in `<bdi>` |
| Item line «عيار ٢١ — ١٨٫٦ جم» | `karat` + `gross_grams` (use `net_grams` if «صافي» is meant) |
| Address card | `shipping.address` (door). Pickup orders: show `shipping.pickup_location` instead (not designed) |
| Multi-store orders | `parts[]` per store (status, shipping, pickup) — not designed; show a simple per-store list (c) |
| «تتبع الطلب» / «تحميل الفاتورة» / «تسوّق تاني» | All covered (see the table in §1) |

Everything else on the page is in the Order object.

### G17 — Checkout error / race states not designed · (c) + (a)

These states are not designed. Each has a defined API answer (§5, §11.4):

- **Price lock:**
  - the 15-minute countdown «السعر مثبت ١٥ دقيقة» from `cart.lock` / `quote.lock` with `server_time` offset;
  - on renewal, «الأسعار اتحدّثت» with `repriced.previous_total → new_total`.
- **`409 price_lock_expired`:** replace the cart with `error.cart`, re-quote, confirm again with a **new** key.
- **`409 price_changed`:** show `error.quote.total` and the `reasons` (`coupon_removed`, `shipping_changed`, `product_changed`), confirm again with `expected_total = error.quote.total` and a new key.
- **`409 item_unavailable` / `item_held`:** show `error.items`, send the shopper back to the bag.
- **`422 cart_has_issues`, `cart_empty`, `too_many_open_orders`:** show the message (+ WhatsApp `support_whatsapp`).
- **`409 cart_already_ordered`:** go to `order_number`.
- **`401 unauthenticated`:** either guest checkout is off, or the token is bad.

**(c)** Ask for one generic inline alert pattern in the step-3 card (like the ف٤ب banner), plus a lock-countdown chip near «إجمالي قيمة الطلب».

### G18 — Store credit not designed · (c) + (a)

Signed-in customers can have store credit (`quote.credit.available > 0`). The UI should offer «استخدم رصيدك (X ج.م)» → `use_credit: true` on the quote, and `expected_credit` on the order. The summary then shows `credit_applied` and `amount_due`. Not in the design; ask for a toggle row in step 3 or the summary.

### G19 — Digits · (a)

The design uses Arabic-Indic digits (٩٢٬٥٣٥, ١٠٩ ٢٧٢ ٧٧١٩). House style (D17, §12) is **Western digits** for prices, weights, phones and order numbers: `Intl.NumberFormat('ar-EG-u-nu-latn')`. The frontend follows §12; tell the designer.

### G20 — Terms consent · (a)

The design uses implied consent («بالضغط على «إنشاء الطلب» انت موافق على …»). The API requires `terms_accepted: true` (`422 terms_not_accepted` otherwise). Send `true` on the press. Link «الشروط والأحكام» / «سياسة الخصوصية» to `/pages/{slug}` from `store.policies`. If the owner wants an explicit checkbox, that is a design choice only.

### G21 — Header item «حاسبة الميزانية» · (a)

It appears in the header nav on every frame. `features.budget_calculator` is always `false` in v1 (§15): hide it.

### G22 — Figma cleanup · (c)

ف٣د (3415:35768) contains a pasted full-screen raster «image 2» (3466:47653) under the real screen. Delete it so the frame is 1126 px tall like its siblings.

---

## 3. Frontend checklist (priority order)

1. **Flash mapping (G12, G13):**
   - `payment.method = "gateway"`, store `access_key`, drop the cart token;
   - open `action.url` in a new tab, with a blocked-pop-up button, QR + countdown on desktop;
   - poll `GET /orders/{number}` every 4 s and on tab focus;
   - stop on paid / failed / expired / cancelled;
   - «جرّب تاني» / «ادفع دلوقتي» → `POST /orders/{number}/pay` with a new key per press;
   - handle `502 gateway_unavailable` (same key) and `409 order_state_conflict`.
   - Never build card fields.
2. **Payment options from `GET /payment-methods` (G11):**
   - all four methods, filtered by shipping `type`;
   - COD limits (`max_order_total`, `governorates`);
   - Flash `available`, `min_amount` vs `quote.amount_due`, `brands` logos;
   - transfer channel picker + proof flow;
   - pickup-pay.
   - Hide the COD fee badge and card discount until B1 exists or the owner drops them (G9, G10).
3. **Placement robustness (G17):**
   - one Idempotency-Key per press, same key on retries;
   - `price_lock_expired` / `price_changed` (new key), `item_unavailable` / `item_held`, `cart_already_ordered`, `cart_has_issues`, `too_many_open_orders`;
   - lock countdown + «الأسعار اتحدّثت».
4. **Step 2 mapping (G4, G5, G6):**
   - first + last → `contact.name`;
   - «+٢٠» phone → `+20…`;
   - المدينة → `governorate_code`;
   - المنطقة → `city_code` (only C / GZ / ALX, else hidden or optional);
   - العنوان + شقة → `details` (10–500);
   - client validation mirroring the server rules;
   - `POST /checkout/quote` (with `city_code`) on «المتابعة للدفع».
5. **Shipping methods (G8):**
   - list from `GET /shipping/methods`, including pickup (no address needed) and unavailable ones;
   - per-store pickers + `shipping.parts[]` for multi-store carts;
   - saved addresses (`address_id`, `save_address`) for signed-in shoppers.
6. **Step 1 + login (G1, G2):**
   - email kept client-side → `contact.email`;
   - honour `features.guest_checkout`;
   - «تسجيل الدخول» = phone + password with `X-Cart-Token` merge;
   - pre-fill from `GET /me` + `GET /me/addresses` and land on step 2.
7. **Coupon + summary (G14, G15):**
   - apply / remove + re-quote;
   - error by `error.code`;
   - success text from `coupon.description`;
   - `coupon_removed` handling;
   - summary rows from cart / quote fields only.
8. **Confirmation page (G16):**
   - per-method variants (COD / pickup awaiting a call, transfer with account + proof, Flash paid);
   - `method_label` fallback for `card_last4`;
   - `receipt_url` in a new tab;
   - `parts[]` for multi-store orders.
9. **Step state (G7):** «تعديل» reopens one step; any shipping / credit change invalidates the quote; persist drafts in `sessionStorage`.
10. **Polish (G18–G21):** store-credit toggle, Western digits, `terms_accepted: true` with policy links, hide «حاسبة الميزانية».

## 4. Design questions for the designer / owner

1. COD fee «مصاريف التحصيل» and the card discount «خصم الدفع بالبطاقة»: keep them (needs backend B1) or remove them (G9, G10)?
2. ف٤ب «أو اختار الدفع عند الاستلام»: build the switch (B3), or show only «جرّب تاني» + «إلغاء الطلب» (G13)? Reword the banner to the generic «الدفع منجحش…».
3. Add the «مستنيين تأكيد الدفع» screen (Flash tab, QR, countdown) between ف٤ and ف٥. Reword the ف٣ب note to "a new tab" (G12).
4. The online option is Flash: name «فلاش (محفظة / كارت)», logos Flash / Meeza / Visa / Mastercard, plus disabled states (G11).
5. Variants for transfer (channel picker), pay-at-pickup, pickup shipping, per-store shipping, saved addresses, store credit (G8, G11, G18).
6. Copy: no email / SMS is sent (G3). Login is by phone (G2). «المنطقة» is optional outside Cairo / Giza / Alex (G5). Use Western digits (G19).
7. Confirmation-page variants per payment method; «الإجمالي المدفوع» only for paid (G16).
8. Generic checkout alert + price-lock chip (G17). Delete the stray image in ف٣د (G22).

## 5. Proposed backend changes

Only B1 and B3 change behaviour, and both depend on owner decisions. B2, B6 and B7 are additive. B5 is optional and large. B8 is config only.

- **B1 — Payment-method price adjustments** (only if the owner keeps the COD fee and card discount; G9, G10).
  - **Settings:** per store, `payments.cod.fee` (EGP, default 0) and `payments.gateway.making_discount` (EGP, or % of making; default 0).
  - **`GET /payment-methods`:** each method gains `fee: Money` and `discount: {amount: Money, label: string} | null` (additive).
  - **`POST /checkout/quote`:** accepts optional `payment.method`. The `Quote` gains `payment_fee: Money` and `payment_discount: Money`, both included in `total` / `amount_due`. Without `payment.method` both are 0, as today.
  - **`POST /orders`:** applies the same figures to the chosen `payment.method`. They are part of the total compared with `expected_total` (`409 price_changed`, new reason `payment_changed`).
  - **Order `totals`:** gains `payment_fee` and `payment_discount`. The discount is booked on making, so it lowers `making` like a coupon (respecting the making-only rule).
  - **Errors:** unchanged.
- **B2 — Discount breakdown** (G14, G15). Additive:
  - `cart.coupon.discount_amount: Money`;
  - `offer_discount: Money` and `coupon_discount: Money` (summing to `discount_total`) on cart `totals`, `quote`, and Order `totals`.
- **B3 — `POST /orders/{number}/payment-method`** (switch a failed / unpaid Flash order; G13).
  - **Auth:** owner / key; `Idempotency-Key` required.
  - **Body:** `{"method": "cod" | "transfer" | "pickup", "transfer_channel"?: "instaPay" | "vodafoneCash" | "bank", "expected_total"?: number}`.
  - **Allowed when:** `payment.method = gateway`, `status = pending_payment`, `payment_status` ∈ `unpaid` / `failed`, and before `due_at`.
  - **What it does:**
    - first re-checks Flash: if paid → `409 order_state_conflict`;
    - cancels the open Flash session;
    - applies the normal method rules: `422 payment_method_unavailable` (`cod_max_order_total` / `cod_governorate` / shipping-type combination), `transfer_channel_required`;
    - moves the order to `awaiting_confirmation` (COD / pickup; hold = the method's window from now) or keeps `pending_payment` with a 48 h `due_at` (transfer).
  - **Pricing:** if B1 changes the total, then `409 price_changed` with `quote` unless `expected_total` matches.
  - **Response:** `200 {"order": Order}`. Errors: `409 order_state_conflict`, `404 order_not_found`, `429` (`ecommerce-checkout`).
- **B5 — Shopper emails** (only if the owner keeps the «هنبعتلك … على البريد» promise; G3). Send order placed / confirmed / shipped / ready-for-pickup / delivered / cancelled emails to `contact_email`; no API change.
- **B6 — `payment.card_last4`** (G16).
  - Make `OrderPresenter` read `card_last4` from the paid `EcommercePayment` instead of hard-coding `null`.
  - Parse the masked card from Flash's callback / status response if Flash provides one (check Flash's payload).
- **B7 — Docs only.** Add to WEB-API.md:
  - `city_code` on `GET /shipping/methods` and `POST /checkout/quote`;
  - `cart.coupon.free_shipping`;
  - `cart.parts[]`, already in the TS type, in the cart example.
- **B8 — Optional config.** More areas in `config/ecommerce/egypt_locations.php` (today: Cairo 9, Giza 6, Alexandria 6; other governorates none) so «المنطقة» can be a real list (G5).

**Not proposed (deliberately):**

- an email-lookup / "has account" endpoint: it would let anyone probe which emails have accounts;
- per-step validation endpoints: `POST /checkout/quote` plus client-side rules cover them;
- a server-side checkout draft;
- any card-data endpoint: Flash's hosted page handles cards.

---

## 6. Resolved

Built 2026-12-23 on branch `ckout` (decision **D38** in [decisions.md](decisions.md)). Field names and errors: [WEB-API.md](WEB-API.md), [03-api-contract.md](03-api-contract.md), [FLASH-STOREFRONT.md](FLASH-STOREFRONT.md) §5b.

| Item | Gaps | Status | What the frontend uses now |
|---|---|---|---|
| **B1** payment-method price adjustments | G9, G10 | Built, **off by default** | Store settings `payment_methods.cod.fee_egp` / `payment_methods.gateway.discount_egp` (fixed EGP; `PaymentSettings::saveAdjustments()`; admin fields still to add on the payments page). `GET /payment-methods` → `fee` («+٥٠ ج.م» badge) and `discount {amount, label}` (card line). `POST /checkout/quote` with `payment.method` → `payment_fee` («مصاريف التحصيل»), `payment_discount` («خصم الدفع بالبطاقة»), inside `total`. Re-quote when the payment option changes; `409 price_changed` reason `payment_changed` otherwise. Order `totals.payment_fee` / `payment_discount` |
| **B2** discount breakdown | G14, G15 | Built | `cart.coupon.discount_amount` («الكود اتفعّل — خصم X ج.م»), `offer_discount` («لقد وفرت») + `coupon_discount` (row «كود X −…») on cart totals, quote and Order totals; they sum to `discount_total` |
| **B3** `POST /orders/{number}/payment-method` | G13 | Built | ف٤ب «أو اختار الدفع عند الاستلام»: `{"method": "cod"}` (or `transfer` + `transfer_channel`, `pickup`) while `payment.can_pay`; Flash is re-checked (paid → `409 order_state_conflict`) and its open payment cancelled (`502 gateway_unavailable` when Flash can't confirm). With a B1 fee / discount: confirm the new total from `409 price_changed` `error.quote.total` as `expected_total` |
| **B5** shopper emails | G3 | Not built | Use the copy changes in G3 |
| **B6** `payment.card_last4` | G16 | Built | «بطاقة تنتهي بـ X» when `card_last4` is not null. Flash's documented callback sends no card number, so expect `null` (show `method_label`) until Flash sends one |
| **B7** docs | G5, G14 | Done | `city_code` on `GET /shipping/methods` and `POST /checkout/quote`; `cart.coupon.free_shipping` (and `discount_amount`) in WEB-API.md |
| **B8** more areas | G5 | Not built | «المنطقة» optional outside Cairo / Giza / Alex |

Frontend checklist changes: item 2's «Hide the COD fee badge and card discount until B1 exists» → show them from `GET /payment-methods` `fee` / `discount` and the quote (they are 0 / null until the store turns them on); item 7 can show the coupon row and «لقد وفرت» apart; item 8 shows «بطاقة تنتهي بـ …» when `card_last4` is set; item 1 adds the «أو اختار الدفع عند الاستلام» button (B3).
