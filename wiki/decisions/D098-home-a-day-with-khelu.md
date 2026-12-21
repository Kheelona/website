---
title: "D098: Home: \"A day with Khelu\" card rail after the hero"
type: decision
updated: 2026-12-21
sources: ["the founder's instruction in a Claude Code session, 2026-12-21", "content-research/home-bondu-style-2026-12-19/site.html (the 19 Dec day-card copy)"]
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
