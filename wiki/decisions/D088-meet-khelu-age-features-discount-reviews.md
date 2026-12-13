---
title: "D088: Meet Khelu top: \"Age 3+\", features with icons, the % off, \"First 500 units\", and a reviews section"
type: decision
updated: 2026-12-13
sources: ["the founder's instruction in a Claude Code session, 2026-12-13", "redesign/pages/products/khelu.html", "scripts/guards/placeholders.mjs (marker rule)"]
---

# D088: Meet Khelu top: "Age 3+", features with icons, the % off, "First 500 units", and a reviews section

**Status: the founder's instruction of 2026-12-13.** Branch `growth/2026-W50/meet-khelu-page-redesign`; committed locally, not pushed.

**Choices (the buy box of [D086](D086-meet-khelu-gallery-and-chilli-buy-buttons.md)):**
- "The AI toy that asks back" is not the founder's tagline: it is gone (it was only in this eyebrow). The eyebrow reads **"Age 3+"**, and
  the gallery's caption "Made for children aged 3+". Other pages, the FAQ answers, meta and schema still say "ages 3 to 7" (unchanged).
- The six facts are a two-column feature list, each with its own line icon in a tile of Khelu's ear pastels (no pill outlines).
- The price shows the saving: **₹4,999 ~~₹7,999~~ 37% off** (₹3,000 of ₹7,999 is 37.5%, rounded down), then **"First 500 units"**. The
  struck MRP, the % and the tag sit in the offer card's `.sticker`, so full mode removes all three (`offer-swap.ts`; site-pages test passes).
  The % is written by hand: change it if either price changes. A struck price and a % off go against PRICE-01's advice, as in D084.

**Reviews section** (`#reviews`), under "Real children, real families": eyebrow "Reviews", heading "What parents say.", three boxes with
five stars, the review, the name and "A parent from <city>". Each slot holds a `[PLACEHOLDER: …]` marker for the founder's real reviews;
`postbuild 10` stops the production build while any marker is left, so an unfinished box cannot go live. No review schema until there are
real reviews. How to fill a box is written in the comment above the section in `redesign/pages/products/khelu.html`.
