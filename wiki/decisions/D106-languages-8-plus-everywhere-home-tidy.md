---
title: "D106: \"8+ Indian languages\" everywhere; Home: languages unpinned, offer removed, closing card \"Gift your kids a learning toy that they love\""
type: decision
updated: 2026-12-22
sources: ["the founder's instructions in a Claude Code session, 2026-12-22"]
---

# D106: 8+ Indian languages everywhere; Home tidied

**Status: the founder's instructions of 2026-12-22.**

1. **Languages, everywhere on the site:** "Speaks English, Hindi, Kannada and 7 more Indian languages" becomes
   **"Speaks English and 8+ Indian languages, including Hindi and Kannada"** (and "Khelu speaks …" the same); the
   "10 languages" chip and heading on Meet Khelu become **"8+ Indian languages"**. Sources changed: Meet Khelu
   (FAQ + its structured data, the chips, the mode card, the specs), six guide pages, `pages/_shell/facts.json` (so
   imported stories that say "10 languages … Spanish and French" now read the new line), `seo.json`, `llms.txt`, Home's
   structured data, and the Microsoft Shopping feed (`src/content/en-IN/feeds/microsoft-shopping.ts`; its approved
   fixture gained the same 9 bytes, as with D082 and D089). Supersedes the 24 Nov approved line (D070/B7a). The count
   follows the app's language list ([D104](D104-home-languages-banner-closer.md)): 8 Indian languages out of alpha,
   plus English. Not changed: the old React components under `src/components` (not served).
2. **Less space between the languages and the closing card:** the languages section is no longer pinned to the scroll
   (it was 380vh on laptops and one full screen on phones); it is now an ordinary section (about 606px tall at 402 and
   at 1280px), so the page scrolls past it in one go. **The greetings take turns by themselves on every screen** (every
   2.6s while on screen, as on phones before), and a tap on one picks it. Phones keep the moving banner (D104).
3. **"Bring Khelu home." (the offer card, `#offer`) is removed from Home.** `home-offer` and Home's `share-whatsapp` are
   no longer sent ([tracking inventory](../site/tracking-inventory.md)). The site-pages test now expects one sticker on
   Home (the hero's), not two.
4. **The closing card's heading is "Gift your kids a learning toy that they love."** (the founder wrote "Love"; sentence
   case, highlight on "they love."), and it shows **the "Why questions" photo** from A day with Khelu
   ([D098](D098-home-a-day-with-khelu.md)) in place of the Khelu picture, on phones too (below the text), with the
   photo's alt text.

Checked at 402 and 1280px (no console errors); check-seo passes; site-pages 31/31; the feed and wording-guard tests pass.
Not pushed.
