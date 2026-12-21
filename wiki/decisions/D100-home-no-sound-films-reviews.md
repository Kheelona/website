---
title: "D100: Home: no sound; \"Watch how kids use Khelu\" films rail and \"What parents say\" after Featured in"
type: decision
updated: 2026-12-21
sources: ["the founder's instructions in a Claude Code session, 2026-12-21"]
---

# D100: No sound on the website; films and reviews move up on Home

**Status: the founder's instructions of 2026-12-21.**

1. **No sound.** "Remove the sound from the website (Hello my friend)." Until now the first tap anywhere on Home switched
   the audio on, and the "How it works" demo then greeted the visitor aloud ("Hello, my friend! …") and its buttons spoke
   in Khelu's recorded voice. Now nothing switches the audio on: the demo shows the same words, silently. The "Tap for
   sound" button is gone and the demo's note reads "Tap the buttons on Khelu or in this list." (`main.js` Sound block,
   `index.html`). The family films still play with sound when a visitor taps one to watch it.
2. **"Watch how kids use Khelu."** (the founder's "H1"; an `<h2>`, Home keeps one H1) with the line "Real videos of
   families using Khelu." (the founder wrote "kid's" and "khelu"; spelled "kids" and "Khelu"). After "Featured in"
   ([D099](D099-home-featured-in-strip.md)). The seven family films of Meet Khelu as a sideways rail with arrows and
   "1 of 7" (phones: arrows, no count; swipe), players shorter than Meet Khelu's as asked: 2:3 instead of 9:16.
   Laptops preview a film on hover; phones play the silent loop of the film fully in view; a tap opens the shared
   full-screen viewer. `#watch`; the first film keeps `id="learning-by-asking"`, the bottom bar's Watch link.
3. **"What parents say."** Meet Khelu's reviews section copied below it (the three real parent quotes, word for word,
   five stars; [D088](D088-meet-khelu-age-features-discount-reviews.md), D090). `#reviews`.
4. **The old scroll-driven reel is removed from Home** ("Real children. Real questions.", further down), so no film shows
   twice. It also held the parent quotes (now in the reviews and the films) and **the expert video (Chaitra, 0:34), which
   is no longer on Home** (still in the repo: `/video/expert/expert-clip.mp4`, `assets/img/poster-expert.webp`). Its
   reel CSS/JS stays but does nothing without the section.
5. **Shared styles.** The films head, rail arrows and count, `.pdp-rail`, `.film__len` and the review boxes moved from
   `pages/product.css` to `site.css` (after the base `.films__rail` rules), so Home and Meet Khelu use one set; Meet
   Khelu measured unchanged at 402 and 1280px.
6. Phones keep the order hero → day → Featured in → films → reviews (`order: 1`). Also: "learn throughout the day."
   highlighted (butter mark) in the day section's heading ([D098](D098-home-a-day-with-khelu.md)).

Checked at 402 and 1280px; check-seo passes; site-pages 31/31. Not pushed.
