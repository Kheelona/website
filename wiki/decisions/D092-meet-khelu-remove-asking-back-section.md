---
title: "D092: Meet Khelu drops the \"What asking back sounds like\" section"
type: decision
updated: 2026-12-13
sources: ["the founder's instruction in a Claude Code session, 2026-12-13"]
---

# D092: the "What asking back sounds like" section is removed from Meet Khelu

**Status: the founder's instruction of 2026-12-13.** Branch `growth/2026-W50/meet-khelu-page-redesign`; local only, not pushed.

- **What went:** section 8 of `redesign/pages/products/khelu.html` (`#ask`): the three example-chat tabs (the moon, the dosa pan,
  spider legs), its "Two languages" link and its secondary Pre-order button (`data-ph-capture-attribute-cta="product-ask"`).
- **Why:** the founder asked for it to be removed; it follows D089's removal of "The AI toy that asks back" as a tagline.
- **Kept:** the tab script in `redesign/assets/js/pages/product.js` and the `.pdp-ask`/`.pdp-chat` styles (both do nothing without
  the markup), and the `product-ask` value in `src/lib/tracking/cta.ts` (tracking parity: IDs are never deleted; it simply fires no
  more). The steps section now runs straight into "How it works".
