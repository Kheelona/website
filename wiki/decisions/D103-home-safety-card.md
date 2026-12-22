---
title: "D103: Home: safety and security card (Meet Khelu's, with the Privacy centre phone cut at the bottom)"
type: decision
updated: 2026-12-22
sources: ["the founder's instruction in a Claude Code session, 2026-12-22", "the founder's mockup ~/Desktop/Kheelona-iPhone-Mockups-2026-12-21/Kheelona-iPhone-4-Privacy-centre.png (outside the repo)"]
---

# D103: Safety and security on Home

**Status: the founder's instruction of 2026-12-22.** After "Backed by the best" ([D102](D102-no-skip-button-backed-strip.md)):
Meet Khelu's safety card ([D094](D094-meet-khelu-safety-line-faq-top-five.md)) copied to Home (`#data-safety`), with
the image changed to the founder's Privacy centre phone mockup.

- **Copy as on Meet Khelu:** shield, "Your data is safe and encrypted before saving, and you can delete it anytime."
  (an `<h2>` on Home, the section's heading), "See how we built safety in →" to `/safety` (`cta=safety-learn`, the
  name Home's other `/safety` link already sends; no new tracking name).
- **Launch gate (D094) applies here too:** the "encrypted" line goes live only once the CTO has switched encryption
  on (in transit and at rest); legal to check "safe".
- **Image placement (the founder): not centred.** Like the app tiles in "What's included" (D101): the phone's top
  fully in view, the lower part cut off by the card's bottom edge. The mockup's top 1590 of 2784px is kept
  (`assets/img/product/kheelona-app-privacy-centre-{420,640,960}.webp`, alpha; made by `tools/build-assets.sh`), with
  an alt that says what it shows. Phones: copy centred, phone below at the bottom edge; 900px and up: copy left,
  phone bottom right.
- The card's base CSS moved from `pages/product.css` to `site.css` (shared); Meet Khelu's own placement rules stay in
  product.css, and its card measured unchanged at 402 and 1280px.
- Also (D102 follow-up): on phones the "Backed by the best" logos sit in two columns with one left edge each, and
  there is more room between "Kheelona is supported by" and the logos.

**Revision (the founder, 22 Dec): a slight scroll effect.** As the card crosses the window, the phone rises up to
2.25rem (measured 8 → 31px from entering to leaving at 1280px; 8 → 29px at 402px), so the app on it moves a little with
the scroll. To keep its lower edge out of sight the mockup now keeps its top 1810px (65%) and hangs 2.75rem below the
card's edge (the card cuts it); at the end of the rise 12-15px still hang below. `main.js` `initRise` (IntersectionObserver
+ one rAF per scroll frame, only while on screen; nothing with reduced motion).

Checked at 402 and 1280px; check-seo passes; site-pages 31/31. Not pushed.
