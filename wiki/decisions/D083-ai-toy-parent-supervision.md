---
title: "D083: the legal pages say Khelu is an AI toy, to be used under a parent's supervision"
type: decision
updated: 2026-12-12
sources: ["the founder's instruction in a Claude Code session, 2026-12-12", "redesign/pages/terms.html", "redesign/pages/privacy.html", "src/content/en-IN/legal/terms.ts", "src/content/en-IN/legal/privacy.ts"]
---

# D083: the legal pages say Khelu is an AI toy, to be used under a parent's supervision

**Status: the founder's instruction of 2026-12-12.** Nothing here is live until the pull request is merged.

**Context.** The terms already said "If your child is 3, keep a grown-up nearby" (section 9) and "Khelu doesn't replace you:
stay close" (section 12), but no page said plainly that Khelu is an AI toy for use under a parent's supervision. The founder
asked for it in the privacy policy and the terms.

**Choice.** One plain sentence, in three places, the same facts each time:

- `/terms`, the short version, item 6 "Who it's for.": "… Khelu is made for children aged 3 to 7. It's an AI toy: use it
  under a parent's supervision."
- `/terms`, section 9 "Who Khelu is for.", a new second paragraph: "Khelu is an AI toy. Children should use it under a
  parent's or guardian's supervision."
- `/privacy`, section 1, the children paragraph: "Khelu is made for children aged 3 to 7. Khelu is an AI toy: children should
  use it under a parent's or guardian's supervision. This website, …"

The app's mirrors (`src/content/en-IN/legal/terms.ts`, `privacy.ts`) carry the same words with the source spelling. Both pages
already say "Last updated: 12 December 2026", so no date moves; `sitemap.xml` is unchanged.

**Why.** A parent should read, before and after paying, that Khelu is an AI toy and that a grown-up stays involved. The
sentence adds no claim about what Khelu does and no new age band (3 to 7 stays, D009).

**Not changed.** The short-version list keeps eight items (no new card, so the phone layout is unchanged); `/safety`, the
product page and the store carry no new sentence (a later decision can add one).
