---
title: "D091 (reverted): four sales cards in the Meet Khelu gallery (buttons, asks back, offline, parent app); a size card waits for the measurements"
type: decision
updated: 2026-12-13
sources: ["the founder's instruction in a Claude Code session, 2026-12-13", "iot-firmware/MEDIA-JUKEBOX.md (6 buttons)", "khelu-packaging/leaflet/Leaflet-Questions.md (charge 6¼ h, play 4 h)", "redesign/pages/products/khelu.html (FAQ: Story mode, no Wi-Fi; languages)"]
---

# D091: sales cards in the Meet Khelu gallery

**REVERTED, 2026-12-13 (the founder: "revert back, delete all created images").** The five cards, their 880w variants, the
`tools/gallery-cards/` template and the gallery changes are removed; the gallery is back to its 8 slides of D086. Kept: the specs row
"Size: 35 × 24 × 24 cm (height × width × depth)", the founder's own measurement.

**Status: the founder's instruction of 2026-12-13** ("create 5 descriptive images": one with the dimensions, one pointing at the
buttons, one about offline music, and what sells). Branch `growth/2026-W50/meet-khelu-page-redesign`; local only, not pushed.

- **Source:** `redesign/tools/gallery-cards/cards.html` (1200 × 1200, Glory + Instrument Sans, the ear pastels), rendered by
  `node tools/gallery-cards/render.mjs` into `assets/img/gallery/<id>-1200.webp` and `-640.webp` (local asset step; outputs committed,
  `assets/gen/variants.json` gains their 880w variants).
- **Cards:** *Every button, one job* (volume, light ring, on/off, the Khelu button for stories and songs, previous/next, press to talk,
  USB-C "charges in about 6¼ h", from the firmware's six buttons and the leaflet); *It answers. Then it asks back* (the page's moon example,
  marked illustrative; English, हिन्दी, ಕನ್ನಡ + 7 more, 10 languages); *No Wi-Fi? Still playing* (Story mode: stories, poems and jingles,
  the FAQ's own claim); *You're always in the loop* (read every chat, delete any, mic on only after a press, no camera or screen, can't
  browse the internet; the app screen tagged "Example account").
- **Gallery order (9):** Khelu, buttons, Learning by asking, asks back, Advik, offline, Counting out loud, parent app, Two languages. The
  plain tummy photo, the bare app screenshot and the duplicate studio photo left the gallery. The counter moved to the bottom right.
- **Size card: not shown.** Khelu's height, width and weight are not known (the box spec only estimates "30-35 cm tall"; the specs are
  F4 placeholders). The card renders with pink "to fill" marks as `tools/gallery-cards/size-draft-*.webp`, never deployed. Fill `FACTS.size`
  in cards.html, re-render, then add it as slide 2.

**Update, same day (the founder):** every card is on a plain white ground, and the seated Khelu casts a soft floor shadow. Khelu measures
**35 × 24 × 24 cm** (height × width × depth; the founder, 13 Dec 2026): the size card is filled (35 cm tall, 24 cm wide, 24 cm deep,
about 4 h of play) and is slide 2 of 10; the page's specs gain "Size: 35 × 24 × 24 cm". Weight is still unknown, so the card shows depth instead.
