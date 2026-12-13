---
title: "D086: chilli buy buttons everywhere, and a gallery with a buy box at the top of /products/khelu"
type: decision
updated: 2026-12-13
sources: ["the founder's instruction in a Claude Code session, 2026-12-13", "competitor audit of 13 Dec 2026 (Wippi, Curio, Miko 3, Miko Mini, Bondu, Dadima)", "design-system/project/tokens.css (--cta, --on-cta)", "design-system/project/08-accessibility.md"]
---

# D086: chilli buy buttons everywhere, and a gallery with a buy box at the top of /products/khelu

**Status: the founder's instruction of 2026-12-13.** Branch `growth/2026-W50/meet-khelu-page-redesign` from `main` `2cfdbb37`;
committed locally, not pushed (the founder approves before any push or merge).

**1. Buy buttons.** Every button that buys is Kheelona chilli (`#ef762f`, the design system's `--cta`) with bold white text:
- kheelona.com: one rule in `redesign/assets/css/site.css`, `a.btn[href*="store.kheelona.com"]` (every Pre-order button: hero, nav,
  bottom bar, inline blocks, the product page's ghost ones, the footer) and the films viewer's `.reels__order`.
- store.kheelona.com: `--cta` is chilli again in `store-redesign.css` (the Pay button), plus the store footer's Pre-order and the
  store films viewer's button. Other black buttons (Continue, links back to the site) are unchanged.
- **Contrast:** white on chilli is 2.9:1, the design system's recorded brand exception (08-accessibility.md, 9 Oct 2026). Lighthouse
  accessibility on the product page goes from 100 to 97 for this one audit (`color-contrast`); nothing else fails. The passing option
  is ink text on chilli (5.5:1), which needs the founder's OK.

**2. Product page top (the benchmark pages' sales set-up, phone first).** The centred hero is replaced by:
- a swipeable gallery of 8 existing assets (living Khelu cut-out; the "Learning by asking", "Counting out loud" and "Two languages"
  6 s loops; the tummy close-up; Advik with Khelu; the parent app with "Example account"; the studio photo). Phones: a swipe row that
  shows the next photo's edge, a counter and dots. Laptops: gallery left (sticky) with 8 thumbnails and arrows, buy box right.
  "Watch the film" presses the film's own card in #films, so the viewer's list, order and titles are unchanged.
- a buy box: eyebrow "The AI toy that asks back · Ages 3 to 7" (positioning: not led by "screen-free"), the same H1 and lead, a
  "7 real families on film" link to #films, the price as a deal (₹4,999, struck MRP ₹7,999, "First 500 price"), "Inclusive of all
  taxes · Free delivery anywhere in India", the chilli button (`cta=product-top`, unchanged), the existing price line, a three-row
  trust card (refund until dispatch and 7-day returns; Lot 1 deliveries will start soon; read every conversation) and six fact chips.
- **Full mode:** the price block reuses the offer card's `.buy__price` and `.sticker` (struck MRP + "First 500 price"), which
  `offer-swap.ts` already swaps and removes; `test/site-pages.test.ts` passes (no token amount or "first 500" left in full mode).
- Skip and WhatsApp step aside while the buy box's button is on screen (they covered it on phones). The bar already does.
- **Speed:** local A/B on the deploy build (`tools/build-site.sh`, gzip server, 3 Lighthouse mobile runs each): performance 97 → 95-97,
  LCP 2.5 s → 2.6 s. The three film avatars load lazily at low priority (at medium priority they cost 0.6 s of LCP).
- **Every word is an existing fact on the page** (refund, delivery, parent app, warranty, languages, Story mode without Wi-Fi, no
  screen or camera, MRP ₹7,999 incl. taxes, delivery included). New phrasing to review: the eyebrow and "First 500 price".

**Not in this step:** a "Hear Khelu" voice sample (needs real recordings), filling the F4 specs, shortening the rest of the page.
