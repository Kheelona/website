---
title: "D097: Home hero: pre-order discount, new scene photo, arrival before 21 Feb"
type: decision
updated: 2026-12-21
sources: ["the founder's instructions in a Claude Code session, 2026-12-21 (first build and first review)"]
---

# D097: a new Home hero (pre-order discount · 37% off)

**Status: the founder's instruction of 2026-12-21.** Replace the Home hero (the pinned, scroll-driven Khelu chapter) with a
plain section built phone first, laid out like bondu.com's hero (layout only, not its look), in the Kheelona design
language. Logo and nav unchanged; no voice sample for now; the founder adds their own animations later.

## Copy (the founder's words)
- Offer bar above the nav (Home only): "Pre-order discount · 37% off" (ink bar, "37% off" in Sunshine). It rides in the
  fixed header; once the page scrolls, the header slides up by the bar's height (a transform, no layout shift).
- Sticker (the founder's reference image, 21 Dec): "37% off" only, on a hand-drawn Sunshine pebble (`#ffcf4d`) with a
  thick white edge and a thin white ring inside, heavy ink type, tilted; inline SVG in `<div class="sticker">`. It breathes
  slowly (scale 1 to 1.08, 3.6 s; off with reduced motion); decorative, `aria-hidden`. Phones: beside Khelu's left paw;
  700px and up: by his right ear.
- Phones: H1 1.75rem (28px), lead 0.9375rem/1.4 with word spacing -0.03em (the founder: "too big", "reduce the word
  spacing and line spacing").
- H1: "Khelu is an AI toy that supports brain development." (the only H1; "brain development." keeps the peach mark).
  Phones (under 700px): "AI toy that supports brain development." (the opening words are hidden there, same H1).
- Lead (a `<p>`, not an `<h2>`: the founder called it "H2", but a heading would open an empty section in the outline):
  "Khelu answers questions in your child's own language, then asks questions in return, so they learn to think, explain
  and speak up. Less screen time. More conversation. More confidence." Phones (under 700px): "Khelu answers questions in
  your child's own language and helps in overall growth." (the founder wrote "help"; corrected to "helps").
- Button: "Pre-order now" (site sentence case; the founder wrote "Pre-Order Now"), to the store, tracked `cta=hero`.
- Delivery chip: "Arrives before 21 Feb · Order by <today + 2 days>". The date is written in India time by a module script
  after the page is parsed (never blocks the first paint); its place is kept while hidden, so nothing shifts.

## What this changes
- **Delivery date:** this supersedes [D082](D082-delivery-lot-1-soon.md) for the Home hero only. Every other place still
  says "Lot 1 deliveries will start soon" (dock, FAQ, product page, store): the founder decides whether those change too.
- **Full mode:** 37% is the first-500 price (₹4,999 against ₹7,999). When the offer turns full, `offer-swap.ts` removes
  the offer bar and its body class (`has-annc`); the sticker goes with the offer cards' `<div class="sticker">` rule
  (test: `test/site-pages.test.ts`).
- **Photo:** `code/Khelu_Hero_Home.png` (2075x1902, the founder's extended image). Phones use a tall crop centred on Khelu
  (1100 wide); 700px and up use the whole photo. Made by `redesign/tools/build-assets.sh`.
- **Code:** `redesign/index.html` (hero + image preloads), `redesign/assets/css/site.css` (hero block), `main.js` (the old
  hero timeline removed; the dock's hero/sticky-bar switch kept).

## Revisions
- 2026-12-21, first review: the discount line moved from the hero into an offer bar above the nav; the burst sticker
  became the Meet Khelu sticker's round style (same wording and fonts) with a slow zoom, moved next to Khelu; phone H1
  and lead smaller, lead word and line spacing tighter.
- 2026-12-21, second review: the sticker follows the founder's reference (coral free-hand pebble, white edge and inner
  ring, "37% off" only); the delivery chip stays on one line at 360px.
- 2026-12-21, third review: the sticker is yellow (Sunshine) with ink type; phones get a shorter H1 and lead.

## Open for the founder
- "Less screen time." is in the lead as written; the positioning note says not to lead on screen time.
- The design system's price rule asks for the real prices near a % discount (₹4,999 ~~₹7,999~~); the hero shows only 37%.
- The page title and meta description still say "a screen-free plush toy that talks"; they could follow the new H1.
