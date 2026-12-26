---
title: "D111: One delivery date on the store, 3+ in the posts, a new Home title and description, box contents, page dates"
type: decision
updated: 2026-12-24
sources: ["the founder's instructions in a Claude Code session, 2026-12-24"]
---

# D111: Store delivery date, 3+ in the posts, Home title and description, box contents, page dates

**Status: the founder's instruction of 2026-12-24** ("Do only minimal changes in our website after taking my approval"),
built on `growth/2026-W52/K278-approved-wording-dates` from `main` at 29a27cfc.

## Context

kheelona.com already said "Lot 1 arrives before 21 February 2027" ([D107](D107-footer-delivery-date-meet-khelu-day-gallery.md)),
but the store, /thanks and the receipt email still said "Lot 1 deliveries will start soon" ([D082](D082-delivery-lot-1-soon.md)).
The blog posts, written in the dashboard, still gave Khelu's age as "3 to 7" ([D089](D089-age-3-plus-title-recognised-whatsapp.md)).
Several pages had changed words since their `lastmod`, so the IndexNow run had nothing to send.

## Choice

| # | Founder's instruction | Built |
|---|---|---|
| 1 | One delivery date everywhere: 21 Feb 2027 | `DELIVERY_TEXT` = "Lot 1 arrives before 21 February 2027" (store offer card, store FAQ, /thanks "When", receipt email for new orders, full-price mode lines). "If they are delayed," became "If it is delayed," in the store's refund text. Orders placed before 10 October 2026 keep their own line (D054) |
| 2 | "3 to 7" becomes "3+" (D089's rule set) | Eight exact-text rules at the end of `redesign/pages/_shell/facts.json` rewrite the dashboard posts at build time (no dashboard edit); one source sentence on /short-bedtime-stories-for-kids; a test holds every built page, llms.txt and pricing.md to it. Cited study titles and the llms.txt line that names the retired band stay |
| 3 | Home title "Khelu: an AI learning toy that supports brain development" (sixth round, 24 Dec; first "Khelu by Kheelona: an AI learning toy for kids aged 3+"; the fifth round's 71-character "Khelu by Kheelona is an AI learning toy that supports brain development" fails `tools/build-pages.py`'s 60-character title guard, so the founder chose the shorter one) | `<title>`, `og:title`, `twitter:title`, WebPage name, manifest |
| 4 | Home description (fifth round, 24 Dec: "Khelu is a screen-free rabbit that answers questions in your child's own language, then asks questions in return, so they learn to think, explain and speak up. Less screen time. More conversation. More confidence.") | meta, `og:`, `twitter:`, WebPage description. Longer than 160 characters: `tools/check-seo.py` (120-160) prints one finding, accepted by the founder. The first version was "Khelu by Kheelona is an AI learning toy that supports brain development." (72 characters) |
| 5 | Home FAQ "What is Khelu?" starts with "Khelu is an AI learning toy that supports brain development." (fifth round, 24 Dec: the whole answer is the founder's words, AI mode and Story mode, no Bluetooth mode in this answer) | Visible answer and its FAQPage entry |
| 6 | In the box: Khelu, a charging cable and a quick-start guide (fifth round, 24 Dec; first version "a USB-C cable and a guide") | Product page (perks, chip, "In the box" list), store, /terms, /refund, /setup, pricing.md, app legal mirrors, offer perks. /terms and /refund show "Last updated: 24 December 2026" |
| 7 | The two dashboard-only posts' covers, smaller | Code `head` entries (screen-time-child-sleep, screen-time-during-diwali-holidays): the same pictures as 1200 px WebP + 640 px phone WebP + a 1200 px share card |
| 8 | Dates match the words | Sitemap `lastmod`, WebPage/Article `dateModified` and visible "Last updated" moved to the day each page's words last changed (K-195 method): Home, product, /safety, /team, /setup, /shipping, /refund, /terms, the guides and 13 posts. /privacy and /contact are unchanged |

Update 2026-12-24 (fifth round): the founder approved new wording. Home description (row 4), the whole "What is Khelu?" answer (row 5)
and the box words (row 6: "charging cable", "quick-start guide", also the product page's "In the box" list labels) changed; the two photo captions
that still said "USB-C cable" ("A charging cable to charge Khelu through its tummy" on Home, "Charges with its charging cable" on the product page)
follow. The Home title is not changed: `build-pages.py` caps titles at 60 characters, and the founder's sentence is longer.

Not changed (the founder: "don't change"): "Order by" text, the store layout, the Kheelona+ answer, the encrypted-data line,
robots.txt, the Microsoft feed's `availability_date`, the 404 page, the store meta description.

## What follows

After merge: the deploy's IndexNow run sends the 24 December URLs; the 13 and 22 December ones need
`gh workflow run indexnow.yml -f days=13`. If the merge is after 24 December, the 2026-12-24 dates become the merge day.
The live alt text of the Diwali post's cover describes a child who is not in the picture; it is kept until the founder
approves a fix.

**Update 2026-12-24 (K-279).** One new section, "Is an AI toy right for a child under five?", sits right after the answer box in "What to look for in a safe AI toy" (a story-overrides `insert` before "What do child-safety groups say about AI toys?"; Common Sense Media's under-5 advice as the page's own source 2, then Khelu 3+, a grown-up nearby at 3, microphone only on a press with a light, every conversation readable). Approved by the founder in chat on 24 December 2026 ("do this"); branch `growth/2026-W52/K279-safety-article`, built on this one.
