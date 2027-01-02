---
title: "Gate A open items: what the founder answered on 2026-10-11 and what runs on working defaults"
type: tracker
updated: 2026-10-14
sources: ["read-only sweep of open-questions, APPROVAL §3, home.md, strategy, D030-D039, claims, gaps, legal-requirements, policies, cmo-review (general-purpose agent, 2026-10-11 10:00 PDT)", ../raw/feedback/2026-10-11-gate-a-answers.md, ../decisions/D040-films-move-to-new-site.md, ../decisions/D041-gate-a-round-1.md, ../decisions/D042-policy-display-answers.md]
---

# Gate A open items (2026-10-11)

On 2026-10-11 a read-only sweep listed every website question still waiting on the founder (D030
scope). The founder answered 24 of them in one sitting
([raw](../raw/feedback/2026-10-11-gate-a-answers.md); [D040](../decisions/D040-films-move-to-new-site.md),
[D041](../decisions/D041-gate-a-round-1.md), [D042](../decisions/D042-policy-display-answers.md)). Then they
asked the main session to carry on alone.

**Working defaults.** Every other item below runs on its recommended option. That is the main session's
working assumption, **not a founder decision**. The founder can override any row; each default is logged
here so nobody re-asks it as new. Items marked **fact** need a fact only the founder has. Until it arrives,
the site states nothing about it.

## 1. Answered by the founder on 2026-10-11

| Item | Answer | Record |
|---|---|---|
| G1 button label | "Pre-order Kheelu" everywhere | D041 |
| Hero headline | None of A-E; new options with a hook, the founder picks | D041; [home.md](pages/home.md) round 2 |
| Price sentence | (d) | D041 |
| G2 contrast | White on Chilli kept (accepted exception) | D041 |
| G-06 laptop nav plus hero | Allowed on laptops only | D041 |
| G4 motion; G-09 sticky bar; bar amount | Approved; stays until the card's button; "₹499 today" big | D041 |
| G8/G5 URLs; G7 crawlers | Drop `/playos` and the 2-year-old article (301s); allow all but Bytespider | D041 |
| Training clause on Home | Keep | D041 |
| F7 Kheelona+ after 6 months | Don't specify; keep the topic out of most places | D041 |
| Films (G3) | Move to the new site; film 6 caption rewritten (AI mode); film 1 label kept; subtitles ship as they are; no endorsement-disclosure line, a proof line instead | D040 |
| AI-made images | Disclosed on the Terms page | D041 |
| Children | More DS children, each once; Myra (3½) may appear alone | D041 |
| Box contents (F4) | Kheelu plush toy, charger, quick-start card | D041 |
| "First 500 units" | Once, in the price FAQ | D041 |
| "Friend" | Allowed | D041 |
| Age 3 | "With a grown-up nearby" in age and safety answers | D041 |
| G6 consent; exchanges; fees; refund start | No banner at launch; no exchanges; no fees; refund starts within 2 working days | D042 |
| Phase 4 | Not yet: the founder reviews the revised mockup first | D041 |

## 2. Gate A items on working defaults

**Final 2026-10-14** ([D054](../decisions/D054-founder-answers-open-questions-2026-10-14.md) item 23): every default below stands as the founder's decision. Later rulings on single items: B24 and B25 by D054 item 20 (live photos and logos).

| ID | Item | Working default | Source |
|---|---|---|---|
| A11 | Story-mode line spelling | "Wi-Fi" (DS spelling), keep "enjoys and learns from" | home.md:402-403, 854-856 |
| A10 | "No wake word" on Home | Not said; the button lines already cover it | home.md:850-853 |
| A14 | Sixth Home FAQ | Keep "Is Kheelu the same as Lumi?" | home.md:608-630; cmo-review S12 |
| A15 | The line after the Harvard quote | As applied: "Kheelu is built around the same idea…" | home.md:323-343 |
| A16 | Store button after the comparison | No (four inline buttons, strategy §3.3) | strategy.md:125-133 |
| A17 | Puzzles "ask a question back" cell | "No" | cmo-review S11 |

## 3. Other website items on working defaults

**Final 2026-10-14** ([D054](../decisions/D054-founder-answers-open-questions-2026-10-14.md) item 23): every default below stands as the founder's decision. Later rulings on single items: B24 and B25 by D054 item 20 (live photos and logos).

