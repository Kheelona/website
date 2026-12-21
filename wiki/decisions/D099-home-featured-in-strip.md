---
title: "D099: Home: slim \"Featured in\" press strip after A day with Khelu"
type: decision
updated: 2026-12-21
sources: ["the founder's instruction in a Claude Code session, 2026-12-21 (the three links below, as given)"]
---

# D099: "Featured in" strip on Home

**Status: the founder's instruction of 2026-12-21.** A small, wide strip of press mentions as the next section after
"A day with Khelu" ([D098](D098-home-a-day-with-khelu.md)); each publication is clickable and goes to the link the
founder gave.

| Publication | Link (the founder's) |
|---|---|
| CNA (channelnewsasia.com) | https://youtu.be/hFRiw6VbH9c?t=53 (the CNA video, from 0:53) |
| YourStory | https://yourstory.com/companies/kheelona |
| South First | https://thesouthfirst.com/karnataka/ai-toys-voice-dubber-and-eagle-inspired-drone-how-bengaluru-tech-summit-opened-doors-for-innovative-startups |

- **Build:** `<section class="press" id="featured-in">` with an `<h2>` "Featured in" (Glory 650, ink, sentence case like the site's headings; 18px phones, 22px from 700px; the founder, 21 Dec) and a list
  of three links; `target="_blank" rel="noopener"` plus hidden "(opens in a new tab)" text for screen readers. Grey
  (`--ink-3`, readable contrast) until hover. Hairlines above and below; about 135px tall on phones. Phones keep it right
  after the day rail (`order: 1`). Code: `redesign/index.html`, `site.css` ("1c · Featured in").
- **Logos (the founder asked to fetch them, 21 Dec):** each publication's own logo file from its website, fetched
  21 Dec 2026: CNA `channelnewsasia.com/sites/default/themes/mc_cna_theme/images/logo.svg` (SVG, only paths and
  gradients, checked) → `assets/img/press/cna-logo.svg`; YourStory `images.yourstory.com/content.ys.com/media/images/
  logos/YourStory.png` (326x64) → `yourstory-logo.webp` (lossless); South First `media.thesouthfirst.com/.../2026/01/
  The-south-First-Logo-South-First.webp` (327x150) → `south-first-logo.webp`. Phones: the logos in full colour (the founder,
  21 Dec). 700px and up: greyscale at 62% until hover or focus; the label is vertically centred on the logos' line and
  set further left (gap 4.5rem). Each link has an aria-label "<name> (opens in a new tab)"; each img has the name as alt.
- Checked at 402 and 1280px; check-seo passes; site-pages 31/31. Not pushed.
