---
title: "D096: on phones, Skip waits for the comparison and \"Have questions?\" for the films"
type: decision
updated: 2026-12-14
sources: ["the founder's instruction in a Claude Code session, 2026-12-14"]
---

# D096: Meet Khelu on phones: Skip and "Have questions?" appear later

**Status: the founder's instruction of 2026-12-14** ("skip section button must not appear till we go to compare section";
"Have questions also must not appear (text) until we go reach the videos section").

- **Phones (under 700px wide) only.** Tablets and desktops keep the behaviour of D089 and the 13 Dec QA.
- **Skip section:** hidden on phones until the comparison table (`#compare`) reaches the middle of the screen; from there on
  it works as before (it still steps aside while a Pre-order button is on screen).
- **"Have questions?" bubble:** no longer shown at the top of the page on phones. It first appears beside the films
  (`#films`), and again beside the FAQ; it stays folded away over reviews, tables and answers (13 Dec QA rule). The round
  WhatsApp button itself is always there.
- The timing now also runs with reduced motion (before, that mode never folded the bubble away).
- Code: `redesign/assets/js/pages/product.js` (classes `pdp-pre-compare`, `wa-quiet`) and `redesign/assets/css/pages/product.css`.
  Checked at 320, 360, 390, 430, 768 and 1280px: phones show no Skip at the top, films or reviews and no bubble at the top;
  768 and 1280 unchanged; no script errors.
