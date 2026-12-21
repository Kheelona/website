---
title: "D105: Home: the old chapters between the closing card and the offer are removed"
type: decision
updated: 2026-12-22
sources: ["the founder's instruction in a Claude Code session, 2026-12-22: below the Pre-order section, up to the Bring Khelu home section, remove everything"]
---

# D105: Old chapters removed from Home

**Status: the founder's instruction of 2026-12-22.** Everything between "Bring home a toy that asks back."
([D104](D104-home-languages-banner-closer.md), its eyebrow is "Pre-order") and "Bring Khelu home." (the offer) is gone
from Home. Home now runs: hero, A day with Khelu, Featured in, films, reviews, What's included, Backed by the best,
safety card, languages, Bring home a toy that asks back, **Bring Khelu home** (offer), FAQ, guides for parents.

**Removed sections (10 ids):** the statement "Khelu answers. Then it asks back."; `#how` "No typing. Just press and
ask." (the button demo); `#asks` "Why is the sky blue?"; `#asks-cta`; `#day` "A day with Khelu, from breakfast to
bedtime"; `#remembers` "Yesterday's question. Today's adventure."; `#modes` "Bedtime stories. No Wi‑Fi needed.";
`#app` "Watch their curiosity grow."; `#safety` "What Khelu does, and what it won't." (five facts); `#privacy` "Privacy
comes first."; `#why` "Talking helps young brains grow.". No page linked to any of them.

**Code:** their scripts are removed from `main.js` (several would have thrown without their sections), and so is the
unused sound module (no sound since [D100](D100-home-no-sound-films-reviews.md)). **Bug found and fixed here:** since
D100 the old film reel's script threw on Home (its section was gone), which stopped the rest of `main.js` on Home
(film previews on hover, the sticky bar switching to `sticky-bar`, the pointer layer). Now no console error on phone
or desktop; the bar reports `sticky-bar` after the hero again. Their CSS stays, unused.

**Tracking:** `home-why`, `home-asks`, `home-asks-learn` and the old safety section's `safety` are no longer sent from
Home ([tracking inventory](../site/tracking-inventory.md)).

check-seo passes; site-pages 31/31. Not pushed.
