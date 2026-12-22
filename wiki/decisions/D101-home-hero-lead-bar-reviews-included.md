---
title: "D101: Home: hero lead in 3 lines, no Watch in the sticky bar, smaller reviews, \"What's included\" section"
type: decision
updated: 2026-12-21
sources: ["the founder's instructions in a Claude Code session, 2026-12-21 (with a reference screenshot of four product tiles)", "the founder's images: product_images/Images for the website/Frame 7-10.png (outside the repo)"]
---

# D101: Hero lead, sticky bar, reviews, "What's included"

**Status: the founder's instructions of 2026-12-21.**

1. **Hero lead in 3 lines.** 1000px and up the long lead ("Khelu answers questions in your child's own language, then
   asks…") is 30em wide: 3 lines at every width measured (1000, 1180, 1280, 1366, 1440, 1600, 1920px; it was 4-5 lines
   from 700 to 1179px). 700-999px, where the copy column is too narrow, shows the short phone lead (2-3 lines). Phones
   are unchanged (the short lead, 2 lines at 402px). `site.css` hero block.
2. **No "Watch" in the sticky bar.** Home's bottom bar keeps only "Pre-order Khelu" (`cta=hero`). The removed link
   (`#learning-by-asking`, `cta=hero-film`) was the last place on the static site sending `hero-film`; the
   [tracking inventory](../site/tracking-inventory.md) says so. Its CSS (`.ctabar__watch`) stays, unused.
3. **Smaller review boxes** on Home only ([D100](D100-home-no-sound-films-reviews.md)): less padding, 18px stars,
   quote 15px (was 17px), caption 13px; phones show 74% of a box (was 84%). Meet Khelu's boxes unchanged.
4. **"What's included with Khelu?"** (the founder's "H1", an `<h2>`) with "You become a part of the Kheelona learning
   ecosystem." (the founder's "Eco-system"), after the reviews (`#whats-included`). Four square tiles in the hero's
   table colour, a caption under each (2 x 2 on phones, 4 in a row from 700px), after the founder's reference.
   **Image placeholders** until the founder's images (an HTML comment in each tile: `assets/img/included/<slug>.webp`,
   square, 720px+); **captions are the site's own facts** until the founder's text: "Khelu, the plush toy", "Charger",
   "Quick-start card" (in the box, `pages/products/khelu.html` line 289), "Free parent app + 6 months of Kheelona+" (FAQ
   "Will Kheelona+ charge me…"). **The placeholders must be replaced before this goes live.**

Checked at 402 and 1280px; check-seo passes; site-pages 31/31. Not pushed.

## Revision, 21 Dec 2026 (the founder's images, bigger)

The founder added Frame 7-10 (2000x2000): Khelu with a tummy close-up, the USB-C cable in Khelu's tummy panel, the
parent app's Activity screen, and its Conversations + Privacy centre screens. They replace the placeholders, as
`assets/img/included/{khelu-plush-toy, khelu-usb-c-charging, kheelona-parent-app-activity,
kheelona-parent-app-conversations}` (480/800/1200 + gap sizes), each with an alt that says what it shows. No image is a
quick-start card, so the captions now match the images: "Khelu, the plush toy", "USB-C charging cable", "Free Kheelona
parent app", "Every conversation, in the app" (until the founder's text). **Bigger images** (the founder): phones show
a sideways swipe row of large tiles (74vw, max 20rem: 297px at 402, was 2 x 2 at about 175px); 700px and up four in a
row reaching a little past the text column (305px each at 1280, was 285px). A hairline edge over each image so white
images keep an edge on the white page.
