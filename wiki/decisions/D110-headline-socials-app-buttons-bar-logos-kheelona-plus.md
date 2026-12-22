---
title: "D110: AI learning toy headline, social buttons, app buttons, no bar flash, coloured logos, Kheelona+ question"
type: decision
updated: 2026-12-22
sources: ["the founder's instruction in a Claude Code session, 2026-12-22"]
---

# D110: six fixes from the founder's review of PR #89

**Status: the founder's instruction of 2026-12-22**, built on `growth/2026-W52/home-hero-preorder` (PR #89), checked
at 360, 390 and 1440px.

| # | Asked | Built |
|---|---|---|
| 1 | Headline "Khelu is an AI learning toy that supports brain development.", a little smaller on desktop, highlight from "AI" to "development" | Home H1: "Khelu is an" (700px and up) + "AI learning toy" in peach and "brain development." in sky (follow-up, 22 Dec), each mark on one line Phones show the mark line only. Desktop size `clamp(2.125rem, 3.4vw, 3.125rem)` (was `clamp(2.25rem, 4.3vw, 4.5rem)`): three lines at 1440px |
| 2 | LinkedIn, Instagram, YouTube and Facebook buttons in the footer | Round icon buttons (hover fades to ink; the button never moves, so no flicker) under the footer's Pre-order button (Home's own footer and `_shell/footer.html`), linking the official profiles in `seo.json` sameAs. YouTube added on 22 Dec with the founder's link `youtube.com/@kheelona.robotics` (not `@kheelona`, which belongs to someone else) |
| 3 | "Get it on Android / iOS" below the safety card | Black "GET IT ON Google Play" and "Download on the App Store" buttons under the card on Home and Meet Khelu (links from `setup.html`); side by side on phones |
| 4 | The sticky Pre-order bar flashed on load, then hid | The bar starts hidden in the HTML (`is-aside` + `inert`); `initBar` shows it only when no main Pre-order button is in view (and at once without IntersectionObserver). 0 visible frames at load on phone and desktop; it still appears after the hero |
| 5 | Backed by logos in colour | The 700px+ grey filter (hover to colour) removed; phones were already in colour. "Featured in" unchanged |
| 6 | FAQs feel scattered; say what happens without Kheelona+ | New question on Home and Meet Khelu (visible, after the price question), in both FAQPage JSON-LD: "What happens if I don't renew Kheelona+?" Khelu keeps working; nothing renews or charges without the parent's sign-up; without Kheelona+ it still works as a rhyme player. Meet Khelu's "Will Kheelona+ charge me after the 6 months?" folded into it |

Item 6 replaces [D041](D041-gate-a-round-1.md) F7 ("do not specify what happens after 6 months") with the founder's
own line. The answer does not list what stops without Kheelona+; the founder said only that Khelu stays a rhyme player.

Tracking: no event names or ids changed; the new links carry no capture attributes (autocapture only).
