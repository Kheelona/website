---
title: "D113: Khelu's own voice and safety layer, and AWS named on /privacy"
type: decision
updated: 2026-12-26
sources: ["the founder's answers and approvals in a Claude Code session, 2026-12-26 (voice and safety wording A and B approved; AWS added to /privacy; nothing about a safety check)"]
---

# D113: Khelu's own voice and safety layer, and AWS named on /privacy

**Status: the founder's instruction of 2026-12-26** ("Do only minimal changes in our website after taking my approval"),
built on `growth/2026-W52/voice-safety-layer-wording`.

## Context

[D058](D058-follow-the-live-code-check-2026-10-14.md) item 1 worded the safety line as child-safety rules and the age,
"with Google's safety filters on top". The founder confirmed on 26 December that Khelu runs on Kheelona's own voice
system with its own safety layer, so that wording is no longer true. He also asked that /privacy name AWS.

## Choice

The smallest edit that reads correctly. No new feature is described, and nothing is said about a safety check, alerts or
staff reading conversations anywhere.

| Place | Now says |
|---|---|
| Safety line on Home and Meet Khelu (FAQ, visible and FAQPage), the Meet Khelu spec "Safety" item, llms.txt, pricing.md | "…with our own safety layer on top." The Meet Khelu spec item and its llms.txt copy open "Khelu's replies come from an AI model…" |
| /privacy (age item), /terms (two places), /safety "Replies:", /setup, /ai-toys-for-kids-in-india | "…given child-safety rules and your child's age, with our own safety layer on top." ("on every conversation" is dropped) |
| Posts "Should kids use AI", "What to look for in a safe AI toy", "Questions parents ask about AI toys" | the same words, through exact-text rules in `redesign/pages/_shell/facts.json` (the dashboard text is not edited) |
| Safety article, section "Is an AI toy right for a child under five?" | adds: "Khelu uses our own voice layer, crafted for children, with a safety layer that helps keep conversations on track." |
| /privacy, "Everyone who handles your data" | Amazon Web Services (AWS) is named first among the companies |
| /privacy, "Where:" | "India, on Amazon Web Services (AWS), with a backup on Google Cloud." |

Page dates for every page whose words changed: 2026-12-26 (`seo.json`, /privacy and /terms "Last updated", the pillar's
`dateModified`, the three posts' `updated`, llms.txt and pricing.md). The app text mirrors in `src/content/en-IN` follow
(`privacy.ts` `approvedOn` 2026-12-26, per the /privacy rule).

## The guard

`test/guards/banned-phrases.data.ts` entry `safety-layer` stops refusing exactly two phrases, "with our own safety layer
on top" and "with a safety layer that helps keep conversations on track"; every other "safety layer", the "age-graded …"
wordings and "every reply … passes" are still refused, and the planted examples are still red. The retired
"Google's safety filters" is refused on the built output (`test/guards/retired-safety-wording-built.test.ts`: every built
page, the articles, llms.txt and pricing.md), not in the data file, because the journal sync also reads every dashboard
post, which keeps the old words until the facts rules rewrite them at build time.

## Not changed

History (older decisions and logs, `wiki/site/pages/*`), the frozen mockups ([D046](D046-gate-a-approved.md); the
deviation rules in `test/e2e/support/deviations.ts` keep the mockup's words and take the new words on the build side),
the committed post snapshot and journal fixtures, the Storybook stories, and every other sentence on /privacy and /terms.
