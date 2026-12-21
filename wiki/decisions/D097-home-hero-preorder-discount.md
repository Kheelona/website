---
title: "D097: Home hero: pre-order discount, new scene photo, arrival before 21 Feb"
type: decision
updated: 2026-12-21
sources: ["the founder's instruction in a Claude Code session, 2026-12-21"]
---

# D097: a new Home hero (pre-order discount · 37% off)

**Status: the founder's instruction of 2026-12-21.** Replace the Home hero (the pinned, scroll-driven Khelu chapter) with a
plain section built phone first, laid out like bondu.com's hero (layout only, not its look), in the Kheelona design
language. Logo and nav unchanged; no voice sample for now; the founder adds their own animations later.

## Copy (the founder's words)
- Kicker: "Pre-order discount · 37% off". Sticker: "Pre-order discount 37% off" (Sunshine burst, white chalk edge;
  decorative, `aria-hidden`, since the kicker says the same).
- H1: "Khelu is an AI toy that supports brain development." (the only H1; "brain development." keeps the peach mark).
- Lead (a `<p>`, not an `<h2>`: the founder called it "H2", but a heading would open an empty section in the outline):
  "Khelu answers questions in your child's own language, then asks questions in return, so they learn to think, explain
  and speak up. Less screen time. More conversation. More confidence."
- Button: "Pre-order now" (site sentence case; the founder wrote "Pre-Order Now"), to the store, tracked `cta=hero`.
- Delivery chip: "Arrives before 21 Feb · Order by <today + 2 days>". The date is written in India time by a module script
  after the page is parsed (never blocks the first paint); its place is kept while hidden, so nothing shifts.

## What this changes
- **Delivery date:** this supersedes [D082](D082-delivery-lot-1-soon.md) for the Home hero only. Every other place still
  says "Lot 1 deliveries will start soon" (dock, FAQ, product page, store): the founder decides whether those change too.
- **Full mode:** 37% is the first-500 price (₹4,999 against ₹7,999). When the offer turns full, `offer-swap.ts` removes
  the kicker and the sticker (test: `test/site-pages.test.ts`).
- **Photo:** `code/Khelu_Hero_Home.png` (2075x1902, the founder's extended image). Phones use a tall crop centred on Khelu
  (1100 wide); 700px and up use the whole photo. Made by `redesign/tools/build-assets.sh`.
- **Code:** `redesign/index.html` (hero + image preloads), `redesign/assets/css/site.css` (hero block), `main.js` (the old
  hero timeline removed; the dock's hero/sticky-bar switch kept).

## Open for the founder
- "Less screen time." is in the lead as written; the positioning note says not to lead on screen time.
- The design system's price rule asks for the real prices near a % discount (₹4,999 ~~₹7,999~~); the hero shows only 37%.
- The page title and meta description still say "a screen-free plush toy that talks"; they could follow the new H1.
