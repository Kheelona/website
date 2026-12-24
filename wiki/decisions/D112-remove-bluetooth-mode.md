---
title: "D112: Bluetooth mode is removed from the whole website"
type: decision
updated: 2026-12-24
sources: ["the founder's instruction in a Claude Code session, 2026-12-24 (D111 sixth round: Bluetooth mode off the whole website)"]
---

# D112: Bluetooth mode is removed from the whole website

**Status: the founder's instruction of 2026-12-24** ("Do only minimal changes in our website after taking my approval"),
built on `growth/2026-W52/remove-bluetooth-mode`, stacked on the D111 branches (PR #91, then PR #92).

## Context

[D111](D111-store-delivery-date-3-plus-posts-home-title-dates.md) (fifth round) rewrote Home's "What is Khelu?" answer
without Bluetooth mode. The founder then asked for the mode to go from the whole website, not only that answer.

## Choice

The smallest edit that reads correctly: the Bluetooth part is dropped, and where a sentence counted the modes it now
names AI mode and Story mode without a number. No new claim.

| Place | Now says |
|---|---|
| /products/khelu, "How it works" | no Bluetooth card; "AI mode needs your home Wi‑Fi. Story mode works without it."; Modes row "AI mode (home Wi‑Fi) · Story mode (no Wi‑Fi needed)" (also the Product JSON-LD "Modes" value on Home and the product page) |
| The six guides that listed modes | "It has AI mode (home Wi-Fi) and Story mode (offline)." (the bunnies guide's list item: "AI mode (home Wi-Fi) and Story mode (offline).") |
| /ai-toys-for-kids-in-india FAQ "Does Khelu need Wi-Fi?" (visible and FAQPage), /setup, llms.txt | the Bluetooth clause is dropped |
| Microsoft Shopping feed, app text mirrors (`faqs.ts`, `setup.ts`, `kheelu/page.ts`) | the same words |

Page dates for every page whose words changed: 2026-12-24 (`seo.json`, the guides' "Last updated" and `dateModified`).

## Not changed

History (older decisions and logs, `wiki/site/pages/*`), the unserved legacy mode data (`src/content/en-IN/products/kheelu/product.ts`
and its test, the `page.ts` tone map), the icon, the Storybook stories and the component tests' own fixtures, the frozen
mockups ([D046](D046-gate-a-approved.md); `test/e2e/support/deviations.ts` keeps the mockup's words).
