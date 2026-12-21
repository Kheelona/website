---
title: "D102: No \"Skip section\" button anywhere; Home \"Backed by the best\" strip; What's included aligned"
type: decision
updated: 2026-12-21
sources: ["the founder's instructions in a Claude Code session, 2026-12-21"]
---

# D102: No Skip button; "Backed by the best" strip; What's included aligned

**Status: the founder's instructions of 2026-12-21.**

1. **The "Skip section ↓" button is removed from every page** ("from everywhere"): from `index.html` and the shared
   shell `pages/_shell/after.html`, so every built page loses it (each built page: one line fewer, nothing else). Its
   scripts (`main.js` "One Skip button", `product.js` D096 phone timing) and CSS stay but do nothing without the button.
   This supersedes the Skip part of [D096](D096-meet-khelu-phone-skip-and-whatsapp-timing.md); D096's WhatsApp bubble
   timing is unchanged.
2. **What's included, aligned** ([D101](D101-home-hero-lead-bar-reviews-included.md)): from 700px the four tiles sit
   inside the text column again (edges in line with the heading: 48px to 1232px at 1280; 281px tiles, the size the
   founder accepted to keep them aligned). Phones keep the swipe row of large tiles (297px at 402). **Captions
   rewritten from the photos, two lines each** (held to two lines): "Khelu, the plush bunny, with its speaker and
   buttons"; "A USB-C cable to charge Khelu through its tummy"; "The free parent app: your child's day at a glance";
   "Read every conversation and choose what is kept" (Frame 10 shows the app's Conversations and Privacy centre screens).
3. **"Backed by the best."** with "Kheelona is supported by", after What's included (`#backed`): the "Featured in" strip
   ([D099](D099-home-featured-in-strip.md)) at twice its size (163px tall at 1280 against 88px). The four programmes of
   the old "Backed by" card section, which it replaces (same files): NVIDIA Inception Program, Karnataka Elevate,
   nasscom startups, Founders Inc (a word, no logo file). Phones: heading and line centred, logos 2 x 2 in colour;
   700-1199px: heading centred above one row; 1200px and up: heading left, logos in one row, grey until hovered.
   Not links (no pages given).

**Revision (the founder, same night): not double size.** The strip is now about 1.5 times Featured in's height (133px
   against 88px at 1000px and up; 178px against 113px on a 402px phone; 151px at 700px, where the heading sits above
   the logos) and the logos are Featured in's size (about 30px tall on phones, 36-38px from 700px). Heading 20px on
   phones, 24px from 700px. Phones: logos 2 x 2 in colour, centred under the heading; 1000px and up: heading left,
   logos on the same line.

Checked at 402, 700, 1000, 1280 and 1440px, and Meet Khelu at 1280 (no Skip; films intact); check-seo passes; site-pages
31/31. Not pushed.
