---
title: "D098: Home: \"A day with Khelu\" card rail after the hero"
type: decision
updated: 2026-12-21
sources: ["the founder's instructions in a Claude Code session, 2026-12-21", "the founder's photos: product_images/Images for the website/Frame 1-6.png (outside the repo)", "content-research/home-bondu-style-2026-12-19/site.html (the 19 Dec day-card copy)"]
---

# D098: "A day with Khelu" after the Home hero

**Status: the founder's instruction of 2026-12-21.** Replicate bondu.com's second home section (its "real day" card rail)
in the Kheelona design language, right after the new hero ([D097](D097-home-hero-preorder-discount.md)), with places
for the founder's photos.

- **Heading:** "Khelu helps your child learn throughout the day." The founder labelled it "H1"; it is an `<h2>` because
  the page keeps one H1 (the hero's). The line under it: "A Day with Khelu" (the founder's "H2", kept as written).
- **Cards (six, 8:00 AM to 8:30 PM):** breakfast questions, counting games, drawing time, songs and rhymes, you read the
  day (parent app), bedtime story (night card). Titles and sentences come from the 19 Dec draft (verified facts only);
  the bubbles are illustrative dialogue.
- **Photo slots:** each card has a 1:1 slot with a striped placeholder ("Photo: <moment>"). An HTML comment in each slot
  says where the photo goes (`assets/img/day/<slug>.webp`, square, 720 px or more) and how to swap it in. **The
  placeholders must be replaced before this goes live.**
- **Phones:** cards about two-thirds of the screen wide, swipe and snap, dots below. **700px and up:** round arrow
  buttons beside the heading. Code: `redesign/index.html`, `site.css` (".dayk"), `main.js` (`initDayRail`).

## Revision, 21 Dec 2026 (the founder's photos)

The founder supplied six photos (Frame 1-6, 2048x1891) with the speech bubbles drawn into each, like Bondu's. So:

- **Bubbles and placeholders removed** from the markup and CSS; each card is now the photo, then the pastel body.
- **File names describe the photo** (lowercase, hyphens, no spaces), in `assets/img/day/`, three widths each
  (480/800/1200, plus build gap sizes 640/960): `khelu-says-hello`, `khelu-brushing-teeth`, `khelu-tea-party`,
  `khelu-why-leaves-are-green`, `khelu-story-time`, `khelu-bedtime`. Made by `tools/build-assets.sh` from the source.
- **Alt text** describes the scene and carries the words in the bubbles (text inside an image must be in its alt).
  `width`/`height`, `loading="lazy"`, `decoding="async"`, `srcset` + `sizes` on each.
- **Cards, shorter and smaller, like Bondu's:** time, a two-word title, one short line (title 16px, line 13px on
  phones). 7:30 Morning hello, 8:00 Brushing time, 11:00 Pretend play, 3:00 PM Why questions, 6:30 Story time,
  8:30 Bedtime (night card). The parent-app card is gone (no photo). Card tints follow each photo's Khelu bubble:
  pink, lilac, mint, peach, butter, night. Phone cards are 78vw wide (max 20rem) so the bubbles in the photos stay
  readable; 21rem from 700px.
- **Note for the founder:** in Frame 4 the bubble tails look swapped (the child's question points at Khelu, Khelu's
  answer at the child).
