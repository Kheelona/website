---
title: "D087: the Meet Khelu title reads \"Khelu - AI rabbit\", then \"A toy that supports brain development.\""
type: decision
updated: 2026-12-13
sources: ["the founder's instruction in a Claude Code session, 2026-12-13", "redesign/pages/products/khelu.html", "test/guards/banned-phrases.data.ts (R15 rows)"]
---

# D087: the Meet Khelu title reads "Khelu - AI rabbit", then "A toy that supports brain development."

**Status: the founder's instruction of 2026-12-13.** Branch `growth/2026-W50/meet-khelu-page-redesign`; committed locally, not pushed.

**Choice.** In the buy box at the top of `/products/khelu` ([D086](D086-meet-khelu-gallery-and-chilli-buy-buttons.md)) the H1 changes from
"Khelu talks back. The good kind." to "Khelu - **AI rabbit**" ("AI rabbit" keeps the peach highlight), and the line under it from "A soft
plush rabbit that answers every why, then asks one back." to "A toy that supports brain development." The founder typed "khelu"; the
toy's name keeps its capital everywhere. The eyebrow ("The AI toy that asks back · Ages 3 to 7"), the title tag and the meta description
are unchanged.

**Claims note.** [D016](D016-brain-wording.md) keeps brain development as a topic, not as something Khelu does, and the R15 rows ban
"supports your child's brain development" and "a brain-development toy". The new line is the founder's own wording, close to the footer's
company line ([D085](D085-footer-support-brain-development.md)); it matches no banned pattern, and the banned-phrase, rejected-wording and
site-pages tests pass. It is the first product-page sentence that ties the toy to brain development, so it should go through the claims
review before launch.
