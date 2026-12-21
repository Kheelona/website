---
title: "D107: Footer line; 21 Feb delivery with \"Order by\" everywhere; guides hidden on phones; Meet Khelu day rail and two new gallery photos"
type: decision
updated: 2026-12-22
sources: ["the founder's instructions in a Claude Code session, 2026-12-22"]
---

# D107: Footer, delivery date everywhere, Meet Khelu additions

**Status: the founder's instructions of 2026-12-22.**

1. **Footer line, every page:** "We make AI learning toys that support **brain development in kids.**" (was "We make AI
   toys that support brain development.", D085). Smaller (Glory 650, clamp(1.125rem, 1.7vw, 1.5rem)), up to 30rem wide,
   balanced: two lines on phones and laptops (measured at 402 and 1280px). The store keeps its footer without the line
   (the founder, 11 Dec).
2. **Guides for parents hidden on phones** (`#guides`, Home and Meet Khelu), shown from 700px.
3. **Home:** 1.75rem more room above "Gift your kids a learning toy that they love." (60px under the languages at 402,
   76px at 1280).
4. **Delivery: "Arrives before 21 Feb · Order by <today + 2 days>" everywhere** (the hero's logic, D097). Supersedes
   D082's "Lot 1 deliveries will start soon" on kheelona.com:
   - every trust line under a Pre-order card (about 20 pages), Meet Khelu's buy box and perks, the safety page's card:
     "Arrives before 21 Feb" with a live "Order by" date (India time, two days ahead), filled by `main.js` `initOrderBy`
     on every page (hidden until set, `.orderby`);
   - **the legal pages name the date in full:** Terms ("Lot 1 is delivered before 21 February 2027"), Shipping ("When
     your Khelu ships: Lot 1 is delivered before 21 February 2027"; meta description), Refunds ("Lot 1 is due before 21
     February 2027. If it is delayed…");
   - the FAQ "When will my Khelu arrive?" (Home, structured data, llms.txt), llms.txt, pricing.md: "Lot 1 arrives before
     21 February 2027"; facts.json maps the old line to the new for re-imported pages.
   - **Open for the founder:** no shipment *start* date was given, so the legal pages state the delivery deadline (21
     February 2027), not a ship date. Not changed: the store (store.kheelona.com) and its order emails, and full-price
     mode's bar line, which all use the store's `DELIVERY_TEXT` ("Lot 1 deliveries will start soon").
5. **Meet Khelu: "Khelu helps your child learn throughout the day."** Home's A day with Khelu rail
   ([D098](D098-home-a-day-with-khelu.md)) right before the seven films.
6. **Meet Khelu gallery: the first two photos of What's included** ([D101](D101-home-hero-lead-bar-reviews-included.md))
   are now photos 1 and 2 (Khelu with its tummy panel; the USB-C cable), so the gallery has ten; the first photo is
   preloaded as the page's main image (was the cut-out Khelu, now photo 3); thumbnails ten in a row.

Tests: site-pages' delivery test now expects 21 Feb everywhere and no "start soon" on any page; the llms.txt line
updated. Full suite: 31 failures, the same set as main (none from this change). check-seo passes; no console errors.
Not pushed.
