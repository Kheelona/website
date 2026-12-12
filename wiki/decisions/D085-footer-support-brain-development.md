---
title: "D085: the kheelona.com footer line reads \"We make AI toys that support brain development.\""
type: decision
updated: 2026-12-12
sources: ["the founder's instruction in a Claude Code session, 2026-12-12", "redesign/pages/_shell/footer.html", "redesign/index.html"]
---

# D085: the kheelona.com footer line reads "We make AI toys that support brain development."

**Status: the founder's instruction of 2026-12-12.** Committed on branch `growth/2026-W50/footer-brain-development`; not pushed, not live.

**Choice.** The footer line on every kheelona.com page changes from "We make AI toys that **develop brains.**" to "We make AI toys
that support **brain development.**" ("brain development." keeps the sky highlight, `mark mark--sky`). The founder wrote "supports";
the line uses "support" to agree with "toys". One source, `redesign/pages/_shell/footer.html`, rebuilt into every page by
`tools/build-pages.py` (40 pages and the 404), and the home page's own copy in `redesign/index.html`.

**Not changed.** The store's footer (store.kheelona.com `/` and /thanks) keeps no tagline (D081; the founder's answer of 12 December:
"site only").

**Claims note.** [D016](D016-brain-wording.md) keeps brain development as a topic and not as something Khelu does, and the
banned-phrases rows R15 ("Kheelu helps … brain", "supports your child's brain development", "a brain-development toy") stay as they
are. The new line is a company statement in the footer, and the guards pass. A product page sentence that says Khelu develops a
child's brain is still banned.
