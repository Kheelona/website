---
title: "D118: Meta gets an AddToCart when the pre-order page opens, and every Meta event carries the product ID"
type: decision
updated: 2026-12-29
sources: ["the founder's approval in a Claude Code session, 2026-12-29 (\"Yes, do add to cart\", to the proposal to send Meta an add-to-cart signal and to put the product ID on the other Meta events)"]
---

# D118: Meta gets an AddToCart when the pre-order page opens, and every Meta event carries the product ID

**Status: approved by the founder, 2026-12-29, for the build.** Built on `growth/2026-W52/K315-meta-add-to-cart`.

## Context

Meta works from the events the Pixel reports. The store reported a page view, `ViewContent` (Home and the
product page), `InitiateCheckout` (the pay button, once the order exists) and `Purchase`, and nothing between reading the
product page and starting to pay. Separately, a product catalogue matches events to items by `content_ids`, and only
`ViewContent` carried the ID.

## Choice

1. **A new Meta event, `AddToCart`, on the store's front page.** Payload, in `ViewContent`'s key order: `content_name`
   `"Kheelu"`, `content_ids`, `content_type`, `value` (the offer's headline in rupees: 4,999 in token mode, 7,999 in full
   mode, read from the live offer), `currency` `"INR"`. No event id, as `ViewContent` and `InitiateCheckout` have none.
2. **`content_ids` and `content_type` appended** after the existing keys of the Pixel's `InitiateCheckout` and `Purchase` and
   of the Conversions API `Purchase`'s `custom_data`. Nothing already sent moves or changes.
3. **One source for the four places:** `src/lib/ads/meta-product.ts` holds the ID (`lumi`, as Meta has always had it) and
   the `product` content type, as a function, `metaProduct()`, that returns a new object with a new array on every call. No
   payload shares anything with another, and Meta's script, which may edit what it is given, never meets a frozen array.
   `ViewContent`'s two copies (`ViewContentTracker.tsx`, frozen under a reviewed patch, and the marketing pages'
   `tracking-shell.ts`) are left as they are; `test/meta-product-id.test.ts` ties both to the same ID, so marketing pages
   stay byte-identical.

## What "Add to cart" means here

**It means "the pre-order page was opened". It is not a cart and not a sale.** The store has no cart: it sells one toy and
the sale is the reservation. Meta's own name for the step between viewing a product and starting to pay is "add to cart",
so that is the name the event has to carry. In Meta's reports read "Add to cart" as "opened the pre-order page".

## The guard: once per tab visit

`AddToCartTracker` (`src/components/tracking/`, a client component that draws nothing) waits for `fbq` as
`ViewContentTracker` does, and takes the first render's value. It sends only after taking one key in **this tab's
`sessionStorage`**, `kh_meta_atc` = `"1"`, claimed inside the `fbq` callback, at the moment of sending.

- It survives a reload, a client-side trip to `/thanks` and back, and the redirect to Razorpay and back (same tab, same
  origin), which a React ref does not; each of those would have counted the same parent again.
- It ends with the tab, so a new visit in a new tab counts again. `localStorage` or a cookie would need an expiry rule, and a
  cookie would also ride on every request. This sets no cookie and sends nothing to our server.
- It is claimed when sending, so a page left before the Pixel is ready has not used the visit up.
- **A browser that refuses storage sends nothing** (the `sessionStorage` getter, `getItem` and `setItem` can all throw): "at
  most once" then holds always. The cost is a few missing events from people who block site data, who mostly block Meta's
  own cookie as well.
- It holds nothing personal: only that this tab has already reported.

## Where it is mounted

Only in `src/app/store/page.tsx`'s configured branch (`valuePaise={offer.headlinePaise}`), not in `PreorderForm` (the
event pages `/e/<event>` share that form and must not say "add to cart"), not on `/thanks`, `/pay/*`, the not-configured
state or any marketing page; `tracking-parity` scans `src/` and fails on any other mount. It is the third child of the
card's two-item layout grid, not the last child of the page's outermost div: that div has seven children, and an eighth
needs one more bit in React's `useId` numbering, which would have renamed every field id in the form. In the grid the
server HTML is byte-identical with the tracker taken out (`src/app/store/page.test.tsx`). It draws no element, so no
sibling's CSS is affected.

## Not changed

Nothing a parent sees. GA4, PostHog (browser and server), OpenAI Ads (pixel and server), `ViewContent` (both copies),
Razorpay, emails, receipts, every other event name, parameter, event id and value, the host gates, the consent behaviour
and the Pixel and ID. `AddToCart` goes to the Meta browser Pixel only, never to GA4, PostHog, OpenAI or the Conversions API.
`/privacy` is not changed in this commit (next section).

## Open: the privacy wording for the server list (the founder)

Checked against `src/content/en-IN/legal/privacy.ts`, not edited:

- The new `AddToCart` event and the product ID on the browser events need no new words: the Meta Pixel entry already says
  it tells Meta which pages were looked at and whether a parent pre-ordered and for how much, and the ID is the same fixed
  value for every visitor.
- **The Conversions API entry lists what our server sends ("the amount and the order number"), and the product is now on that
  list.** It is not personal and there is one product, so nobody is misled today, but the repo's rule is that a changed
  payload changes `/privacy` in the same commit (inventory "What the new site must not change" 13). The proposed wording is
  one phrase, "the product, the amount and the order number", plus the page's "Last updated" date. The wording and the date
  are the founder's to approve, so this commit ships without them and the gap is open until then.

## How to read it

`AddToCart` counts page opens, once per tab visit, from browsers that allow site data and the Pixel. Judge reservations by
`Purchase` and PostHog's `purchase_confirmed`, never by `AddToCart`. The new ID on `InitiateCheckout` and `Purchase` only
helps catalogue matching; it changes no value, and the `value` rule of [D114](D114-meta-value-full-price.md) stands.

## Frozen files

`src/features/preorder/lib/analytics.ts` and `src/lib/store/meta-capi.ts` change only by their reviewed patches in
`test/guards/fixtures/authorised-diffs/` (checkout-freeze, tracking-freeze); each header gains a D118 paragraph and the old
paragraphs stay. Their two frozen tests (`analytics.test.ts`, `meta-capi.test.ts`) pass unchanged. `ViewContentTracker.tsx`
and `tracking-shell.ts` are byte-identical.

## Rollback

Revert the merge commit. `AddToCart` and the two keys stop; the tab's `kh_meta_atc` key is harmless and goes with the tab.
Nothing is stored on our side.
