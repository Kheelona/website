---
title: "D104: Home: languages after safety (8+ Indian languages, moving banner on phones); \"Bring home a toy that asks back\""
type: decision
updated: 2026-12-22
sources: ["the founder's instructions in a Claude Code session, 2026-12-22, with a screenshot of the app's language list (English, Hindi checked; Marathi, Bengali, Punjabi, Telugu, Kannada Beta; Gujarati, Tamil; Assamese and Malayalam Alpha)"]
---

# D104: Languages and the closing card on Home

**Status: the founder's instructions of 2026-12-22.**

1. **Safety card on phones** ([D103](D103-home-safety-card.md)): 3.5rem between the button and the phone (was 1.5rem),
   so the rising phone never comes near the button (closest measured: 25px at 402px).
2. **Backed by the best on phones** ([D102](D102-no-skip-button-backed-strip.md)): the Karnataka seal and "Karnataka
   Elevate" are one logo (one line); two columns, each centred on one line: NVIDIA over nasscom, Karnataka Elevate over
   Founders Inc (centres measured 107 / 262px at 402px).
3. **"It speaks your home language." moves up**, right after the safety card (it was further down), with:
   - the eyebrow **"8+ Indian languages"** (was "10 languages");
   - **nine languages**, the app's list without the two marked Alpha (Assamese, Malayalam): English, Hindi, Marathi,
     Bengali, Gujarati, Punjabi, Tamil, Telugu, Kannada (greetings in each script; new: Marathi नमस्कार, Gujarati
     નમસ્તે, Punjabi ਸਤ ਸ੍ਰੀ ਅਕਾਲ);
   - **phones: the list runs as a banner**, right to left without end (a copy of the list hidden from screen readers;
     about 34px a second; a held finger pauses it), while the big greeting and the highlighted chip keep changing
     every 2.6s. No banner with reduced motion. Laptops unchanged (the scroll-driven greetings, now nine).
4. **"Bring home a toy that asks back."** Meet Khelu's closing card (`#close`), after the languages: eyebrow, heading,
   "For your own child, or as a gift…", the ghost Pre-order button (`data-cta-secondary`, so the sticky bar stays;
   `cta=finale`, an existing name), price line, refund and Lot 1 lines, WhatsApp help. **Phones: no Khelu picture**
   (the founder); 700px and up as on Meet Khelu. The closing card's CSS moved from `pages.css` to `site.css` (shared).

**Open for the founder:** the rest of the site still says "English, Hindi, Kannada and 7 more Indian languages" (10)
in the structured data, Meet Khelu's FAQ and five guide pages; Home now says 8+ Indian languages (9 in all). And the
closing card's "Lot 1 deliveries will start soon" (D082) sits on the same page as the hero's "Arrives before 21 Feb"
(D097).

Checked at 402 and 1280px; check-seo passes; site-pages 31/31. Not pushed.
