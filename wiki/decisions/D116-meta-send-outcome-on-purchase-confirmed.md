---
title: "D116: purchase_confirmed says whether Meta's server feed took the sale"
type: decision
updated: 2026-12-26
sources: ["the founder's approval in a Claude Code session, 2026-12-26"]
---

# D116: `purchase_confirmed` says whether Meta's server feed took the sale

**Status: approved by the founder, 2026-12-26.** Built on `growth/2026-W52/K293-meta-send-outcome`.

## Context

The server reports each paid order to Meta (Conversions API) and to PostHog (`purchase_confirmed`). Whether Meta took the
sale was written only to a server log line, which the host keeps for a short time, so a sale Meta never confirmed could
not be counted afterwards.

## Choice

`purchase_confirmed` gains one property, `meta_capi`: exactly what `reportPurchaseToMeta` returns for the order.

| Value | Meaning |
|---|---|
| `sent` | Meta answered with `events_received` |
| `skipped` | no token is configured, so there was no request |
| `failed` | not confirmed: refused, unreachable, a reply without `events_received`, or no answer within 5 s. Not proof that Meta lacks the sale |

PostHog can carry the answer only if it is sent after it. Putting it behind Meta inside the old wait was not taken: the
people who wait for `notifyPaid` (a parent on `/pay/return` in an in-app browser, a resumed payment, Razorpay's webhook)
would wait for Meta and then for PostHog too. So `notifyPaid` starts Meta then PostHog as one report, at the same moment
as before, and hands it to Next's `after`, which keeps the function running until both have gone. Nobody waits for either.
Where `after` throws (outside a request: a test, a script) it waits for them as before, so nothing is dropped silently.
The emails and the OpenAI Ads report are awaited as before.

## Not changed

Nothing a visitor sees. `/privacy` (the value is about our own server's send, not about the parent, so the page stays
true). `purchase_refunded`, the emails, `markPaid`, the three routes that call `notifyPaid`, Meta's request and payload,
GA4, the Pixel and OpenAI Ads. The property holds no status code, no response text from Meta and no personal data.

## How to read it

Orders from before this ships have no `meta_capi`: absent means not recorded, not failed. `purchase_confirmed` now arrives
after Meta has answered (its `timestamp` is still `paid_at`), so it relies on `after` keeping the function alive through
Meta's wait.

## Frozen files

`src/lib/store/fulfil.ts`, `src/lib/store/posthog-server.ts` and `src/lib/store/meta-capi.ts` (a comment only) change only
by their reviewed patches in `test/guards/fixtures/authorised-diffs/`; the frozen `src/lib/store/fulfil.test.ts` takes a
reviewed, non-literal patch (checkout-freeze `REWORKED`) for its one PostHog assertion. Rollback: revert the merge commit;
the property stops arriving and nothing is stored.
