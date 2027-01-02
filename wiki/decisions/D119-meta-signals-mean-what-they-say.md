---
title: "D119: Meta's AddToCart means a pre-order was started, ViewContent is the product page's alone, and the toy is named Khelu"
type: decision
updated: 2027-01-02
sources: ["the founder's approval in a Claude Code session, 2027-01-02 (\"build steps 1, 4 and 5 with that privacy wording\", to a review of every signal the site sends Meta)"]
---

# D119: Meta's AddToCart means a pre-order was started, ViewContent is the product page's alone, and the toy is named Khelu

**Status: approved by the founder, 2027-01-02, with the `/privacy` sentence.** Built on `growth/2026-W53/meta-signals`.
Supersedes point 1 of [D118](D118-meta-add-to-cart-and-product-id.md) (what `AddToCart` means and when it is sent) and
[B9](../site/gate-a-open-items.md) (`ViewContent` on Home). Everything else in D118 stands.

## Context

D118 sent `AddToCart` when the store's front page opened, because parents were thought to reach that page by choosing
"Pre-order". From the same day an advertisement linked straight to it, so a click on that advertisement became an "Add to
cart" by itself. The event then said "opened a page", not "wants to pre-order", and advertising aimed at it would look for
people who click. `ViewContent` had a smaller form of the same fault: sent from Home and the product page alike, it could not
tell a parent who looked at the toy from one who opened the site. And Meta's reports still said "Kheelu".

## Choice

1. **`AddToCart` means "a pre-order was started"**, whichever of these comes first, once per tab visit:
   - **the parent came from our own site.** Every link from kheelona.com to the store is a Pre-order link, so a page opened
     from `kheelona.com` or `www.kheelona.com` is a tap on one. Read from `document.referrer`, sent as the page opens.
   - **the parent began to fill in the form**, wherever they came from: the first thing typed in it, the moment
     `preorder_form_started` marks for GA4 and PostHog.
   - Opening the page straight from an advertisement, an app, a search or a typed address sends nothing by itself.
2. **`ViewContent` is sent by `/products/khelu` only**, so it means "looked at the toy". Home stops sending it.
3. **`content_name` is `"Khelu"`** in `ViewContent` (both copies) and `AddToCart`. `content_ids` stays `["lumi"]`: it is
   Meta's key, not a name anyone reads.

## Not changed

Nothing a parent sees, except one sentence on `/privacy`. The `AddToCart` payload's keys, order, value (the offer's headline)
and currency; no event id; once per tab visit by the key `kh_meta_atc`, claimed as it sends; nothing where the browser refuses
storage; mounted by the store's front page only. `PageView`, `InitiateCheckout`, `Purchase`, the Conversions API, GA4, PostHog,
OpenAI Ads, every ID, host gate and consent behaviour.

## How it listens to the form

`AddToCartTracker` adds one `input` listener to the document, and removes it at the first input that comes from inside a form
(the front page has one form). `PreorderForm` and `analytics.ts` are frozen and shared with the event pages, so neither is
touched. Only the fact that something was typed is used: what was typed is never read or sent.

## `/privacy`: one sentence, approved by the founder on 2027-01-02

D118 needed no words for `AddToCart`, because "which pages you looked at" covered a page being opened. A started pre-order is
more than that, so the Meta Pixel block says it. "Last updated" is that day, 2 January 2027.

| Before | Now |
|---|---|
| "It tells Meta which pages you looked at, when you start paying, and whether you pre-ordered and for how much." | "It tells Meta which pages you looked at, **when you start a pre-order,** when you start paying, and whether you pre-ordered and for how much." |

## How to read it

- Meta's "Add to cart" falls sharply on the day this goes live. That is the correction, not a loss. **Never compare it across
  that date.** Audiences built on `AddToCart` from 29 December 2026 to that day hold people who only clicked an advertisement.
- `ViewContent` falls too, by Home's share.
- A parent whose browser hides the page they came from is counted at their first keystroke instead.
- Judge reservations by `Purchase` and PostHog's `purchase_confirmed`, as before.

## Frozen files

`ViewContentTracker.tsx` changes by one word, under its reviewed patch in `test/guards/fixtures/tracking-diffs/`.

## Rollback

Revert the merge commit: the event, Home's `ViewContent`, the name and the `/privacy` sentence go back together. Nothing is
stored on our side.
