---
title: "D114: Meta's checkout and purchase value is the toy's full price"
type: decision
updated: 2026-12-26
sources: ["the founder's one-by-one approval in a Claude Code session, 2026-12-26 (\"fix it.\" to: change the Meta value to ₹4,999 for the checkout and purchase steps)"]
---

# D114: Meta's checkout and purchase value is the toy's full price

**Status: approved by the founder, one by one, 2026-12-26.** Built on `growth/2026-W52/K282-meta-value-full-price`.

## Context

Meta and Instagram ads were finding an audience for a ₹500 toy. The store sent Meta `InitiateCheckout` and `Purchase`
with the amount actually collected (₹499 for a reservation), the founder's rule of 2026-09-01, while `ViewContent`
already sent the headline price (₹4,999). Meta reads `value` as what the product costs.

## Choice

For **Meta only** (the Pixel's `InitiateCheckout` and `Purchase`, and the Conversions API `Purchase`), `value` is the toy's
full price for the order: `src/lib/ads/meta-value.ts` `metaValuePaise(collected) / 100`, the larger of the amount
collected and `LAUNCH_AMOUNT_PAISE`. That is the order's own balance rule (`/thanks`, create-order's `balance_status`):

| Order | Collected | Meta value (before → after) | GA4, PostHog, OpenAI |
|---|---|---|---|
| Launch reservation | ₹499 | ₹499 → ₹4,999 | ₹499 (unchanged) |
| Full-price order | ₹7,999 | ₹7,999 → ₹7,999 | ₹7,999 (unchanged) |
| Event reservation (e.g. ₹99) | ₹99 | ₹99 → ₹4,999 | ₹99 (unchanged) |

Browser and server compute the value with the same helper from the same amount, under the same event id
(`purchase_<order ref>`), so Meta still merges the pair. The resumed payment and webhook-only orders take the same path.

## Not changed

GA4 `begin_checkout`/`purchase`, PostHog `begin_checkout`/`purchase`/`purchase_confirmed`/`purchase_refunded`, OpenAI Ads
events, Razorpay amounts, emails, receipts, every event name, parameter, event id, consent rule and host gate. The Meta
product id `lumi` and name `Kheelu` in `ViewContent` (no catalogue feed in this repo uses them).

## How to read it

From the day this ships, Meta's purchase value and ROAS count ₹4,999 where ₹499 was collected, and refunds are not
reported. Never compare Meta's value before and after that day; judge ads by cost per reservation (PostHog).

## Frozen files

`src/features/preorder/lib/analytics.ts` and `src/lib/store/meta-capi.ts` change only by their reviewed patches in
`test/guards/fixtures/authorised-diffs/` (checkout-freeze, tracking-freeze); their two frozen tests take reviewed,
non-literal patches (checkout-freeze `REWORKED`) because the expected Meta value changes. Replaces, for Meta only, the
founder's rule of 2026-09-01 ("value is what was actually collected").