| ID | Item | Working default | Source |
|---|---|---|---|
| B2 | 3-year-olds | (answered: grown-up nearby) | D041 |
| B3 | Common Sense Media's "avoid AI toys at 5 and under" | Cite it in full, with one signed answer reused everywhere | age-band-review.md:109-132 |
| B4 | Speech recognition under 4 | Say nothing about it | age-band-review.md:106 |
| B5 | The late-talker article | Keep it, rewrite it for 3+, no pitch or pre-order close | strategy.md:168-169 |
| B6 | "Toddlers" on /team and /safety | Replace with "young children" / "3 to 7 year olds" | age-band-review.md:89-92 |
| B8 | Price after sell-out | Read-only price block that follows the live mode; the count is never shown | pricing.md:224-229 |
| B9 | Meta ViewContent on Home | Yes, same payload (founder's own request, 2026-10-02). **Superseded 2027-01-02:** the product page only ([D119](../decisions/D119-meta-signals-mean-what-they-say.md)) | tracking-inventory.md:501-537 |
| B10 | Two Lighthouse exceptions | Pre-approved: Best Practices ~74 (pixel cookie), store SEO ~66 (noindex) | open-questions G10 |
| B11 | New checkout events | Three new events (payment window opened, failed with reason, form rejected by field); no database change | strategy.md:149-154 |
| B12 | Store hints | UPI in-app-browser hint once QA's sandbox confirms; a fixed +91 | strategy.md:92, 223-224 |
| B13 | The child-age field | Required, presentation only: free text with an example (checkout logic unchanged) | checkout.md:123 |
| B14 | Competitor names, speech-delay searches | Never name competitors; speech-delay answers only in journal articles with D025's disclaimer | strategy.md:70-73 |
| B15 | Source markers | Short linked label plus a "Sources" note, as in the mockup | gaps.md G-18 |
| B16 | Scripts with no DS font | The phone's system font for v1, each chip tagged with its language | gaps.md G-13 |
| B17 | DS version | Freeze v11 for this project | gaps.md G-15 |
| B18-B23 | DS gaps (phone comparison, tap areas, ages 6-7 voice, retired mic lines, icons, breakpoints) | Compose from DS parts now; ask the DS owner later | gaps.md |
| B24 | Founder photos on /team | Use them when supplied | gaps.md:232 |
| B25 | Recognition strip | Names as text only, each once its proof is filed (F11) | D038 |
| B26 | Karnataka Elevate, Founders Inc relationship | **fact**; until answered, the name only | facts.md:294-299 |
| B27 | App images | DS illustrative screen, labelled | home.md:437-458 |
| B28 | Journal photos | DS photo library only | gaps.md:236 |
| B29 | Ideabaaz logo on the partner page | Keep (printed QR codes) | cleanup.md:155 |
| B30 | "Coming soon" products | Kheelu only | facts.md:242-252 |
| B31 | Processing on the toy | Not claimed (D036) | D036:31-33 |
| B32 | "No moving parts" | Dropped; "no wheels, no face screen" stays | claims.md:123 |
| B33 | "A small language model built only for children" | Stays banned | claims.md:121 |
| B34 | Daily summary, parent alerts | Off in v1 | D036; legal:314-323 |
| B35 | One-tap delete | "Delete any of them in one tap" on customer pages; precise wording on /privacy | legal:325-336 |
| B36 | "Designed for COPPA / GDPR-K / DPDP" table | Dropped | claims.md:311 |
| B37 | Chatbots' own age rules | Left off | source-verification.md:459-462 |
| B38 | "We plan to be here for years" | Not used | claims.md:135 |
| B43 | Branch offices | **fact**; until answered, the Jayanagar registered office only | legal:359 |
| B44 | 7-day window start | From delivery | D021 |
| B45 | Speech-delay disclaimer in articles | Yes, one line | D025 |
| B46 | `?internal=1` to exclude team devices from PostHog | Yes (a new property, no event changes) | open-questions C7 |
| B47 | Lawyer | None before launch; "counsel advised" items stay off the site | D029 |
| A13 hero child | Advik in the hero (Myra allowed; used where the copy fits) | D041 |

## 4. Founder to-dos (not questions)

WhatsApp number to take calls (D032) · F11 proof files · C17 Supabase region · provider contracts checked
against the Home safety line (legal review, before launch) · F4 specs when final (incl. the charger's BIS
number) · GST: CA confirms vouchers, invoices, HSN code and rate · section D checks C1, C2, C4, C8, C11,
C12, C15, C18 ([open questions](../open-questions.md#d-founder-side-checks-and-access)) · approve the legal
pages when drafted · **app fixes before launch (D044):** the app spells the toy "Khelu" (must be "Kheelu"); "Keep chats for [30 days]" must become 36 months; the auto Hindi chat title overlaps "Activity" and reads oddly.

## 5. Stale pages found by the sweep (lint backlog)

Pages that still call an answered item open: F1 (`open-questions`, `policies`, `legal-requirements`, D022),
F2 (`open-questions`, `policies`, `facts`, `rulings-check`), F3 (`facts`, `claims` 3.1, `policies`), F15
(`facts`, `legal-requirements`), F16/F17 (`legal-requirements` DATA-16, DATA-28), F12 and F13 statuses, G5's
moot wake-word wording, the complaint reference number (promise nothing until it exists), on-toy processing
(`claims`/`facts` vs D036), alerts (`claims` vs D036), G-18 missing from the gaps summary table, and
`status.md`'s "answered every website question". The end-of-phase lint fixes these.
