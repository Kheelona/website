---
title: "D115: Meta's server feed codes the phone with the country code"
type: decision
updated: 2026-12-26
sources: ["the founder's yes in a Claude Code session, 2026-12-26 (\"Yes, all three\" to three store-tracking fixes that change nothing a visitor sees; the first: send Meta the phone number, coded as today, with the 91 in front)"]
---

# D115: Meta's server feed codes the phone with the country code

**Status: approved by the founder, 2026-12-26.** Built on `growth/2026-W52/K274-meta-phone-country-code`.

## Context

The store keeps a phone number as ten local digits (`normalisePhone`), and the Conversions API Purchase hashed exactly
those ten. Meta's format for a phone needs the country code before it is hashed, so the code could not be matched. The
phone is often the only contact detail an order has when the server reports it: the email and the name come after
payment, on /thanks.

## Choice

For **Meta's server event only**, `hashedPhone` in `src/lib/store/meta-capi.ts` asks the store's own `normalisePhone`
(`src/features/preorder/lib/validate.ts`) what the value is:

| The order's phone | What is hashed (SHA-256, as before) |
|---|---|
| An Indian mobile: ten digits starting 6 to 9, or the same with 91, +91 or 0 in front | `91` and the ten digits |
| Anything else with digits | its own digits, as before |
| Empty, or no digits | nothing: no `ph`, as before |

The rule never looks at the first two digits alone: a local number can itself start with 91.

## Not changed

The OpenAI Ads server event still codes the stored digits as they are: it is **not yet approved** for this change, and
its file is untouched. Also unchanged: the stored number, every event name and id, every other `user_data` and
`custom_data` field, the Pixel, GA4, PostHog, Razorpay and the emails. No page changes: /privacy already says our server
sends Meta one-way codes of the phone number.

## How to read it

Purchases reported before this ships are not sent again. From that day Meta may match more buyers, so a rise in the
purchases it attributes to ads is not by itself a rise in orders.

## Frozen files

`src/lib/store/meta-capi.ts` changes only by its reviewed patch in `test/guards/fixtures/authorised-diffs/`
(checkout-freeze, tracking-freeze), whose header now names D114 and D115. Its frozen test is unchanged; the new cases
are in `test/meta-phone-country-code.test.ts`.
