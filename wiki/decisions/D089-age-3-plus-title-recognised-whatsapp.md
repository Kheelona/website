---
title: "D089: Khelu is for ages 3+ everywhere; Meet Khelu title \"Khelu: AI rabbit for kids\"; Recognised by under the reviews; WhatsApp thought cloud"
type: decision
updated: 2026-12-13
sources: ["the founder's instructions in a Claude Code session, 2026-12-13", "test/guards/banned-phrases.data.ts (open-ended-ages)", "D009", "D061", "src/content/en-IN/stories/posts.generated.json"]
---

# D089: ages 3+ everywhere, the "AI rabbit for kids" title, Recognised by after the reviews, and the WhatsApp thought cloud

**Status: the founder's instructions of 2026-12-13.** Branch `growth/2026-W50/meet-khelu-page-redesign`; local only, not pushed.

**1. The age band is "3+" everywhere this repo writes it** (the founder: "yes switch everything to 3+"). One rule set, applied to
redesign sources (pages, shell, `seo.json`, `llms.txt`, `pricing.md`, the story overrides and generator), src/content (FAQs, store,
share text, legal pages, feeds) and the tests: "ages 3 to 7" → "ages 3+", "aged 3 to 7" → "aged 3+", "a 3 to 7 year old" → "a child aged
3+", "3 to 7 year olds" → "children aged 3+". The Product schema drops `suggestedMaxAge` (min 3 only); its "Ages" property reads "3+".
URLs and anchors keep "3-to-7" (no broken links). "Not a toy for children under 3" stays everywhere.
- **Supersedes D009/D061 for the age 3.** The open-ended-ages guard stays red on every other age with no ceiling ("2+", "5 and up");
  3 alone may stand without one. Its reason was that "3+" has no ceiling and, beside "AI toy", invites toddler use; the founder decided
  otherwise. **The legal pages (/terms, /privacy) now say "aged 3+"; they were approved in D067 and should go back to legal review.**
- **Not changed here:** the 13 dashboard posts whose own text still says "3 to 7" (18 mentions; their bodies come from admin.kheelona.com
  on every live build): edit them in the dashboard's Blog. The never-served store demo keeps its text.
- The frozen mockups (wiki/raw) are not edited: tests read them through `withMockupFacts` (D082's delivery line + D089's band).

**2. Meet Khelu title:** "Khelu: **AI rabbit** for kids" (supersedes D087's "Khelu - AI rabbit"); the line under it stays "A toy that
supports brain development." The eyebrow reads "Age 3+" (D088).

**3. Recognised by** moves from after the offer card to straight after the reviews. Phones: two rows of two equal tiles; laptops: one row
of four equal tiles.

**4. WhatsApp float on /products/khelu:** as on the store, a smaller 44px button with a "Have questions?" thought cloud beside it
(`.wa__think` in the shared shell, shown only by the product page's stylesheet).
