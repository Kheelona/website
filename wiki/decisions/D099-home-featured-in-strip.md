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

- **Build:** `<section class="press" id="featured-in">` with an `<h2>` "Featured in" (small uppercase label) and a list
  of three links; `target="_blank" rel="noopener"` plus hidden "(opens in a new tab)" text for screen readers. Grey
  (`--ink-3`, readable contrast) until hover. Hairlines above and below; about 135px tall on phones. Phones keep it right
  after the day rail (`order: 1`). Code: `redesign/index.html`, `site.css` ("1c · Featured in").
- **Logos:** none of the three logos was in the repo or on the founder's Mac, so the names are set in our type for now.
  To add the real logos: files in `assets/img/press/`, each as an `<img>` with the publication's name as alt.
- Checked at 402 and 1280px; check-seo passes; site-pages 31/31. Not pushed.
