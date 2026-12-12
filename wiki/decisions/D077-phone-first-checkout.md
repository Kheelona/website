---
title: "D077: phone-first checkout — the store asks only the WhatsApp number, Razorpay asks the email, the rest comes after paying"
type: decision
updated: 2026-12-02
sources: ["the founder's request in chat, 2026-12-02 (local demo, then 'make it available online … so that I can do real payments')", "the founder's answers in chat, 2026-12-02: 'Replace the store directly'; 'Let Razorpay ask' (the email)", "the founder's request in chat, 2026-12-02: autofill on every field, iPhone and Android", "src/app/api/preorder/create-order/route.ts", "src/lib/store/fulfil.ts", "src/lib/store/razorpay.ts", "src/app/api/preorder/confirm/route.ts", "src/app/api/razorpay/webhook/route.ts", "src/app/store/pay/return/route.ts", "src/app/api/preorder/address/route.ts", "src/lib/email/templates.ts", "src/features/preorder/components/PreorderForm.tsx", "src/features/preorder/components/AddressForm.tsx", "src/app/store/thanks/page.tsx", "test/store-phone-first.lib.test.ts", "test/store-phone-first.routes.test.ts"]
---

# D077: phone-first checkout

**Context.** The founder asked (2 December 2026) for the store to ask only the phone number, then take the payment, then
ask everything else. A local demo was approved; the founder then asked for it on store.kheelona.com with real payments,
replacing the current form directly (not at a second address first), with Razorpay's own window asking the email.

**Choice.**

| | Before | After (D077) |
|---|---|---|
| Store form | name, WhatsApp number, email, child's age, one tick | the WhatsApp number only; the tick became a sentence beside the pay button ("By paying, you accept the pre-order terms and the refund policy …"); paying is the acceptance, recorded with its time as before |
| Razorpay prefill | name, email, phone | the phone only, so Razorpay's window asks the email |
| Order row at creation | all four filled | `parent_name`, `email`, `child_age` = `''` (the columns are `not null`; empty strings, **no migration**) |
| Email | typed in our form | read back from the payment: the webhook's payment entity, or `GET /v1/payments/:id` on the browser and redirect paths (4 s timeout, never throws); `void@razorpay.com` is ignored; written only where the row's email is `''` |
| Confirmation email | sent when paid | sent when paid if the email is known; otherwise exactly once when it arrives (`markPaid` → `already` + `late` → `sendLateAck`), or when the parent types it on /thanks |
| After paying (/thanks) | the address | name, child's age, the email only if still missing, then the address; one save |
| Team alert | name in the subject | the WhatsApp number while the name is not given; blanks read "not given yet" |
| Autofill | as before | every field carries its standard autocomplete token (`tel`, `name`, `email`, `address-line1/2`, `postal-code`, `address-level2`, and now `address-level1` on the state); the child's age has no standard token |

**Unchanged.** The amount (server-decided from the tier), the Razorpay order, signature checks, `markPaid`'s atomic
paid-once update and its not-payable and short-payment guards, refunds, the Meta/PostHog/OpenAI purchase reports and every
tracking event name. A page from before the switch still posts the full form; create-order checks and stores it as before,
so a deploy mid-checkout loses nothing.

**Known trade-offs.** A parent who pays and leaves before /thanks leaves an order with a phone and (normally) an email,
but no name, age or address until they use the link in the confirmation email or are reached on WhatsApp. The admin
dashboard and the nightly sheet copy show empty strings for those orders until then.

**Approved by.** The founder, in chat, 2026-12-02.
