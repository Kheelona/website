---
title: Log
type: log
updated: 2026-10-10
sources: [raw/brief/kickoff-brief.md]
---

# Log

Append-only. Newest at the bottom. Each entry starts `## [YYYY-MM-DD HH:MM] <type> | <summary>`,
where type is one of ingest, decision, agent, build, qa, gate, deploy, lint, cleanup. Times are
the working machine's local clock (PDT). Recent history: `grep "^## \[" wiki/log.md | tail -20`.

## [2026-10-10 17:30] ingest | Kickoff brief received and read
The founder's CTO kickoff brief (`KICKOFF.md`) arrived with the positioning PDF and docx and the new
design system folder `Kheelona-Design-System-v-Oct-26` (v11, exported 10 Oct 2026, 643 files, 54 MB).
Checked before acting: repo `Kheelona/website` is PUBLIC; `main` = `origin/main` = `77552ff`
(production); the checkout was on `redesign-mockup-2026-10` (PR #16, open, never deployed);
`package.json` and the lockfile are identical between the two, so `node_modules` stays valid.

## [2026-10-10 17:33] decision | Archive tags pushed, branch reset/website-v2 created from production
`archive/pre-reset-2026-10-10` = `77552ff`, `archive/mid-version-2026-10-10` = `50827d1`, both pushed.
[D001](decisions/D001-branch-and-archive.md), [D002](decisions/D002-mid-version-identified.md).

## [2026-10-10 17:35] ingest | Brief, positioning docs and DS moved into place, byte-identical
[D003](decisions/D003-inputs-moved-not-copied.md). SHA-256 before and after matched for all three
raw inputs and all 643 DS files.

## [2026-10-10 17:37] build | DS checksum manifest, verify script and deny rules
[D005](decisions/D005-ds-integrity-tooling.md). `node scripts/ds-checksums.mjs` passes 643/643;
the control (one byte changed in a copy) fails as it should.

## [2026-10-10 17:39] ingest | Auto-memory copied to raw/legacy-memory before any pruning
16 files from the project auto-memory copied byte-identical to `raw/legacy-memory/auto-memory/`.
No `~/.claude/CLAUDE.md` exists. Five user-level plans in `~/.claude/plans/` mention Kheelona:
read-only, not touched, reported to the founder.

## [2026-10-10 17:40] agent | Phase 0 inventory workflow launched (9 specialists + completeness critic)
Owners: legacy-memory, legacy-laws, positioning, design-system, product, checkout, tracking, urls,
cleanup. Each writes only its own pages (ownership map in [index](index.md)).

## [2026-10-10 17:41] decision | wiki/ and design-system/ held out of git pending Q1
[D004](decisions/D004-internal-material-uncommitted.md). Guarded in `.gitignore`.

## [2026-10-10 18:31] agent | Phase 0 inventory workflow finished: 10/10 agents, 22 pages, 99 questions
Pages: legacy (memory summary, settled decisions, laws summary), engineering/lessons, brand (4),
design-system (5), product (facts, claims, age review, pricing, policies), site (checkout, tracking
inventory, url map), legacy/cleanup. The completeness critic returned 28 findings (2 blockers, 10
major, 16 minor). Run `wf_fee145da-3a0`; roster updated.

## [2026-10-10 18:33] decision | DS deny rule anchored; design-system pages moved into the wiki
The unanchored `Edit(design-system/**)` also matched `wiki/design-system/`, so the DS agent staged
its pages in the scratchpad and stopped, correctly. The rule is now `Edit(/design-system/**)`;
controls show the DS refused and the wiki page reachable. [D005](decisions/D005-ds-integrity-tooling.md) revised.

## [2026-10-10 18:36] ingest | open-questions.md written: 99 agent questions merged into 5 + 13 + 11 + 10 + 4
A (answer now) Q1-Q5, B facts F1-F13, C Gate A decisions G1-G11, D founder checks C1-C10, E decided
by the brief ([D009](decisions/D009-brief-readings.md)).

## [2026-10-10 18:37] agent | Phase 0 wiki fix pass launched (7 page-group owners + lint verifier)
Run `wf_9b4dc490-980`. Applies the critic's findings and the citation convention
([D008](decisions/D008-citation-convention.md)).

## [2026-10-10 18:38] cleanup | 423 tracked files (238 MB) deleted, commit 9059894
[D006](decisions/D006-cleanup-executed.md). Build passes, 118 files / 1,346 tests pass (126 at the
tag minus 8 deleted with ambient-stage), tsc clean after the stale `.next/` of the mid version was
rebuilt. Five local branches deleted (four merged; the mid version is held by its tag).

## [2026-10-10 18:40] build | Schema committed (b163b5c): CLAUDE.md, agents, rules, deny rule, checksum script
CLAUDE.md is 63 lines (was 908) and keeps the live pixel id
([D007](decisions/D007-claude-md-keeps-pixel-id.md)). AGENTS.md now points structure at Phase 4.
Auto-memory: 16 files verified byte-identical in `raw/legacy-memory/`, originals pruned, MEMORY.md
is a pointer to the wiki. Nothing pushed.

## [2026-10-10 18:57] agent | Phase 0 wiki fix pass finished: 51 findings resolved, verified
Run `wf_9b4dc490-980`, 8/8 agents. The lint verifier confirmed every RESOLVED claim on the pages
and checked 803 links (0 broken) and front matter on all 38 pages. Polish applied by the
orchestrator: 7 sharper anchors, two restated facts replaced with links (DS price rules, balance
webhook trail), one unusable SKM figure marked. Nine new questions merged into
[open questions](open-questions.md) (Q3 count 15 not "about ten"; a fourth SKM source "the deck";
manufacturer in JSON-LD; team-bio proof; balance-payment measurement; old-pixel and Installation
Health checks; DS child voice 6-7 and retired microphone wording in the DS).

## [2026-10-10 18:59] lint | Phase 0 lint clean; scripts/wiki-lint.mjs added (commit ef0a71f)
`node scripts/wiki-lint.mjs`: 38 pages, front matter complete, every link resolves. Control: a
missing key, file and anchor all fail it. `node scripts/ds-checksums.mjs`: 643/643.
Note: some pages date live reads 2026-10-11 (UTC); the project date is 2026-10-10 (machine local).

## [2026-10-10 19:05] decision | No agent drives the founder's logged-in browser; exports requested instead
Search Console, Keyword Planner and GA4 need the founder's Google login. Acting under those
credentials while the founder may be away is not within the brief's autonomy (brief 10: ask when
something needs credentials or access), so Phase 1 uses recorded legacy findings plus public
sources, and the exports are requested as [C11](open-questions.md).

## [2026-10-10 19:06] agent | Phase 1 discovery workflow launched (11 agents in 4 streams + critic)
Run `wf_f0e4e8b2-9ab`. PostHog Analyst + an adversarial number verifier; Market Research in three
site groups (global DTC, Indian D2C, kids/toy/ed-tech + positioning competitors) + synthesis;
Search & AI Visibility (demand, AEO/GEO) + keyword-map synthesis; QA baseline on production
(Lighthouse 13.4.1 median of 3, links, metadata, schema, axe at 390/1280, 360x640 checks). Agents
use the `.claude/agents/` definitions where the runtime resolves them.

## [2026-10-10 19:28] decision | Founder answered Q1, Q2, Q3, Q5 and part of Q4
Q1 (c): commit wiki/ and design-system/ publicly ([D010](decisions/D010-wiki-and-ds-committed-publicly.md));
secret and personal-data scan clean before staging. Q2: PR #16 closed with a pointer to the tag;
remote branches redesign-mockup-2026-10, lumi-rabbit, security-hardening deleted. Q3: hold
production until Gate B, review locally ([D011](decisions/D011-production-held-until-gate-b.md)).
Q4: the founder read "the deck" as the investor pitch deck: `pitch-deck/` moved to the macOS Trash
(restorable), never to be pushed; SKM's source documents re-asked with clarity. Q5: about 840 MB
of regenerable caches deleted; originals kept ([D012](decisions/D012-founder-answers-q2-q4-q5.md)).
The founder asked for remaining questions one at a time in chat.

## [2026-10-10 19:45] decision | Internal vs external content boundary (founder); Q4 closed
The founder: the research figures are internal; publish only what the ICP needs; this is a sales
website. [D013](decisions/D013-internal-vs-external-content.md) and the new
[content boundary](site/content-boundary.md) page. Copywriter, CMO Reviewer, Search & AI
Visibility, Architect and QA definitions now enforce it. Classification workflow `wf_68f4ef5c-ad8`
tags every fact, claim and message EXTERNAL / EXTERNAL IF CONFIRMED / INTERNAL / BANNED, with an
adversarial leak check.

## [2026-10-10 19:55] decision | Push the branch as a backup with Vercel builds off for reset/* (founder, option a)
[D014](decisions/D014-branch-pushed-no-previews.md). `vercel.json` rule added and checked with
minimatch (matches `reset/website-v2`, not `main`); `test/store-secrets.test.ts` passes.

## [2026-10-10 20:15] build | Push of reset/website-v2 FAILED three times (HTTP 408); nothing new on GitHub
Pack to send: 53.9 MB (mostly design-system images). Upload speed 15.8 Mbps (networkQuality), so
bandwidth is not the cause: the HTTPS POST stalls (4m31s) and GitHub answers 408. Tried: default,
`http.postBuffer=524288000` + low-speed limits, and `http.version=HTTP/1.1`: all 408. SSH: both
aliases in ~/.ssh/config (`github-kheelona`, `github-personal`) are refused (publickey), so SSH
needs the founder to register a key. Remote has only `main`; GitHub deployments list unchanged
(latest still the mid version, 2026-10-05). Constraint: do NOT push intermediate commits as the
branch head: only the head `1743f16` carries the vercel.json `reset/*` no-deploy rule, so earlier
heads would trigger Vercel previews. Options next: founder adds the Kheelona SSH key to GitHub;
or push the big objects under a non-branch ref first; or try from another network.

## [2026-10-10 20:40] agent | D013 classification finished: no leaks; corrections and 9 rulings queued
Run `wf_68f4ef5c-ad8` (3/3). Brand pages: an INTERNAL note on positioning, audience and voice;
messaging has a Site column on 10 tables. facts.md and claims.md have Site columns (facts 54 rows,
claims 69). Verifier: **0 leaks**; about 10 externals looser than the owner rules (e.g. "asks back",
Harvard line without "a caring adult", unread public research, the live tutor/best-friend lines
should be BANNED, "lessons" in Story mode); 6 over-classifications ("never sold" is documented on
live /privacy, so EXTERNAL; "3+" as a safety age grade is F4, not BANNED; "Own the model" belongs
to G8); about 20 unclassified lines (voice.md:89 recommends a BANNED line). Founder rulings R1-R9
added to [open questions](open-questions.md) section F. Rule-conformant corrections: next fix pass.
Public-research sources not yet read: the Copywriter reads and cites them before use (no founder
question needed).

## [2026-10-10 22:30] agent | Session limit cut Phase 1 and the brand fix; completion run launched
Account limit hit around 21:00: of Phase 1 `wf_f0e4e8b2-9ab`, only the PostHog audit, its verifier
and the two search gatherers finished. On disk and reused: 19 benchmark folders with screenshots
(5 with notes), 60 Lighthouse runs + axe + HTML + screens, 34 search raw captures. The brand-page
boundary fix (`wf_2678bf5d-79b`) was cut; the product-page fix finished. Completion run
`wf_08ea6a36-c38` (9 agents): notes for 15 sites, QA baseline write-up, keyword map, PostHog fixes,
brand fix, then benchmark synthesis and the critic.

## [2026-10-10 22:32] ingest | PostHog audit (verified) and search raw ingested into open questions
PostHog audit: 802 human sessions 2026-09-19..10-10; 76% phone (paid 99%); 360 px widest share
(31%); WhatsApp in-app browser 36% of phone sessions; funnel 802 > 91 store > 10 form > 5 orders >
2 paid; paid social 414 sessions, 0 orders, median 7 s, all landed on Home; all 3 unpaid orders in
in-app browsers. Verifier: 33 checks, about 120 values, matches except 7 scope/wording slips
(being fixed). New items: C12-C16, G12-G14, R10; C5, C6, C7, C11 extended.

## [2026-10-10 22:40] decision | Push deferred: keep the branch local, retry from another network (founder)
[D014](decisions/D014-branch-pushed-no-previews.md) updated. The `reset/*` no-deploy rule stays.
The project's agent definitions are now registered as agent types in this session.

## [2026-10-10 22:45] decision | Only the founder signs off copy (founder, option c)
[D015](decisions/D015-founder-signs-off-copy.md). CMO Reviewer definition updated; SKM-owned
questions now go to the founder.

## [2026-10-10 22:50] decision | R7 brain wording = (b): honest promise, "brain development" as a topic (founder)
[D016](decisions/D016-brain-wording.md). To apply to claims, messaging and positioning once the
completion run releases those pages.

## [2026-10-10 22:55] decision | R1 = (c): live, founder-approved behaviour claims confirmed (founder)
[D017](decisions/D017-live-behaviour-claims-confirmed.md). Scope: claims live on production;
positioning-only claims (weekly report, mood reading) still need confirmation.

## [2026-10-10 23:00] decision | No wake word: the mic is on only after a press of the wake-up button (founder)
[D018](decisions/D018-wake-up-button.md): new product fact, wording rules (mechanism, not "no
risk"; no hardware claim unless confirmed), and draft lines. Supersedes R2 and every wake-word
line. Asking next: how long the mic stays on after a press, and whether a light shows.

## [2026-10-10 23:05] decision | Wake-up button: one press starts a conversation; mic off after about a minute of quiet (founder)
[D018](decisions/D018-wake-up-button.md) updated with the mechanism and revised draft lines.
Still unknown: a listening light or sound (asked next).

## [2026-10-10 23:08] decision | A light shows while Kheelu's microphone is on (founder)
[D018](decisions/D018-wake-up-button.md): new trust line "You'll always see when Kheelu is
listening." Colour unspecified, so copy never names one.

## [2026-10-10 23:12] decision | Voice uses multiple outside providers; "only our own servers, in India" retired (founder, R3)
[D019](decisions/D019-voice-providers.md). No processing claim is published until the provider
facts (location, retention, training, contracts) are confirmed; asked next.

## [2026-10-10 23:16] decision | Provider terms confirmed; "we don't sell your data" confirmed (founder)
[D020](decisions/D020-provider-terms-and-no-sale.md): process only to reply, keep nothing, never
train, by contract. Open in F5: processing location; transcript retention.

## [2026-10-10 23:18] decision | All voice processing is on servers in India, for every provider (founder)
[D020](decisions/D020-provider-terms-and-no-sale.md) updated; the providers line now says "on
servers in India". F5 narrowed to transcript retention.

## [2026-10-10 23:21] decision | Transcript retention: 36 months, then automatic deletion (founder); F5 closed
[D020](decisions/D020-provider-terms-and-no-sale.md) now holds the whole voice-and-data answer.
The same period becomes the DPDP retention line on /privacy (counsel review stays with F2).

## [2026-10-10 23:25] decision | Returns: 7 days, no questions asked, opened OK if undamaged and complete (founder)
[D021](decisions/D021-returns-policy.md). Applied reading: 7 days from delivery. F1 narrowed to
warranty, replacement, pickup cost and refund speed.

## [2026-10-10 23:30] decision | Warranty 6 months; faulty-on-arrival replaced within 7 days of receipt; pickup arranged; refund in 7 working days (founder)
[D022](decisions/D022-warranty-replacement-refund.md). No timelines published. Minor open
points in F1: the remedy after the first 7 days, and whether pickup is free.

## [2026-10-10 23:35] decision | New orders: same ₹499 advance, deliveries from mid-November (founder)
[D023](decisions/D023-new-order-delivery.md). Raised: the live site will show a passed ship date
from 20 October while production is held (D011).

## [2026-10-10 23:40] decision | Ship date on production held until Gate B (founder, option b; accepted risk)
[D023](decisions/D023-new-order-delivery.md), [D011](decisions/D011-production-held-until-gate-b.md)
reaffirmed. Do not re-raise.

## [2026-10-10 23:45] decision | Payment methods UPI, cards, net banking; prices incl. GST; GST invoice (founder); F6 closed
[D024](decisions/D024-payment-methods-gst.md).

## [2026-10-10 23:47] decision | R9: the site is for parents of 3-7 year olds and family buyers only (founder)
Recorded on [content boundary](site/content-boundary.md) and in open questions.

## [2026-10-10 23:52] decision | R4 speech and language: allowed with public sources only; disclaimer on Terms + Meet Kheelu, not Home (founder)
[D025](decisions/D025-speech-and-language.md).

## [2026-10-10 23:54] decision | R5 emotion reading dropped from the new site (founder)
"The feeling gets read", mood reading and "maps emotions and triggers" are BANNED, like "adapts".
To apply on claims, facts and messaging after the completion run.

## [2026-10-11 00:00] decision | R6 public statistics: use as SKM wrote them, after independent source verification, each with a linked marker (founder)
[D026](decisions/D026-public-statistics.md). The DS "never sell through fear" rule conflicts; the
founder's instruction wins (recorded once). Internal survey figures stay internal (D013).

## [2026-10-11 00:02] agent | Source verification workflow launched (`wf_dc801a61-c52`)
Extract every public-source claim from both SKM documents → one independent verifier per source
family (primary sources only, exact quotes, excerpt files in `raw/research/sources/`) →
adversarial re-check of every usable claim (stricter verdict wins) → the Copywriter writes
`research/source-verification.md` with footnoted copy lines and the DS footnote-gap finding.

## [2026-10-11 00:08] decision | R8: no "lessons"; Story mode = stories, poems, jingles; no interrupt-and-ask feature (founder)
[D027](decisions/D027-story-mode-wording.md); D017 narrowed (apply row by row).

## [2026-10-11 00:11] decision | Kheelona+ line reworded (option b): poems and jingles are in Kheelona+; "no subscription needed" (founder)
[D027](decisions/D027-story-mode-wording.md). Closes the Kheelona+ half of R10.

## [2026-10-11 00:14] decision | R10 price wording: ₹499 first next to the CTA, ₹4,999 total in the same sentence; machine outputs lead with ₹4,999 (founder)
[D028](decisions/D028-price-wording.md). All content rulings R1-R10 are now answered.

## [2026-10-11 00:20] decision | Grievance officer Aman Soni; founder approves legal pages after an independent review (founder)
[D029](decisions/D029-grievance-officer-legal-review.md). Raised at once: E-Commerce Rules 4(5)
require acknowledgement within 48 hours, not 5 days. Independent legal-requirements review launched.

## [2026-10-11 00:30] agent | Phase 1 completion finished: all four discovery outputs written; critic 0 blockers, 6 major, 9 minor
Pages: [PostHog audit](research/posthog-audit.md) (corrected), [D2C benchmarks](research/d2c-benchmarks.md)
(19 sites, all with notes), [keyword map](research/keyword-map.md), [QA baseline](qa/baseline-2026-10-10.md).
QA headline: links clean; A11y 96 everywhere; BP 73 (pixel, known); mobile Perf below 90 on Home
(86), store (85), /ai-toys (80); 9 of 36 titles over 60 chars. Critic majors: the question bank
predates D017-D027; PostHog recomputes blocked because the **PostHog connector disconnected after
the account switch**; replay evidence expires 19-23 Oct (C13); C11 exports still the biggest
search gap; CTA-tap and outside-India figures need human-session scoping. New items merged:
F14, C17-C20; G4, G7, G8, G13, C10 extended.

## [2026-10-11 00:45] build | PostHog connector: the claude.ai one belongs to the OLD account; direct server added
After the account switch (now apoorva@kheelona.com) the "claude.ai PostHog" connector answers
"Server not found" (404): it lives in the previous account's organisation. Per PostHog's docs
(posthog.com/docs/model-context-protocol/claude-code, fetched 2026-10-11) the founder ran
`claude mcp add --transport http posthog https://mcp.posthog.com/mcp -s user` (user config, not
the repo; browser login, no key stored in the project). It loads only after a restart:
`/exit` → `claude --continue` → `/mcp` (no argument) → **posthog** → Authenticate. After it
connects: point `.claude/agents/posthog-analyst.md` and `search-visibility.md` at the new tool
names, then run the human-session recomputes the Phase 1 critic listed, then C13.
The founder restarts only after the three background runs finish and are ingested.

## [2026-10-11 01:05] agent | Founder rulings applied to owner pages (`wf_842c5f27-82d`, 5/5); verifier: values agree, fixes queued
facts, claims, policies, pricing, checkout, messaging, positioning, voice, audience and the
keyword map now carry D016-D029. Values agree everywhere; no PENDING RULING marks left. Queued
for after the restart ([rulings check](qa/rulings-check-2026-10-11.md)): five more live
wake-word lines (Footer, setup steps, /setup, /safety and /ai-toys meta), benchmark price lines
that break D028, the Xu-study pairing (implies the banned interrupt-and-ask), "adapts"-family
phrases, keyword-map placeholders the owners have since ruled on, "Region-pinned", the AI2
providers line. Copy corrections to make (CTO): D028's draft as ONE sentence; the D023 delivery
line paired with the D028 price sentence; "within one month" (the rule's words) not "30 days";
"Wi-Fi" per the DS. New questions F15 (exact delivery date; existing orders), F16 (opt-in
training), F17 (advertising to the child).

## [2026-10-11 01:20] agent | Source verification finished (`wf_dc801a61-c52`, 16/16): 45 public claims, none of SKM's 30 usable as written
[Source verification](research/source-verification.md): final verdicts (stricter of two
independent passes) 1 SUPPORTED, 38 SUPPORTED-WITH-REWORDING, 4 NOT-SUPPORTED (C15 parents'
worry, C28 "thinks in it too", C41 vocabulary doubling, C45 "learn fastest"), 2 COULD-NOT-VERIFY
(C04 NCF alignment, C13 "76 questions an hour"). Nine wrong attributions inside supported claims
(e.g. the Xu study is UC Irvine, not Harvard). 26 ready footnoted site lines; 13 supported but
INTERNAL. Several LIVE lines fail (held until Gate B, D011). 95 excerpt files in
`raw/research/sources/`. DS gap G-18 (no footnote pattern) logged; Gate A item G15.

## [2026-10-11 05:00] agent | Indian-law review finished (`wf_49e24b92-a56`, 5/5): 65 verified requirements, 2 blockers
[Legal requirements](product/legal-requirements.md), sourced from the official Gazette and
ministry texts (E-Commerce Rules incl. the 2026 amendment, CPA 2019, CCPA misleading-ads and
dark-pattern guidelines, ASCI, Legal Metrology, Toys QCO and BIS Act, Electronics CRO, CGST,
DPDP Act and Rules, IT Act and SPDI Rules, CERT-In). Blockers: (1) the BIS licence and ISI mark
for the toy before any sale or dispatch (our records show none; status asked as L1); (2) 48-hour
grievance acknowledgement, not 5 days (L2). The final writer's input was truncated after DP-05:
rows DATA-06 to DATA-31 keep an earlier pass's text (verified by the data lens's verifier, not
re-read by the writer). WPC text could not be fetched. Founder actions L1-L8 added. The run's
writer was restarted once (00:13 -> 02:58); total 5 h 54 min.

## [2026-10-11 05:01] build | PostHog reachable again: the claude.ai connector now answers in the new account
`project-get` through `mcp__claude_ai_PostHog__exec` returns project 617632 ("Default project",
app URL https://kheelona.com, admin access, timezone UTC). The founder reconnected the claude.ai
connector under the founder's new account, so the agent files keep their tool name
(`mcp__claude_ai_PostHog__exec` in `posthog-analyst.md` and `search-visibility.md`); no edit
needed. The direct `posthog` server added at 00:45 is still unauthenticated and unused.

## [2026-10-11 05:02] agent | Human-session recomputes launched: posthog-analyst (writer) + an independent verifier
Scope from the Phase 1 critic and [PostHog audit §12](research/posthog-audit.md#12-what-this-audit-could-not-see):
scroll depth Q19/Q19b, web vitals Q20/Q39, CTA taps Q13/Q14/Q14b, outside-India share Q33, all in
the human-session scope, same window 2026-09-19 to 2026-10-11 00:00 UTC.

## [2026-10-11 05:08] decision | L1: the BIS licence for Kheelu is under application, not granted (founder)
Recorded on [claims §6](product/claims.md#6-certifications) and [open questions](open-questions.md) L1.
Under the [legal review](product/legal-requirements.md) (BIS-01) no unit may be dispatched before the
grant, so the 20 Oct dispatch of existing token orders is the next question.

## [2026-10-11 05:12] decision | D030: questions to the founder limited to the website draft; the 20 Oct dispatch question is out of scope (founder)
[D030](decisions/D030-questions-scoped-to-the-website.md). Not asked from now on: operational parts of
F12, L3, L8, L6's setup consent. L1's site consequence: no BIS/ISI claim until a licence number exists.

## [2026-10-11 05:20] decision | D031: four PostHog settings approved; paid-ad replays expire (founder, C13)
[D031](decisions/D031-posthog-settings-and-replays.md). Docs checked first: a retention change only
reaches new recordings; only a manual JSON export keeps an existing one. Settings are applied after
the recompute agents finish.

## [2026-10-11 05:30] decision | Founder's answer round (all pending website questions): D032-D039
At the founder's request, every pending website-scope question was asked in seven rounds before the
founder slept. Recorded: [D032](decisions/D032-grievance-block-and-call-line.md) grievance 48 h / one
month, WhatsApp takes calls; [D033](decisions/D033-warranty-after-day-7.md) repair-else-replace, free
pickup; [D034](decisions/D034-origin-manufacturer-mrp.md) made in India, Kheelona Robotics, MRP ₹7,999;
[D035](decisions/D035-model-training-opt-out.md) own-model training on voice + transcripts, opt-out,
terms/privacy only (DPDP risk recorded); [D036](decisions/D036-launch-feature-claims.md) eight launch
features, age set in app; [D037](decisions/D037-delivery-date-in-schema.md) `availabilityStarts`
2026-11-15 (late-delivery refund risk recorded); [D038](decisions/D038-trust-content-rulings.md)
trust content; [D039](decisions/D039-repo-and-setup-answers.md) repo and setup. Applied to
[policies](product/policies.md), [claims](product/claims.md), [facts](product/facts.md),
[pricing](product/pricing.md) and [open questions](open-questions.md). Still open from the founder:
C17 (Supabase region), F7 (Kheelona+ after 6 months, Gate A), F11 proof files, section D checks.

## [2026-10-11 05:40] agent | Human-session recomputes ingested: writer and verifier agree on every cell
[PostHog audit](research/posthog-audit.md) updated by posthog-analyst (H0-H39 in
`raw/posthog/2026-10-11-human-session-recomputes.json`); independent verifier W0-W6d in
`raw/posthog/2026-10-11-recompute-verification.sql`. V9 and V12 reproduce exactly. No ranking or
must-include changes; issue 5 strengthens (since tagging went live, 14 of 18 phone store taps came
from the guide's bottom bar). Store phone median time 50 s → 34 s; store page phone LCP 3,284 ms
(n 29). Follow-ups sent to the analyst: scroll-report coverage (W2c), 19 automated-looking US
sessions (W5c), CTA figures without the one `/privacy` session, setup status after D031. Raw files
scanned: no emails, IPs or person ids.

## [2026-10-11 05:45] build | D031 applied in PostHog; repo website field set (C16)
PostHog 617632: conversion goal on `purchase_confirmed`; revenue analytics INR on `value` (verified
2 charges, ₹998); bots in the test-account filter; store URL authorised (details in
[D031](decisions/D031-posthog-settings-and-replays.md)). GitHub `Kheelona/website` homepage set to
https://kheelona.com (`gh repo edit`; confirmed by `gh repo view`).

## [2026-10-11 06:25] agent | PostHog audit follow-ups applied (coverage, US automation, /privacy session, setup after D031)
[PostHog audit](research/posthog-audit.md): scroll figures scoped to measured views (W2c: 373 of 607
phone Home views reported scroll); 19 of 61 US sessions look automated (W5c, inference); phone
store-link taps without the one `/privacy` session: 21 taps / 17 sessions, 14 from the guide's bar
(H14h, new raw file `raw/posthog/2026-10-11-cta-without-privacy-session.json`, no emails stored);
setup gaps closed by D031; the baseline insight Y9KjojeN has "filter test accounts" off and its own
bot filter, so D031 does not change it (S5). Q21/Q41 human-session recompute stays a Phase 8
prerequisite, with a re-read of PostHog's marketing-analytics suggestions.

## [2026-10-11 06:55] build | Phase 2 strategy written: `site/strategy.md`
[Strategy](site/strategy.md): one idea (Kheelu answers, then asks back, so the child does the
thinking; D016 form for the promise); one CTA "Pre-order Kheelu" to the store everywhere incl. the
phone sticky bar (G1 recommendation; the price sentence sits beside it, D028); the product page as
the selling page and ad destination (audit issue 6); URL plan: keep everything, drop `/playos` and
`/stories/brain-development-toys-for-a-2-year-old` (301s), no new pages in v1; fixes mapped to all
10 PostHog issues; Gate A decisions listed (§9).

## [2026-10-11 06:58] agent | Phase 3 started: Copywriter → `site/pages/home.md`; fork applying the rulings-check fixes
Copywriter briefed with today's rulings restated (D028 one-sentence price, D032 call line, D035 no
training on customer pages, D036 features, D038 no advisor/pilot/testimonials, the "adapts" family
banned as a CTO ruling, Xu guard). Hero H1: a recommendation plus four alternatives incl. "It asks.
They think." (D038). Fold 2 written in two variants pending G3 (films).

## [2026-10-11 07:20] build | Rulings-check fixes applied; D030-D039 propagated to brand, keyword-map, benchmark and baseline pages
Fork run: claims (wake-word rows 18-22, "Region-pinned" banned, the "adapts" family ruled BANNED as
written (CTO, 1d), Xu guard, D019 Gate A flags), facts, messaging (D028 one-sentence candidate:
"Reserve Kheelu for ₹499 today, refundable, and pay the remaining ₹4,500 of the ₹4,999 total (incl.
GST) before delivery."; new candidate lines for D032-D038), voice, positioning (76-questions figure
not usable), audience, keyword map (placeholders ruled; schema `availabilityStarts` 2026-11-15,
`returnFees: FreeReturn`; P1 placeholder for how a parent opts out of training, D035), benchmarks
(A3/A4/D2 price lines now D028; anchors fixed), QA baseline, age-band review; rulings check marked
applied. Also banned as learning-outcome claims: "builds four thinking skills, at your child's level"
and "Knowledge that sticks". Lint: 77 pages, every link resolves.

## [2026-10-11 07:50] agent | Homepage copy written and CMO-reviewed: ready after two fixes
[Home copy](site/pages/home.md) (Copywriter): nine folds, H1 recommended "Your child asks why. Kheelu
asks back." with four alternatives, one-sentence D028 price line, one marked placeholder (box
contents, F4). [CMO review](qa/cmo-review-2026-10-11.md): pass on fidelity, five-second test, tone,
comparison, FAQ, keywords; fail F1 (fold 3 card implied Kheelu is the "caring adult") and F2 (fold 6
heading "Where your child's voice goes" implied no training, against D035). Fixes routed to the
Copywriter with S1, S2, S4, S5, S6, S10 and the sticky bar in D028 order (₹499 first); S12 (drop the
Lumi FAQ) declined: Lumi is Home's keyword-map secondary. CMO wants F7 decided at Gate A.

## [2026-10-11 07:55] build | Mockup v1 built: `mockup/index.html` (plain HTML + CSS from DS classes)
Composed from DS `tokens.css` + `bundle.css` markup (captured by rendering the DS's own live
previews headlessly), `mockup.css` (tokens only; breakpoints are the DS's 720/1024) and `mockup.js`
(reveals, sticky bar that steps aside for any inline CTA, native `<dialog>` drawer, G2 preview switch
`?contrast=ink`). Checks: 360 × 590 holds the CTA and the full price sentence; no sideways scroll at
360-1440; axe: only G2's white-on-Chilli CTAs (2.87:1) are serious, 0 with `?contrast=ink`; no
off-token values; DS checksums intact.

## [2026-10-11 08:20] build | Mockup v1 published privately for the founder's phone; approval pack drafted
Private artifact https://claude.ai/artifact/W6XpUUMXhdubxb4fvJpYxa (catalogued in
[artifacts](engineering/artifacts.md)); `#ink` shows the G2 option. Price sentence (d) adopted on the
page and in [home copy](site/pages/home.md) (Copywriter and CMO pick; 18 words). `mockup/APPROVAL.md`
drafted: seven decisions (label, hero copy, contrast, films, motion, URLs and AI crawlers, Kheelona+
after six months and the training clause), fold rationale, CTA strategy, URL plan, page outlines,
tracking parity, checks. Waiting on the CMO's visual pass.

## [2026-10-11 08:45] gate | Gate A pack ready: mockup v2 after the CMO's visual pass; stopped for the founder
[CMO review, mockup pass](qa/cmo-review-2026-10-11.md): ready after five fixes, all applied: V1 phone
comparison as one card per row with Kheelu first (the table hid Kheelu off screen; G-05 workaround);
V2 DS 1:1 hero board (face clear); V3 no reveal on any button, price or the OfferCard; V4 every trust
item links to its terms; V5 fold-5 heading spacing. Also M1-M4, M6-M12 (price straight under each
button; the bar stays until the OfferCard's own button, logged under G-09; 44 px tap areas; laptop CTA
not full width; offer before the board; nothing in view at load fades). M13 tried and reverted (made
safety longer). Bar hidden from 900 px per the DS. Checks: 360 × 590 holds the button, price sentence
and delivery line; no sideways scroll; axe only G2 (0 with `#ink`); DS checksums intact. Artifact v2
at the same private link; curated screenshots in `mockup/screenshots/` (kept local, D039). Approval
pack complete: `mockup/APPROVAL.md`. Phase 4 waits for the founder's explicit approval.

## [2026-10-11 09:45] agent | Read-only sweep of every website question still open (general-purpose agent)
- Found ~60 items across APPROVAL §3, home.md, open-questions sections B-D, claims, gaps, legal and policies, plus 19 stale-page inconsistencies. Filed as [Gate A open items](site/gate-a-open-items.md).

## [2026-10-11 10:15] decision | Founder answered Gate A round 1 and follow-ups (D040, D041, D042)
- Verbatim: [raw/feedback/2026-10-11-gate-a-answers.md](raw/feedback/2026-10-11-gate-a-answers.md).
- D040: the seven parent films move to the new site; film 6 caption now names AI mode; film 1 label kept; subtitles ship as they are; a proof line replaces the endorsement disclosure (risk recorded).
- D041: Pre-order Kheelu; price (d); white on Chilli kept as an accepted exception; motion, URLs and crawlers approved; training clause kept; Kheelona+ after 6 months left unspecified; more DS children, Myra allowed; box contents; first 500 once in the FAQ; "friend" allowed; grown-up nearby at 3. Headline rejected ("lacks a hook"): new options to pick from. **Gate A not approved yet**: the founder reviews the revised mockup first.
- D042: no consent banner at launch; no exchanges; no payment fees; refunds start within 2 working days.
- Remaining items run on logged working defaults ([Gate A open items](site/gate-a-open-items.md)); the founder may override.

## [2026-10-11 10:20] agent | Headline workflow started (3 copywriters × angles → CMO + compliance judges → copywriter final)
- Angles: storyteller, contrast/curiosity, parent's payoff. Output: five H1 options, films copy, find/replace edits for D041; the Copywriter updates home.md.

## [2026-10-11 10:55] build | Mockup v3 published (same link): the seven films, more children, two overflow fixes
- Fold 2 is now the films strip (variant a): tap to play with native controls, one at a time, pauses out of view, poster returns at the end; live labels kept for tracking ("Play: …", "Previous video", "Next video"); counter reads "1–3 of 7" where three show. Verified in Chrome (H.264) at 360, 390, 768, 1024, 1440: plays, focus moves to the film, a second tap stops the first, arrows disable at the ends.
- Children: Advik (hero), Kabir's chalk frame moved to fold 3 and zoomed so the question sits just above him (founder's screenshot feedback), Ira in fold 4, Tara in the close (was a second Advik).
- Fixed: hidden film labels escaped the strip (page 1,921 px wide on phones); a 4 px overflow at 360 px from a long ghost link, present since v2 and hidden by an `innerWidth`-based check ([lessons](engineering/lessons.md)). Now no sideways scroll at 320-1440.
- Removed the `#ink` contrast preview (D041). Fold 2's `aria-labelledby` now points at a real id.

## [2026-10-11 11:20] decision | D043: every page as a mockup before the build; scope answers
- Founder: "create all other pages ... let me know once all pages are ready, i can review them all together. once all pages are approved in this light weight format, you can go-ahead and work on the full website." Scope: articles template + 3; legal full drafts; store mocked; one link with a page index.

## [2026-10-11 11:30] build | Mockup system for many pages: partials, page bodies, build and check tools
- `mockup/partials/` (nav, footer, buybar, drawer), `mockup/pages/<slug>.html`, `node mockup/build.mjs [slug…]`, `node mockup/tools/check.cjs <out> <slug…>`. Home moved to `mockup/home.html`; `mockup/index.html` is the review index. Links between pages use mockup file names. Sticky bar now shows from first paint on pages without a hero CTA (strategy §3.4).

## [2026-10-11 11:35] agent | Two workflows started: app screenshots + Harvard logo rules; all-pages mockups
- App screenshots from the founder's demo video (`mobileapp-live-demo-oct2026.mp4`, local only, never committed: it shows a personal inbox and a phone number): transcript, activity, privacy centre; names replaced with "Aarav", "Khelu" corrected to "Kheelu", activity filled with example content; each verified for leftover personal data.
- All pages: 7 groups (product; safety + buyer's guide; stories hub + 3 articles; team, setup, contact, 404; privacy + terms; refund + shipping; store + confirmation), each copy → build → review (CMO, or a legal verifier) → fix, then a cross-page check.

## [2026-10-11 12:20] build | Home: five headline options (picker), films copy, D041 copy edits
- Headline workflow done (3 angles → CMO + compliance → copywriter). H1-1 "Shh. Your child is explaining the moon to Kheelu." shows by default; the "Headline" pill opens a sheet to try H1-1…H1-5 (mockup-only tool; `#h1-N` deep link). Films H2 "Kheelu asks. Watch them think.", lede "Real children, real families…" (not all films at home), proof line "Kids doing the talking. Parents, in their own words." Kheelona+ line keeps "6 months"; box contents; first 500 once in the FAQ; grown-up nearby at 3.

## [2026-10-11 12:50] decision | D044: what the real app screens may show; no Harvard logo
- Usage time confirmed; no games; 36-month retention (app to match); no "seen only by you" banner; no AI summary; memory line; clean Hindi title; share/favourite/download/recordings confirmed. Harvard and Center logos not allowed without written permission (Trademark Program FAQ Q10/Q17/Q19; the Center's Terms): plain-text citation stays.
- App screens placed in Home: transcript + activity in fold 5 (replacing the DS illustrative screen), privacy centre in fold 6.

## [2026-10-11 13:05] agent | Workflows stopped for quota; state recorded
- All-pages workflow: copy and build done for all 17 pages; legal review and fixes done for refund/shipping; CMO review written for team/setup/contact/404 (fixes pending); other reviews, fixes and the cross-page check not run. Screens round 2: privacy done; transcript and activity pending.
- Work files moved from the session scratchpad to `mockup/_work/` (local only, in `.git/info/exclude`, with the demo video). Resume plan: [site/gate-a-progress.md](site/gate-a-progress.md).

## [2026-10-11 13:30] build | All-pages preview published (artifact v4, same link)
- `mockup/_work/build_artifact_multi.py` builds the set: the review index as the main page, 18 pages beside it (95 files, ~31 MB). The index carries a status note (which pages are reviewed). Copy-page links fixed for the wiki lint (106 pages, every link resolves).

## [2026-10-11 13:45] decision | D045: Home hero "Kheelu answers every why. Then it asks one back."
- The founder rejected "Shh. Your child is explaining the moon to Kheelu." and chose from four new options. Fits the 360 × 590 first screen (CTA 432 px, price 508 px, delivery 584 px). Picker removed from Home; artifact republished (home and index only).

## [2026-10-11 14:10] gate | D046: Gate A approved for the full set; final Home changes
- Captions now "The Kheelona app is live on Apple’s App Store and the Google Play Store."; the Safety phone matches the parent-app phones; Myra replaces Tara at the close; new fold 7b "Guides for parents · How we can help, from 3 to 7." (screen time, talking and language, learning and play → Stories sections). Founder: "rest all is good to go ... then you can go on to building the webiste". Next: Phase 4 in a new session (other account).

## [2026-10-11 14:25] decision | D047: Vercel build not overridden; Supabase ap-southeast-2 (moves before launch); toy backend on GCP India
- C8 and C17 answered. /privacy must name the order-data location until Supabase moves to India.

## [2026-10-11 14:35] decision | Phase 4 kickoff written; today's work committed locally
- [engineering/phase-4-kickoff.md](engineering/phase-4-kickoff.md): approved sources, constraints, seven architecture decisions (components from mk- patterns, one content model with a placeholder guard, regions per D047, tracking registry, SEO/schema/robots/redirects, media pipeline, guardrails), Phase 5 carry-overs.
- Committed locally: `42a65b3` (112 files, staged by name; not pushed, D014).

## [2026-10-12 00:10] decision | Account switch; D048 beta deployment; Phase 4 started
- Founder (new account): "let's get to full website building. with animation and ready for deployment. show me the version in betawebsite.kheelona.com and betastore.kheelona.com, this version once i approve make it live on main website." D048: push branch `beta`; Razorpay test mode on beta; Meta/GA4 off and PostHog tagged on beta; approval on beta = Gate B.
- GitHub reachable (`git ls-remote` returns main at 77552ff). Phase 4 workflow started (architect → QA → revise).

## [2026-10-12 00:40] build | Motion options page for the founder (8 places × 3 options)
- https://claude.ai/artifact/XgoMduGs3cLTaWawJ7RE5w: reveals, hero picture, doodles (true line draw-in from the DS SVG strokes), phone buy bar, phone menu, orange button, FAQ opening, films strip; DS motion tokens; my picks marked (1A 2B 3B 4A 5A 6B 7B 8B). Picks feed Phase 5 (D049 when answered).

## [2026-10-12 00:55] decision | D049: motion picks 1A 2A 3B 4A 5A 6B 7B 8B
- Reveals fade and rise; hero still; doodles draw themselves; buy bar slides up; menu from the side; button arrow nudge; FAQ smooth open; films focus grows. Build specs with DS timings in D049.

## [2026-10-12 01:05] decision | D050: persistent WhatsApp chat bubble on every page
- Bottom right; on phones it lifts above the buy bar and drops back when the bar steps aside; WhatsApp green (approved DS exception, gap G-20); pre-filled messages per context; `cta=whatsapp-float`. Added to the build scope.

## [2026-10-12 14:25] agent | Phase 4 architecture workflow done (architect → QA review → architect revision)
Outputs: architecture.md, structure.md, components.md, assets.md, dependencies.md, tasks.md (10 waves), ADR-001 to ADR-013, qa/architecture-review-2026-10-12.md (B1-B4 blocking, folded in), qa/test-plan.md. D049 and D050 have owners and tests. Founder questions recorded as open-questions §P with working defaults.

## [2026-10-12 14:30] decision | Main-session prep for wave 1
WhatsApp green `#25D366` recorded in gaps G-20; motion.md gains the D049 section and the two named exceptions; seven path-scoped rules added to `.claude/rules/` (structure §9); CLAUDE.md and AGENTS.md point at structure and tasks (structure §10).

## [2026-10-12 14:35] build | Dev tools pinned; security patch next 16.3.8 and sharp 0.35.5
Added (exact, ≥ 2 weeks old where possible): @playwright/test 1.63.0, @axe-core/playwright 4.12.1, axe-core 4.12.1, lighthouse 13.4.1, jscpd 5.3.2, sharp 0.35.5, subset-font 2.9.0 (BSD-3-Clause). npm audit showed next 16.3.4's own advisories (GHSA-vcvr-r3jv-pc5j critical next/og RCE, GHSA-cjq9-62q9-8jv4 high image SSRF, ISR cache poisoning GHSA-4jqv-mc3x-m676 / GHSA-mcj8-r9mp-w47p, three more); next and eslint-config-next → 16.3.8 (2026-09-30), floors raised in test/dependency-floor.test.ts. tsc, Vitest (1346 tests) and `next build` green. Remaining audit items are dev-only (eslint chain, source-map-js, dompurify low). Lint baseline: 15 errors (legacy src files, mockup tools, a DS runtime file) for task 1.1 to scope.

## [2026-10-12 14:45] agent | Wave 1 build workflow started (run wf_de7ff1a5-e8b)
Tasks 1.1-1.6 each in its own git worktree (branch build/w1-<id>, base 1806937), each reviewed adversarially against its acceptance criteria with up to two fix rounds; 1.5b app screenshots (transcript, activity round 2) edited in the main checkout under mockup/_work (local only) and verified. Reusable script: workflows/scripts/build-wave-wf_de7ff1a5-e8b.js (args: wave, base, tasks, screens). Next: merge the six branches, wave close (`npm run verify`), review the screenshots against D044, then wave 2.

## [2026-10-12 15:05] decision | D051: the beta runs without store integrations
Founder: no Supabase, Razorpay or email on beta ("when we are doing final merge, we can directly use the main website details"); no PostHog filter (beta lives 1-2 days). New task 2.10 makes `storeEnv()` null on beta so betastore can never take a payment even if Preview has production keys. B4 checks and the beta test payment (test plan §6) dropped; store form and /thanks reviewed from local screenshots; residual risk (first completed payment through the restyled checkout is real) stated with mitigations. Runbook §15.4 rewritten: two Cloudflare CNAMEs (DNS only) + two Vercel Preview domains on branch `beta`.

## [2026-10-12 15:20] deploy | Beta domains added in Vercel, but connected to Production
Founder added betawebsite.kheelona.com and betastore.kheelona.com (Valid Configuration). Both are attached to the Production environment, so today they serve the live site (checked by curl: 200, `x-robots-tag: noindex, nofollow` because neither is in INDEXABLE_HOSTS; GA4 and Meta gated off by host lists). Asked the founder to switch each to Preview, Git branch `beta` (runbook §15.4 step 1).

## [2026-10-12 15:35] cleanup | Build runbook written; build-wave saved as a named workflow
New page engineering/build-runbook.md (how waves run, merge, close and resume; wave progress; wave-1 follow-ups). Script saved as `.claude/workflows/build-wave.js` so any session can run `Workflow({name: "build-wave", args})`. `.claude/worktrees/` added to `.git/info/exclude`. Wave 1 at 15:30: 1.3, 1.5, 1.6 passed review; 1.4 and 1.2 in fix rounds; 1.1 building; screenshots re-edited and verified (uncommitted, awaiting D044 review).

## [2026-10-12 15:45] build | Task 1.5b done: app screenshots round 2 reviewed and committed
Main-session review against D044: transcript (no AI summary, first line fixed, Hindi title clear of "Activity") and activity (no Games, Chats 3, titles and times match). All three at 576 × 1209 in `src/assets/app/` and `mockup/assets/app/` (`6225df2`).

## [2026-10-12 16:00] cleanup | Handoff snapshot before the account switch
Wave 1 (run wf_de7ff1a5-e8b): 1.3, 1.4, 1.5, 1.6 passed review (branches build/w1-*, heads in build-runbook §4); 1.5b done on the main branch; 1.2 fix committed, re-review pending; 1.1 still building with uncommitted files in its worktree. Beta domains still attached to Production (founder to switch to Preview, branch beta). Next session: build-runbook §4 resume order.

## [2026-10-12 16:10] deploy | INCIDENT: push meant for `beta` went to `main`; `beta` then created correctly
`git push -u origin beta` (branch tracking origin/main, global push.default=upstream) pushed 24e92e3 to main: vercel.json only (adds git.deploymentEnabled.beta: false), no app code; production rebuilt identical code; /, store, /products/kheelu all 200 right after. Then `git push origin 24e92e3:refs/heads/beta` created `beta` (builds nothing). Not reverted (a revert would be another identical production deploy); founder told immediately. New hard rule in CLAUDE.md and lessons: explicit `<src>:refs/heads/<dst>` pushes, `--no-track` branches.

## [2026-10-12 16:20] deploy | Beta domains attached to branch `beta`
Founder switched betawebsite.kheelona.com and betastore.kheelona.com to the `beta` branch in Vercel (Valid Configuration). The founder's beta setup is complete (D051: nothing else needed).

## [2026-10-12 16:40] agent | Wave 1 run held by the founder (workflow wf_de7ff1a5-e8b stopped)
Founder: "hold the build-wave" while changing the Chrome login. Stopped the workflow. Task 1.1's unfinished e2e harness committed as WIP `e7da91c` on build/w1-1.1 (unverified, unreviewed). 1.2's round-2 review was cut off (fix `7c8ebe8` committed). 1.3, 1.4, 1.5, 1.6 passed; 1.5b done. Resume per build-runbook §4 when the founder says go.

## [2026-10-12 17:05] build | Wave 1 resumed on the new account; 1.3-1.6 merged
build-wave gained a resume mode (finish or review a task in its existing worktree; no session trailer). Run wf_20aaa1e8-c0f: finish 1.1 from e7da91c, review 1.2 at 7c8ebe8. Merged build/w1-1.3, 1.4, 1.5, 1.6 (no conflicts): tsc, Vitest 1862 tests, DS checksums green; `next build` failed on RGB app icons (Turbopack needs RGBA), fixed in 517a38e. Every build task now runs `npm run build` (lessons).

## [2026-10-12 18:50] build | Wave 1: 1.2 merged; 1.1 back for a fix round; 1.2 review notes recorded
Run wf_20aaa1e8-c0f finished (12 agents). **1.2 passed** round 3 at `6078e4d` and is merged (`ab4868e`; assets.md rows from both tasks kept). Merged tree: tsc, Vitest 135 files / 1957 tests, DS checksums, `next build` green. **1.1 failed** round 3 (verify green): no-off-token misses bracketed variants, the `!` suffix and `@apply`; no served-page check runs the no-reveal-on-money DOM rule; 6 minor. New run **wf_7ba453ba-6cb** (18:40): 1.1 fix round (resume `finish` on `build/w1-1.1-b`, findings in the session scratchpad) with approvals: `tsconfig.guards.json` owned by 1.1, `postcss@8.5.23 --save-exact` (phantom dependency of 1.2's guards), perf-budget "shared" = framework + layout entry chunks, reduced motion accepts only the buy bar's opacity fade, KHEELONA_PLUS_LINE ("lessons") owned by 6.3, playwright-core 1.64.0 left hoisted. 1.2 follow-up (resume `finish` on `build/w1-1.2-b`): Devanagari subset limited to the text the site uses (architecture §12 wins: 110,588 B file pulled by the "हिन्दी" chip on both money pages) with a coverage guard, and `public/fonts/OFL.txt`. Main session: dependencies.md (real pins, chrome-launcher, postcss); architecture §4.1, §4.2, §5.3, §9.4, §11.2, §11.3, §12, §17; tasks.md 2.3, 3.1 (`data-scroll-behavior`, `inert` hidden bar, no `.ks-wa` colour transition), 6.3 (jscpd route ignores, KHEELONA_PLUS_LINE), the `formatInr` spec example (paise), two guard-owner rows; stale `path[pathLength]` comments in build-doodles.mjs and its test. Architect agent started on `mockup-css-mapping.md` (the approved mockup's ~189 off-token declarations → DS tokens or named exceptions; before wave 3).

## [2026-10-12 19:25] agent | Mockup CSS mapping accepted; plan corrected
Architect agent wrote [mockup-css-mapping](engineering/mockup-css-mapping.md): the approved mockup's 189 off-token detector rows (135 declarations): 127 ported, 4 mockup-only, 4 not ported. Ported values reproduced by `ks-type-*` classes (23 rows), DS tokens or exact `calc()` of space tokens (21), the existing `outline-offset-2px` (1) and **10 new named exceptions** (36 rows): DS weights 800/700/500 and the DS link offset 3px in named files, three legal type values no class reaches, the founder's Kabir zoom `scale(1.32)`, the guide plush 4:3 ratio, and `@media (min-width: 1200px)` (= DS content-max) in StepLoop and ArticleBody only (1024 would change 1024-1199 px). Main session accepted it (no founder decision; optional P12 legal h2 weight, default keep 700). Applied to the plan: architecture §4.4, ADR-002 §4-§5, components rows (Heading `titleStepXl`, SourceMarker article variant, ArtBoard `ratio`/`clamp`, AppScreens variants, Card `titleType`, TrustList `bodyType`, StepLoop 1200 rule, AnswerSection ports `mk-team-answer`) and §7 (`mk-tool` and `mk-step` are ported, not dead), tasks SCA 2, 1.1 item 11, 3.2 (seller and grievance context), 3.3 (disclaimer name, contact hero scope), 4.3 (two legal families). **Timing:** the §4 entries go into token-exceptions.ts right after 1.1 merges and before wave 2.

## [2026-10-12 19:40] build | Wave 1 closed
Run wf_7ba453ba-6cb: 1.1 passed its re-review at `eef4f33` (no-off-token reads arbitrary Tailwind class by class and in `@apply`; motion.spec runs the no-reveal-on-money DOM rule on every served route; bypass header never rides a redirect hop; WebKit-less config and Lighthouse per-run allowance left as minors), 1.2 follow-up passed at `68599b4` (Devanagari subset 3,828 B, was 110,588 B; OFL.txt). Merged (`b3fff53`, `e8b56ce`; assets.md resolved to reset/website-v2 plus 1.2's two font rows). Wave close found two integration faults, fixed in `51b9b5f`: ESLint walked into `.claude/worktrees` (now ignored), and 1.1's new guards typecheck caught a Map-iterator argument in 1.2's font test. `npm run verify` green (143 files / 2143 tests), `next build` green, DS checksums intact. Main session added the ten mapping exceptions (`5c65999`, mutation-checked). Decisions: Lighthouse gates on the simulated median, devtools recorded; the harness's bypass-hop handling accepted (tasks 7.2). New addenda 1.1b and 1.2b run with wave 2. All wave-1 worktrees and branches removed (none pushed).

## [2026-10-12 19:45] agent | Wave 2 launched (run wf_ab0be1f5-713)
`build-wave` with wave 2, base `7eaa735`, tasks 2.1-2.10 plus addenda 1.1b ("Harness addendum: no-off-token gaps, opt-in WebKit project, Lighthouse gating") and 1.2b ("Font scan robustness"). Each extra names the merged wave-1 inputs; 2.2-2.5 port mockup CSS per mockup-css-mapping (§3 rows, §5 rules, catalogue props) and must never edit token-exceptions.ts; 2.10 carries the one authorised diff to `src/lib/store/env.ts` (D051).

## [2026-10-12 21:00] agent | Wave 2 run died at the previous account's usage limit; resumed on apoorva@geekyants.work
Run wf_ab0be1f5-713 lost 12 of 14 agents ("session limit") after about 30 minutes. Left on disk: 2.7 and 2.8 built and committed (reviews died); 2.5 one commit (unverified); 2.6 three commits plus an uncommitted test; 2.1-2.4 uncommitted work, now saved as local WIP commits (`a543a20`, `9645e03`, `0b0b708`, `d2aa0a1`, `8355723`); 2.9, 2.10, 1.1b, 1.2b never started (their empty worktrees and every `worktree-wf_*` branch removed). Rulings: /team `AboutPage` and /contact `ContactPage` JSON-LD kept as live (architecture §9.2, task 2.7); 2.8's choices accepted (doodles already on screen when motion arms are shown drawn, D049 3B; off-screen blocks fade out unseen); 1.1b also type-checks colocated tests and stories and fixes the `hasWarranty` fixture; live schema validators move to Phase 6 QA (a browser is needed). build-wave setup now resets a new worktree to `base` when the tool starts it on `origin/main`.

## [2026-10-12 21:05] agent | Wave 2 resumed (run wf_2317874f-e7d)
`build-wave` wave 2, base `7eaa735`: 2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 2.7 resume `finish` in `.claude/worktrees/wf_ab0be1f5-713-{1..7}` (heads `a543a20`, `9645e03`, `0b0b708`, `d2aa0a1`, `96a7f43`, `8355723`, `a76e60b`); 2.8 resume `review` at `d289acb` in `-8`; 2.9, 2.10, 1.1b, 1.2b fresh. Every extra tells the builder to type-check its colocated tests with a scratch config until 1.1b lands.

## [2026-10-12 22:30] build | Wave 2 closed
Run wf_2317874f-e7d finished (35 agents, about 2 hours): **all twelve tasks passed review** (2.1, 2.3, 2.4, 2.5, 2.6, 1.1b after one fix round; the rest first time). Merged with `--no-ff` in order 1.1b, 1.2b, 2.1-2.10 (`f0cb730` … `d87c71f`); the only conflicts were catalogue rows in components.md (both tasks' built rows kept; a stale planned `Chip` row dropped twice). Wave close: `npm run verify` green (234 files, 3581 tests, lint 0 errors with 10 legacy warnings, both typechecks including colocated tests and stories, jscpd 0.98%, DS checksums 643), `next build` green (the new placeholders step lists 16 open placeholders in 6 files, development mode). Main session at the close (`610f141`): ghost buttons back to the mockup's markup (mockup.css:135 ported onto `.kh-btn--ghost`); rulings on the reviewers' open points (tasks.md "Wave 2 close": client islands never import Icon/Button, placeholders scan skips never-shipped files, MotionController takes late targets, 300 s wait before the sell-out Redeploy, the Organization input mapper lives in SiteShell, stub.ts deleted by 6.3, numeric opacity modifiers off-token, frozen tests stay excluded from the guards typecheck); architecture §4.4, §6.2, §8.1, §10, §11.3, §12, §15.5; ADR-005, ADR-006, ADR-010; mapping rows 54-57; CLAUDE.md's stale D004 line (D010 rules). Follow-ups planned as tasks 2.11 (client-safe icons: named path constants, `Glyph`, client-safe `IconButton`, guard), 2.12 (runtime) and 2.13 (guards and SEO builders). Worktrees and `build/w2-*` branches removed (none pushed).

## [2026-10-12 22:35] agent | Wave 3 part 1 launched (runs wf_c0ea3e9b-90e and wf_6e55e0c5-d28)
Base `610f141`. Run **wf_c0ea3e9b-90e** (`build-wave` wave 2): task 2.11 alone, because 3.1 (drawer, sticky bar, bubble) and 3.3 (films controls) need its client-safe `IconButton`. Run **wf_6e55e0c5-d28** (wave 3): 2.12, 2.13, 3.2 selling sections, 3.4 support sections, file ownership disjoint. When 2.11 merges: launch 3.1 and 3.3 on the merged head; wave 3 closes after all six merge.

## [2026-10-12 23:20] agent | Wave 3 part 1 died at the usage limit; resumed on apoorva@kheelona.com (runs wf_49e57754-05d, wf_3a360d0e-7b7)
Runs wf_c0ea3e9b-90e and wf_6e55e0c5-d28 lost all five builders after about 17 minutes ("session limit", account apoorva@geekyants.work). Left on disk: 2.11 all work staged (saved as WIP `f3a7258`); 2.12 items 1-2 committed (`0bad04f`, `bd7b3eb`) plus Card work (WIP `9832930`); 2.13 items 1-4 committed (`16e8616` … `a8edfac`) plus a build-steps test (WIP `d8ed551`); 3.4 one test file (WIP `2314912`); 3.2 nothing (empty worktree and branch removed). Account switched back to apoorva@kheelona.com. Resumed: run **wf_49e57754-05d** (2.11 `finish` in `.claude/worktrees/wf_c0ea3e9b-90e-1`) and run **wf_3a360d0e-7b7** (2.12, 2.13, 3.4 `finish` in `wf_6e55e0c5-d28-{1,2,4}`; 3.2 fresh), base `610f141`.

## [2026-10-12 23:55] build | 2.11 merged; wave 3 part 2 launched (run wf_8e83e0d9-f82)
Run wf_49e57754-05d: **2.11 passed** its first review (head `b517b08`): 76 named `ICON_*` constants (branded `IconPath`), `Glyph`, a client-safe `IconButton`, field and alert icons re-exported, `CopyLinkButton` on `Glyph`, guard `client-icons.test.ts`. Production proof: a client island using one constant ships one chunk of 1,425 B (767 B gzip) with that path only; the old way ships 29,255 B (10,451 B gzip). Merged `91208de`; `npm run verify` green (236 files, 3623 tests). Guard ownership row added; the 2.5 controls' own `<svg>` icons move to `Glyph` at the wave-3 close (`1f5ed78`). Run **wf_8e83e0d9-f82** (wave 3, base `1f5ed78`): 3.1 chrome, shells and the WhatsApp bubble; 3.3 story sections. Run wf_3a360d0e-7b7 (2.12, 2.13, 3.2, 3.4) still running.

## [2026-10-13 08:50] build | 2.12, 2.13, 3.2 and 3.4 merged; N21 corrected (product details are tabs, as approved)
Run wf_3a360d0e-7b7 finished (12 agents, 9.4 h including the usage-limit stop): **all four tasks passed** (2.12 and 3.2 on the first review; 2.13 and 3.4 after one fix round). Merged `--no-ff` in task order: 2.12 `3629d2e` (catalogue rows resolved row by row against the merge base: 2.11's Icon, IconButton and CopyLinkButton rows, 2.12's RichText, InAppBrowserNote and MotionController rows), 2.13 `2a51371`, 3.2 `2a7cc40`, 3.4 `d7e0bea` (both clean). `npm run verify` green on the merged tree: 255 files, 4014 tests (2 skipped), lint 0 errors (10 legacy warnings), both typechecks, jscpd 0.88%, checksums 643. Four worktrees and their `build/w3-*` and `worktree-wf_*` branches removed.
**N21 corrected** (from the 3.4 review, checked by the main session): the approved product page's own inline script (`mockup/pages/meet-kheelu.html:397-439`, present in the Gate A commit `42a65b3`) adds `is-tabs`, shows the tab list and one panel at a time, so the founder saw tabs; without JavaScript the DS `.kh-tabs__list { display: flex }` also shows the row. P1's default is now **tabs as approved** (open-questions P1, architecture §5 table and §17-§18 rows, the review's N21 row, tasks 2.4 note, 3.4 and 5.2; components `Tabs` row planned for 3.5).
Rulings and follow-ups written to tasks.md "Wave 3 close": product close keeps the mockup's `map-pin` per placement; `alternateName: "Lumi"` allowed anywhere (claims row 19); one `asIconName`, one `isSitePath`, one mockup harness; new tasks **3.5** (ui/Tabs island, ProductDetails on it) and **3.6** (twelve code follow-ups from the 2.12, 2.13, 3.2 and 3.4 reviews); 4.2 gets `knownAuthorIds`, 4.3 owns a `seller-lines` helper (refund and shipping no-wrap spans, GSTIN line), 6.3 owns the rewritten `utm.test.ts` exclusion. Still running: wf_8e83e0d9-f82 (3.1 in review round 2, 3.3 in fix round 1). Dates: the wiki's day runs one ahead of the machine clock (PDT) since 2026-10-12, kept so the log stays in order (machine clock now 2026-10-12 08:50).

## [2026-10-13 09:00] agent | Task 3.5 launched alone (run wf_b4a2328e-81b)
Base `74fe47b`. 3.5 (product details tabs) depends on nothing still running, so it starts now in its own run; 3.6 and wave 4 wait for 3.1 and 3.3 (the Organization mapper, the story sections, their helpers).

## [2026-10-13 09:40] build | 3.1 and 3.3 merged: wave 3's six build tasks are in; verify and verify:e2e green
Run wf_8e83e0d9-f82 finished (8 agents, 9.2 h): **3.1** (chrome, shells, WhatsApp bubble; root viewport now `viewport-fit=cover` as the mockup) and **3.3** (story sections, films strip) both passed after one fix round. Merged `--no-ff`: 3.1 `0632ed1` (clean), 3.3 `28b4440` (catalogue rows resolved against the merge base). On the merged tree: `npm run verify` green (4277 tests, 2 skipped; lint 0 errors, 10 legacy warnings; both typechecks; jscpd 0.79%; checksums 643) and `npm run verify:e2e` green (`next build`, Storybook, Playwright 208 passed, 1171 skipped: the page-level specs print "pending" until the wave-5 pages exist; `chrome.spec` 24 passed, 1 skipped until 5.15 renders the store bubble). Worktrees and branches removed.
Rulings on the reviewers' open points (tasks.md "Wave 3 close", architecture §5.3, §10, §11.2, new page [deviations](qa/deviations.md)): the store footer's payments line moves into the store page because the store layout's policy links are a frozen checkout contract (V1); store pages set their own description and Open Graph (5.15, 5.16, 6.1); the bubble's lift subtracts the bottom inset and its right offset adds the right inset; laptop label "Chat with us on WhatsApp" to match the link's name (new open question **P13**, default applies); `ModesSection` uses a bare `Photo`; films strip taller with motion on by design (V2); 4.2 owns an article registry. 3.6 grows to 22 items.

## [2026-10-13 09:50] agent | 3.6 and wave 4 launched (run wf_431ed8e5-d4c)
Base `28386a1`, `build-wave` wave 4: **3.6** wave-3 code follow-ups (22 items), **4.1** PageTemplate and section registry, **4.2** ArticleTemplate, stories route and article registry, **4.3** LegalTemplate and the `seller-lines` helper, **4.4** SEO wiring and the data-driven page guards. 3.5 keeps running in wf_b4a2328e-81b. Ownership kept disjoint in each task's notes (3.6 never adds a GSTIN line to seller.ts: 4.3's helper provides it, and the main session switches the two shells at the close); each worktree runs Playwright on its own ports (`KH_E2E_PORT` 3481-3485, `KH_STORYBOOK_PORT` 6121-6125).

## [2026-10-13 11:05] build | 3.5 merged: product details are tabs, as approved
Run wf_b4a2328e-81b: **3.5 passed its first review** (head `4380fcb`; 70 min). `ui/Tabs`: server markup as the mockup's DS Tabs, a client island (`enhance-tabs.ts`) proven equal to the approved page's own tab script by running both on the mockup's fold (click, arrows with wrap, Home, End), the tab row hidden until `is-tabs` so the panels stack without JavaScript; `ProductDetails` on it (new `tabsLabel` prop for 5.2). `tabs.spec.ts`: 26 tests (keyboard, ARIA, axe with and without JavaScript, no layout shift on hydration, the tabbed fold equal to the mockup's at 360, 390 and 1440 per tab). Merged `075144c` (clean); typecheck and the Tabs, ProductDetails and guard tests green (1020 tests). V3 in [deviations](qa/deviations.md) now names the JavaScript-off text-parity effect, which 5.2 records; three small items for the main session after 3.6 (tasks.md "Wave 3 close").

## [2026-10-13 11:55] build | 3.6 and wave 4 merged (templates, stories route, legal template, machine files); verify green
Run wf_431ed8e5-d4c (12 agents, 98 min): **all five passed** (3.6, 4.1, 4.2, 4.3 on the first review; 4.4 after one fix round). Merged `--no-ff`: 3.6 `4af95da`, 4.1 `056d48b`, 4.2 `fc0af71`, 4.3 `c093d2e`, 4.4 `c0633cd`; catalogue rows resolved row by row against the merge base each time. Reconciled in the merge commits: 4.1's two product-details fixtures gain 3.5's required `tabsLabel`; 4.2's and 4.3's imports point at 3.6's `asIconName` (`ui/Icon`) and `test/support/mockup-compare.ts`; their no-op no-wrap hoists dropped; the GSTIN literal removed from a `seller-lines.ts` comment (4.4's policies guard). Close commit `7867b93`: both shells read `gstinLine` from 4.3's helper; `sitemap.ts` reads 4.2's article registry; `tabs.spec.ts` filed under the storybook project (`STORY_SPECS`). `npm run verify` green: 290 files, 4570 tests (2 skipped), lint 0 errors (10 legacy warnings), both typechecks, jscpd under threshold, checksums 643.
Rulings (tasks.md "Wave 4 close", architecture §9.2, structure §6 and the setup row): Home's FAQPage adds "What is Kheelu?" and `/safety`'s adds fold 2's four facts, as the copy pages say; page modules import types only from layouts and components; machine-file date pins are bumped by the main session with any shared-content change (guard-ownership row). New follow-up **4.5** (nine items: campaign page type, legal shapes into content/types.ts, legal shared words, AboutPage description from its fold, machine-files hardening and the Manufacturer line in pricing.md, MotionController at arming, one mockup reader in the ui tests, stale words). `verify:e2e` running.

## [2026-10-13 12:25] qa | Waves 3-4 e2e: red only on the new /stories routes, cleared by wave 5; wave 5 part A launching
`npm run verify:e2e` on `11660e7`: `next build` and Storybook green; Playwright 866 passed, 524 skipped, failures only on the 21 `/stories/*` routes, the first new-design marketing routes: text and visual parity of the three approved articles (bodies are `ARTICLE_PORT_PENDING` until 5.6) and `perf-budget` on every article route. Measured on a local `next start` (script requests and the build's client-reference manifests): the article page's own chunk is about 6 KB; about 34 KB is the legacy root not-found boundary's chunks, present in every route's manifest; about 61 KB is Next prefetching the legacy pages the nav and crumbs link to. Ruling (tasks.md "Wave 4 close"): specs unchanged; 5.10 moves into part A; the full `verify:e2e` is the wave-5 close gate. Wave 5 runs in three parts (A: 4.5, 5.1, 5.2, 5.3, 5.5, 5.6, 5.10; B after 4.5: 5.4, 5.7-5.9, 5.11-5.14; C: 5.15-5.19). Wave-4 worktrees and branches removed.

## [2026-10-13 12:30] agent | Wave 5 part A launched (run wf_08c09180-f5a)
Base `3ab2cbb`, `build-wave` wave 5: **4.5** wave-4 follow-ups, **5.1** Home, **5.2** product, **5.3** safety, **5.5** stories hub, **5.6** the three approved articles, **5.10** 404 (also clears the legacy not-found chunks from every route). Each builder runs Playwright on its own ports (`KH_E2E_PORT` 3501-3507, `KH_STORYBOOK_PORT` 6131-6137); `perf-budget` is reported, not chased, until the wave-5 close. 5.2 may add the V3 JavaScript-off text deviation (main-session approval). Part B follows 4.5's merge.

## [2026-10-13 12:45] agent | Wave 5 part A paused at the founder's request (usage limit approaching)
Run wf_08c09180-f5a stopped (TaskStop) while all seven builders were mid-task; no review had run. Leftover local servers stopped. Uncommitted work saved by name as WIP commits: 5.2 `9fcb5a0` (also edits `eslint.config.mjs` and `test/guards/banned-phrases.data.ts`, outside its Owns: for the review), 5.3 `53207d2`, 5.6 `98f468b` (also edits `test/guards/answer-length.test.ts`, outside its Owns). 4.5, 5.1, 5.5 and 5.10 had clean trees. Per-task branches, heads and the resume call are in the runbook ("Wave 5 part A, paused"). Nothing merged or pushed in this step.

## [2026-10-13 13:00] agent | Wave 5 part A resumed on apoorva@geekyants.work (run wf_2de8d3c9-589)
The founder switched accounts and asked to continue. All seven paused worktrees checked unchanged (heads as in the runbook, clean trees). Resumed with `build-wave` wave 5, base `3ab2cbb`, each task `stage: "finish"` from its saved head; 5.2 and 5.6 are told to revert their WIP edits outside their Owns (`eslint.config.mjs`, `banned-phrases.data.ts`; `answer-length.test.ts`) unless strictly required, and report any kept edit for a ruling.

## [2026-10-13 14:00] agent | Wave 5 part A: network outage mid-run; resumed from the run's cache
Run wf_2de8d3c9-589 lost seven agents to "Can't reach the API server (ENOTFOUND)": the finishers of 5.1, 5.2 and 5.10 and the first reviews of 4.5, 5.3, 5.5 and 5.6. The four completed builders (4.5, 5.3, 5.5, 5.6) are kept. Every worktree was clean with its progress committed (heads: 4.5 `d3c7338`, 5.1 `7315915`, 5.2 `b3321f0`, 5.3 `8bba3ec`, 5.5 `ca0149a`, 5.6 `0e8c1f3`, 5.10 `be2a10a`); leftover local servers stopped. Resumed the same run with `resumeFromRunId` and identical args: finished agents replay from cache, failed ones run again (a finisher reads the worktree's own commits, so nothing is redone or lost).

## [2026-10-13 18:20] agent | Wave 5 part A: second network outage; resumed again
The resumed run wf_2de8d3c9-589 lost seven agents to ENOTFOUND again, after about four hours with the network down (only 4.5's builder was kept). Heads now: 4.5 `d3c7338`, 5.1 `7315915`, 5.2 `b3321f0`, 5.3 `8bba3ec`, 5.5 `ca0149a`, 5.6 `5c8f35f`, 5.10 `787b230` (its uncommitted `not-found.tsx` saved as WIP). API reachable again; resumed the same run from its cache with identical args (founder: "continue").

## [2026-10-13 18:45] decision | D052: QA at checkpoints (founder), from wave 5 part B
The founder found the build over-testing ("we are retesting somethings multiple times"). Audit of `build-wave.js`: every task ran the full suites in build, review and each fix (up to 3 reviews), the main session re-ran them at each merge and the whole browser suite at each wave close, and waves 8-9 repeat it; seven parallel tasks pushed the load average to 17-18 and made whole-tree guards time out. Founder chose **checkpoints** from the next batch ([D052](decisions/D052-qa-checkpoints.md)): targeted checks per task; review depth by risk (`high` 2 reviews, `normal` 1 review plus one fix, `mechanical` none); the full unit suite and build once per batch merge; the whole browser suite only at milestones M1 (end of wave 5), M2 (end of wave 6), M3 (Gate B readiness); deep QA in waves 8-9. Applied in `.claude/workflows/build-wave.js` (targeted VERIFY note, `risk` per task, `status` per result), the runbook §1-2, tasks.md (wave 5 note), the test plan header, status and index. Wave 5 part A (run wf_2de8d3c9-589) finishes under the old rules.

## [2026-10-13 21:30] build | Wave 5 part A merged: Home, product, safety, hub, three articles, 404, 4.5
Run wf_2de8d3c9-589 finished (30 agents): 4.5, 5.5 (hub) and 5.6 (three articles) passed on the first review; 5.1 (Home), 5.2 (product), 5.3 (safety) and 5.10 (404) used all three reviews and failed only on causes in shared files outside their Owns: the `us-center` spelling rule on bare layout values, the JSON-LD text detector splitting `12.[1]`, next/image renditions shifting folds by fractions of a pixel (AppScreens and the bare Photo), 16-digit doodle coordinates pushing Home's HTML over 60 KB, a guides-card tap target, and `chrome.spec` sticky-bar cases written for the legacy Home. All seven merged clean in task order (`ef959af`). 5.2's three edits outside its Owns accepted (us-center allows a bare `center`; eslint exception for the legacy Sheet story until 6.3; tracking-parity follows the removed default). New task **4.6** (shared fixes, risk high) launches with part B1 (5.4 guide, 5.7 team, 5.8 setup, 5.9 contact, 5.11 privacy) under D052; part B2 (5.12-5.14) and part C (5.15-5.19) follow. Merge-gate verify and build running.

## [2026-10-13 22:20] qa | Merge gate after part A: green apart from the one known JSON-LD detector failure
`next build` green. `npm run verify` on `04bd42b`: the first run stopped at typecheck on a stale `.next/types/validator.ts` still naming the deleted legacy product route (a fresh build regenerates it); the re-run gave 4787 passed, 11 failed: ten were 5-11 s timeouts in whole-tree guards while part B1's six builders loaded the machine, and re-run alone with `--testTimeout=120000` they pass (361 passed). The one real failure is `jsonld-matches-page` (the detector splitting `12.[1]` on `/products/kheelu` and `/safety`), which task 4.6 fixes. Runbook §2 now says: run the merge gate when no batch is building, or re-run timed-out files alone with a long timeout before calling them red.

## [2026-10-14 00:05] build | Wave 5 part B1: five of six passed on the first review (first run under D052); merged
Run wf_3b9a26ad-f78 (14 agents, 46 min): **4.6** shared fixes (high risk) and **5.4** guide, **5.7** team, **5.8** setup, **5.9** contact (normal risk) each passed their one review. 4.6 measured: Home's HTML 55.0 KB (was 66.9 KB) after rounding doodle coordinates to 2 decimals (`doodles.generated.tsx` 35.8 KB to 19.1 KB); visual parity of Home, product and safety green at the three widths after AppScreens and the bare Photo carry their own `--kh-ratio`; the JSON-LD detector ignores a space before punctuation or a source marker; the guides card links get a 44 px tap area; `chrome.spec` sticky-bar cases follow the new Home. Merged clean (`200bd17`); the safety page test no longer unwraps links for the detector (`ac61237`). **5.11** privacy (high risk) had one blocking finding; its fix and second review hit the account's session limit and were resumed from the run's cache (account apoorva@kheelona.com). Merge-gate build and verify running before part B2.

## [2026-10-14 00:40] agent | Merge gate after B1 green; part B2 launched (run wf_97020885-57b)
Merge gate on `ac61237`: `next build` green; `npm run verify` 5000 passed, 5 failed, all 5-11 s timeouts in whole-tree guards, which pass alone with a long timeout (220 passed). Fix: `vitest.config.ts` `testTimeout: 30_000` (`b187b4d`), so a busy machine no longer reports these guards red. Part B2 launched on base `b187b4d` under D052: **5.12** terms, **5.13** refund, **5.14** shipping (normal risk), **5.15** store page and **5.16** /thanks (high risk: checkout, ADR-013; `qa:payment` to the sandbox sheet only). 5.11's resumed fix round runs in wf_3b9a26ad-f78. Part C (5.17-5.19, the 18 articles) follows.

## [2026-10-14 01:35] build | 5.11 privacy merged (fix checked at the merge, D052); part A and B1 worktrees removed
Run wf_3b9a26ad-f78 resumed from cache: 5.11's fix round and second review ran; the second review found one blocking gap (the tool-count guard missed "These seven run on kheelona.com" and "all 7"), and the final fix (`2fa57ef`) builds every count pattern from one number (words to fifteen, "a dozen", digits), adds counts that name no noun, and runs the same patterns on the rendered page (status `fixed-unreviewed`). Main session checked it at the merge: the diff answers the finding; privacy, analytics-tags and the route tests 80 passed; lint and the guards typecheck clean. Merged `2485e47`. Open for the main session: the legal "Also read" links lack a 44 px tap width (`.ks-also a`, legal-template.css; also hits /terms); copy note for the founder: the approved lead "Two things blocking can't stop." counts the gaps (suggested "What blocking can't stop."); /privacy script total 162 KB is the known legacy-prefetch overrun. Part A and B1 worktrees and branches removed.

## [2026-10-14 03:10] build | Wave 5 part B2 merged: terms, refund, shipping, store page, /thanks; merge gate green
Run wf_97020885-57b (16 agents, 2 h 8 min): **5.13** refund, **5.14** shipping and **5.16** /thanks passed; **5.12** terms and **5.15** store ended `fixed-unreviewed` and their last fixes (tests only: c756d14, d499fcb) were read at the merge. Merged in order (`eb47f13`; one catalogue conflict, the /thanks folds' row). Checkout contract fixtures untouched; the store and /thanks signature fixtures and patches were reviewed in the high-risk rounds. Reconciliation `5c5f20d`: the amounts guard blanks a `{ph:…}` note before scanning (terms placeholder 3 says "delivery ₹0"; placeholders never reach production, ADR-004), with calibration; `jscpd:new` ignores the legacy playos page until 6.3 (with the old product route deleted, jscpd paired it with the legacy LegalDoc.tsx; neither changed since the tag). Merge gate: `next build` green; `npm run verify` green (329 files, 5349 passed, 1 skipped; lint 0 errors; jscpd 0 new; checksums 643). Rulings: PreorderForm's policy links on `MARKETING_ORIGIN` accepted (architecture §15.3); the full-mode refund sentence beside the pay button recorded in store.md fold 3 (frozen JSX contract, same words as fold 5); /thanks keeps one static title (ADR-013). New: [deviations](qa/deviations.md) V4 (store in-app note off, N7) and V5 (/thanks route specs see the link-needed state), V1 extended to /thanks; [open questions](open-questions.md) P15 (FAQ "we replace it" vs D033, default align), P16 (terms point 8 heading, optional), P8 note (missing `created_at` gets the D023 line). Follow-ups planned as tasks 4.7 (legal tap width, a `launch` price key for full mode, the bubble over the store form on phones, P15) and 4.8 (store parity rows, the payments line on /thanks, a paid-state parity composition, client-safe words modules); 6.1 shows the event price name since OrderSummary dropped `tierLabel`. Worktrees and branches removed. `build-wave` gains a copy stage for the articles (copywriter, CMO review, then builder in one worktree).

## [2026-10-14 03:20] agent | Wave 5 part C launched (run wf_ed84fddb-271): 4.7, 4.8 and the 18 articles
Base `aa4b39e`. 4.7 (shared content, legal pages, chrome) and 4.8 (store and /thanks presentation) at high risk; 5.17-5.19 at normal risk, each with the new copy stage: two copywriters per task write the six copy pages in the task's worktree (created by the main session: `.claude/worktrees/w5c-5.17` … `5.19`, branches `build/w5-5.17` … `5.19`), the CMO reviewer approves them (up to two rounds), then the builder commits the pages and builds the modules. Ports 3530-3534 / 6160-6164.

## [2026-10-14 03:45] agent | Part C relaunched as wf_242bc117-a1c: the first launch ran the old build-wave script
`Workflow({ name: "build-wave" })` resolved to the script loaded at session start, without the copy stage, so 5.17-5.19 started as plain builders (one drafted five copy pages itself). Stopped after about 20 minutes. Kept: 4.7's commits `e4b004d`, `d1b0b73` plus WIP `ff400f5` (item 4), and 4.8's `b3df2dc`, `be44659` plus WIP `6b9bbbd` (item 1), resumed with `stage: "finish"`. Discarded: the three article tool worktrees (no commits; the builder's draft copy was outside the copywriter and CMO process). Relaunched by `scriptPath`; the copy stage confirmed running (six copywriters). Runbook §1 notes the rule.

## [2026-10-14 06:45] build | Wave 5 part C merged: shared fixes 4.7 and 4.8, and the 18 articles (copy, CMO, build)
Run wf_242bc117-a1c (24 agents, 2 h 18 min). **4.7** (legal "Also read" tap width; a `{price:launch}` key, removing refund's full-mode stopgap; the WhatsApp bubble steps aside from the store's form on a phone; the P15 FAQ line) and **4.8** (store parity hide rules; one payments line for the store and /thanks; the /thanks paid state as a Storybook story compared with the mockup; checkout words in words-only modules: store route chunk 17.50 → 15.54 KB, /thanks 11.73 → 10.04 KB gzip) **passed** at high risk. **5.17-5.19** ran the new copy stage: six copywriters wrote the 18 copy pages, the CMO approved them (5.19 in its second review, after a blocking fix: "Should kids use AI?" now quotes Common Sense Media's age warning instead of reframing it as a build checklist), then the builders built the modules; each ended `fixed-unreviewed` with a small fix (5.17 an assets.md row; 5.18 a read time and assets.md; 5.19 two content-integrity wordings with a unit test), read and accepted at the merge. Merged `--no-ff`: 4.7 `cf07677`, 4.8 `94d01dc` (deviations.ts imports joined by hand), 5.17 `c9155e1`, 5.18 `f7a31be`, 5.19 `b8af96b` (assets.md photo rows joined, one row per file). No checkout-contract fixture changed; DS checksums 643.
**Merge-gate rulings** (main session; full list in [tasks](engineering/tasks.md) "4.9 and 5.20"): every rewritten article's `updated` is the rewrite's date, 2026-10-13, as 5.6 set it (12 modules and their tests re-pinned; copy pages note it); `stub.ts` deleted (no open body; the folder test asks for it) with the template test's stub block; the banned-phrases guard names the 15 site pages and one copy page per article slug (proven red with a page removed); the sticky-bar test pins the seven keep-close guides; `PLAIN_CLOSE_ART` adds the three AI and data guides (DS: no doodle on safety), and the template's doodle check, which passed vacuously (two pages mounted, jsdom resolved `#close` to the first), now mounts one page at a time (proven red); the /thanks route's own parity runs skip with a printed reason (`PARITY_ELSEWHERE`, V5; thanks-paid.spec proves the paid state); `llms.txt` re-pinned to 2026-10-13 and deviation **V6** added (P15 default applied); V1 and V4 wording updated (the mockup's footer payments line is hidden too); D025 read as written; 4.7's step-aside choices (off the right edge, `inert`) and 4.8's two out-of-Owns lines accepted; architecture §5.3, §11.2, §11.3 and structure.md updated.
**New follow-ups:** task **4.9** (D050 gap: the bubble can sit over the price on Home and the product page at 324 px and mid-page; the /thanks address step; BlogPosting `citation`; test-harness items) and task **5.20** (sources first: Tisseron's AI markers, CDC 4-year milestones; then the CMO reviews' minor fixes, fewer repeated head photos). Founder questions **P17-P24** added (bylines, H1 vs hub card, no pitch on talking guides, product lines on screen-time guides, B3 reuse, hard questions without answers, the data-law page's own answers and counsel, repeated photos). Two wordings changed after CMO approval (data law fold 7, AI tutor fold 4) are on the Gate B list in cmo-review-articles-5.19.

## [2026-10-14 07:20] qa | Part C closed (`180da1c`, worktrees removed); milestone M1 started: full `npm run verify:e2e`
Merge gate green at `180da1c` (build; verify 337 files, 5740 tests). Part C worktrees `w5c-5.17`…`5.19`, `wf_ed84fddb-271-1/-2` and their branches removed (the 5.19 CMO capture copied to the local `wiki/raw/qa/2026-10-14/cmo/`, D039). M1 runs every Playwright spec (Chromium; site and Storybook projects) on a fresh build; results and rulings follow in the next entry.

## [2026-10-14 08:40] qa | Milestone M1: full browser suite run and ruled; three test-side fixes; JavaScript budget re-based on Lighthouse evidence
`npm run verify:e2e` at `180da1c`: 1385 passed, 47 failed, 9 skipped (13.3 min). **(1) /team and /setup parity (10 tests):** approved departures (CMO fixes M-T1 and M-S1; D038/F11 proof-gated slots render nothing) that 5.7 and 5.8 had proved only in their unit tests: the e2e harness had no rows. Added deviations **V7** (team: the mockup's gated backgrounds and fold 5 hidden, the hero lead hidden on both sides and compared as text) and **V8** (setup: step 2 hidden on both sides, its words accepted as text); `src/content/en-IN/pages/parity-deviations.test.ts` holds each rule to exactly its lines and elements (literals in deviations.ts, because Playwright cannot load content modules that import images). All 10 green. Runbook §2 gains the step that would have caught it (parity rows at each merge). **(2) motion re-arm test:** clicked the first product link, the hidden laptop nav link at 390 px, so it timed out at 3 min (first live run: it was pending until Home and the product page were both new). Now clicks the first visible link; green 3 of 3. **(3) perf-budget (36 routes):** every route's total script was 162.9-183.6 KB against 130/150; the Next 16.3 + React 19.2 root chunks alone are 127.4 KB gzip (measured), shared layouts about 21 KB; each page's own script within its 25 KB except the 404 (35.0 KB, task 4.9 item 4). **Ruling (architecture §12; the brief §9.5 leaves the JS budget to the architect, gating on Lighthouse ≥ 90):** totals re-based to 175 KB marketing / 185 KB store; the 25 KB route budget unchanged. Re-run: 35 of 36 pass, only the 404.
**Lighthouse mobile (13.4.1, simulated, median of 3, the baseline's 10 pages):** local profile Performance 94-98 on every marketing page; with the tags loading (lp-tags) 92-97. The store first measured 88 / 86 because this sandbox blocks outbound network, so its per-request Supabase count read waited 7.0 s (TTFB) before falling back to the token price (the same read the legacy store makes; checkout logic, untouched); with the store settings blank, as in CI and on beta, it scores 95 / 94. Accessibility 96-100 (only D041 white on Chilli). Best Practices 96 local; 70 with tags against B10's ~74: report-only CSP noise that predates the reset (`upgrade-insecure-requests` ignored in report-only; GA4's `www.google.com/g/collect` and an unidentified `*.ecs.us-east-1.on.aws` beacon not listed), queued as task 4.9 item 5. Reports in `lighthouse-reports/2026-10-13/` (local only, D039).
**Also:** task 5.20 step 1 done by a verifier agent ([source verification 2026-10-14](research/source-verification-2026-10-14.md)): Tisseron's 3-6-13-18 AI markers and daily minutes, the CDC 4-year sentence item, the 30-month items against Zubler 2022, all SUPPORTED with ready lines; its finding that Tisseron's markers say "no connected toys before 6" is founder question **P25** (default: add the markers in full and drop that article's product line). `build-wave` gains a copy `mode: "fix"` for 5.20 (default unchanged). Unit gate after these changes: verify green (338 files, 5742 tests); the build-checking tests re-run after a fresh build, green.
**M1 closes wave 5.** Open into the next batch: 4.9 (incl. the 404's script and the CSP items), 5.20 (copy fixes), wave 6 (6.1; 6.2 on B11's working default; 6.4 waits on F12).

## [2026-10-14 09:05] agent | Batch after M1 launched (run wf_cd8260cf-e88): 4.9, 5.20a-c, 6.1, 6.2
Base `25ccba5`, launched by script path. **4.9** (high): the D050 price gap on Home and the product page, the /thanks address step, BlogPosting `citation`, the 404's own script (35 KB), the report-only CSP items, test-harness items. **5.20a/b/c** (normal): the CMO reviews' minor fixes to the 18 article copy pages and modules, with the new copy stage in fix mode (copywriters, a fix-pass CMO review, then the builder), the source lines of [source verification 2026-10-14](research/source-verification-2026-10-14.md), P25's working default on the 3-6-9-12 guide, and separate head-photo pools (tasks.md 5.20); worktrees `.claude/worktrees/w6-5.20a`…`c`, created by the main session with node_modules cloned. **6.1** (high): store event and partner pages, store not-found and dead ends. **6.2** (high): the three B11 checkout events (GA4 and PostHog only, no personal data, existing events unchanged); the main session confirms B11's working default; the founder may override. 6.4 waits on F12. Ports 3540-3545 / 6170-6175. Builders run store specs with the Supabase settings blank (this sandbox blocks outbound network; the store's count read otherwise waits 7 s).

## [2026-10-14 09:15] decision | D053: the founder removes the 3-6-9-12 article (P25)
Asked in the session (P25: Tisseron's 3-6-13-18 AI markers say "no connected toys before 6" and criticise talking plush toys sold from 3 as a screen alternative). Founder's answer: **remove the article** ([D053](decisions/D053-remove-the-3-6-9-12-article.md)). The journal becomes 20 articles; the old URL redirects in one hop to `/stories#screen-time`. Built as task **6.5** after the running batch merges, because 5.20a and 5.20c own two of the three related lists that name it (5.20a is fixing that article now under the old default; its changes to it are dropped by 6.5).

## [2026-10-14 01:20] decision | D054: the founder answers every open build question; the batch wf_cd8260cf-e88 finished
(Times: entries before this one ran about ten hours ahead of IST; from here they are IST from the system clock.)
At the founder's request ("ask me all the questions you have here") the main session asked every open question in
seven rounds. Answers recorded in [D054](decisions/D054-founder-answers-open-questions-2026-10-14.md): F12 (old orders
keep "Ships from 20 October 2026", the founder contacts them personally; WhatsApp confirmations are sent; balance
payments unrecorded), `24e92e3` stays on `main`, P3 (Kheelu Blue joins the D041 exception), P5 (no real-phone in-app
check: accepted risk), the report-only CSP fixed in three lines (amends D039 C10), the B11 privacy words approved, P23
(data-law guide published as built), P17-P24 as built or left out, F4 (final values before Gate B; the rest hidden),
F11/G3 (the recognition strip and background lines now, the live founder photos; amends D038), P10 (www stays a
redirect), P14 applied, P16 kept, `/ideabaaz` becomes the store's not-found (no redirect), F13 (today's tiers), the
Gate A working defaults final. The question about photos named two founders; the page has three, so all three live
photos apply (founder told). New task **6.6**; task **6.4** unblocked. open-questions, gate-a-open-items, tasks,
index, status updated.
The batch `wf_cd8260cf-e88` finished (27 agents, 2 h 6 min): 4.9, 5.20b, 5.20c and 6.1 passed; 5.20a and 6.2
fixed-unreviewed. Merge gate next. Found by 4.9: M1's local Lighthouse runs with tags on sent 2 GA4 hits and 36 Meta
gateway events to production (the harness's block list lacked both hosts; fixed at this merge).

## [2026-10-14 02:00] build | Wave 6 batch merged and reconciled; D055: the founder fills the page facts
Merged `--no-ff`: 4.9 (`8ef6d2e`), 6.1 (`3f92250`), 6.2 (`32b7afb`), 5.20a (`95ef53a`), 5.20b (`55ebeaf`; assets.md
photo rows joined by hand), 5.20c (`83cdc9f`; advik-04 row joined). Read before merging: 5.20a's fix pass (one alt per
pool photo; the tantrums guide moves off the "feelings" photo, CMO N1 and N2: the CMO's recommended option, ruled
accepted) and 6.2's last round (no code change; its four findings resolved at this merge). Reconciliation `cb55153`:
the B11 privacy words as deviation **V10** (copy page updated; the Gate A mockup keeps its text; unit test proven red),
`gated: "B11"` dropped from events.ts, architecture §8.2 and the tracking-registry guard, the Lighthouse harness now
blocks www.google.com/g/collect and the Meta gateway, and a 5.20a test typed for `tsc`. Accepted outside Owns:
6.1's `TierCheckout` and its tests, the two DS-mapped utilities (mb-5, h-7). Gate: `npm run build` green; `npm run
verify` 347 files, 5892 passed, 6 skipped; checksums 643. Contract fixtures untouched.
The build's placeholder report listed about 55 slots the production build refuses (privacy, refund, shipping, terms,
setup, product). The founder answered them one by one: **[D055](decisions/D055-page-facts-legal-setup-product-2026-10-14.md)**
(lines without a confirmed fact come off; the recipients' regions from each provider's documents; Supabase stated as
Australia until the founder says it moved). Tasks: **6.6** narrowed to team, /ideabaaz and the CSP; new **6.7** (page
facts, F4 rows hidden, P14); follow-ups of the batch filed under 6.3, 6.5 and 7.3. Next: remove the batch worktrees,
launch 6.4-6.7, then M2.

## [2026-10-14 02:13] agent | Batch 6b launched (run wf_146abbc8-31a): 6.4, 6.5, 6.6, 6.7
Base `bc645ea` (the copy stage now takes non-article pages: `build-wave.js`, runbook §1). 6.4 receipt and `/thanks`
words (high; F12 answered, D054 item 1); 6.5 the 3-6-9-12 article removed (normal; V9 rules under `stories`); 6.6
team strip, background lines and live photos, `/ideabaaz` not found, the report-only CSP (high; copy stage on
`team.md` in `.claude/worktrees/w6b-6.6`); 6.7 the D055 page facts, F4 rows hidden, P14 (high; copy stage on the
privacy, refund, shipping, terms, setup and product pages in `.claude/worktrees/w6b-6.7`). The recipients' regions
came from a research agent reading each provider's own pages on 2026-10-13: Razorpay India (its blog; the privacy
policy names no place), Resend United States, Google "data centres around the world" (no country published), Meta
"the United States, Ireland and other countries", Ahrefs United States (general policy; nothing specific to Web
Analytics). Ports 3550-3553 / 6180-6183.

## [2026-10-14 04:40] build | Batch 6b merged (6.4-6.7) with main-session rulings; merge gate green
Run `wf_146abbc8-31a` (25 agents). 6.5 passed; 6.4, 6.6 and 6.7 came back fixed-unreviewed with rulings for the main
session, made on their branches before merging:
- **6.4** (`77841dd`): the receipt's delivery row follows the `/thanks` card by the order's `created_at` (accepted: D054
  item 1 and D023 need it, or every new-site receipt would say "Ships from 20 October 2026"); the rule moved to
  `src/lib/offer/delivery-line.ts` so `lib/email` imports no section; the receipt's "Order" label reads "Order number"
  as on `/thanks`; the reviewed patch regenerated with the ruling in its header.
- **6.6** (`ceb9ef7`, `0460724`): `/ideabaaz` applied as the builder's v2 patch (checkout-freeze accepts a deletion only
  for a path in its `RETIRED` map citing the decision; the frozen page test and signature fixture go with the page; it
  answers 200 noindex like every store dead end, a Vercel constraint in `host.ts`); founder photos `alt=""` (DS Avatar
  rule); the NVIDIA alt "NVIDIA Inception Program" (the en-IN guard allows that exact string); Kashyap's line in the
  live bio's shape and past tense (CMO M2). The Karnataka mark (the state's emblem) is built as ordered and put on
  the Gate B list with the CMO's text-only recommendation.
- **6.7**: the last fix (F4 slots hidden only inside a `withoutHiddenRows` call) read and accepted; `types.ts`'s
  optional `grievanceNote` granted.
Merged `--no-ff`, no conflicts: 6.5 `c0bb934`, 6.6 `b8d43dc`, 6.4 `3e3aee1`, 6.7 `fa957d0`. Reconciliation: the
LegalTemplate test and story render the fixtures with the Gate A words (`LEGAL_TEMPLATE_GATE_A_COPY`); `llms.txt`
re-pinned (2026-10-14; only "On iPhone and Android." changed; hashes as the 6.7 reviewer computed); deviations V7 and V8
updated, V9 and V11-V16 filed; checkout, store-confirmation, architecture (§9.4 rows for D053 and `/ideabaaz`), ADR-013,
structure, components, tracking inventory §14a (the CSP now admits both beacon hosts), the hub copy page, guard-test
ownership and the batch 6b rulings in tasks.md; follow-ups under 6.3; Gate B list extended (Karnataka mark, Kashyap's
line, refund timing wording on `/terms` and the FAQ, the legal sign-off). Gate: `npm run build` green; the placeholder
report is down to 4 (the legal pages' `status: "draft"`, D029); `npm run verify` 347 files, 5983 passed, 2 skipped;
checksums 643. Next: M2.

## [2026-10-14 05:11] qa | Milestone M2: full browser suite and Lighthouse on the wave 6 tree; wave 6 closed
`npm run verify:e2e` at `77be18b`: **1485 passed, 1 failed, 24 skipped** (13.2 min; M1: 1385 passed, 47 failed). The one
failure, `motion-films.spec.ts` "the film in focus grows" at 1440, read an empty motion log: `transitionrun` is
dispatched at the next rendering frame, which the loaded machine delayed past the read (green alone 5 of 5). The test
now waits for the event (`expect.poll`), assertion unchanged; green 5 of 5 again. The four `NoFallbackError` lines
are the unknown-URL 404 tests, as at M1.
**Lighthouse mobile (13.4.1, simulated, median of 3; store settings blank, as M1 ruled):** local Performance 93-98,
Accessibility 96-100, Best Practices 96, SEO 100 (store 69, pre-approved). LP-tags Performance 91-95 (one full run had
/team at 89; five runs of /team alone: 92-95, median 93), Accessibility 96-100, SEO 100. LP-tags Best Practices 74
(M1: 70): the CSP console errors are gone (D054 item 9 works); what is left is `/_vercel/insights/script.js`'s 404,
which only Vercel's edge serves, plus the http:// audits LP-tags always flips. The harness now names that console
error apart and allows it on LP-tags only (`scripts/qa/lighthouse.mjs`; two tests in `test/lighthouse-gating.test.ts`,
proven red); every page passes. Found once on `/privacy`: a Report-Only report for the Meta Pixel's diagnostic log
(`connect.facebook.net/log/error`), not in `connect-src`; nothing blocked; open question **G18**. Reports in
`lighthouse-reports/2026-10-13/` (local only, D039).
New founder questions from the batch 6b merge: **G16** (the Karnataka seal), **G17** (refund timing wording), **G18**.
**M2 closes wave 6.** Next: wave 7 (task 6.3, clean-up and dependency retirement).

## [2026-10-14 05:12] agent | Wave 7 launched (run wf_1dbdd8e9-45e): task 6.3, clean-up and dependency retirement, base `4fa8626`
One builder, risk high (deletions across `src/`, `package.json` and the lockfile), with the two follow-up lists under
6.3 (wave 6 batch and batch 6b). Packages retired by name only (`npm uninstall <name>`, the lockfile diff read; the
registry is reachable, so `npm audit` runs); frozen checkout files and contract fixtures untouched. Ports 3560/6190.

## [2026-10-14 06:30] agent | Wave 7: the 6.3 builder lost its API connection; resumed (run wf_b9732366-0d9)
Run `wf_1dbdd8e9-45e` ended after 61 min with "Can't reach the API server (ENOTFOUND)". The builder had 21 commits on
`build/w7-6.3` (legacy UI and its guards deleted, legacy lists empty; `docs/standards` and the four puppeteer tools
retired; 13 packages retired by name: tailwind-merge, motion, lucide-react, two Radix packages, drei, fiber, three,
@types/three, zustand, vite-tsconfig-paths; four caret pins made exact; source-map-js 1.2.2 for GHSA-68fv-2mgg-jv7q;
35 public files deleted; most batch follow-ups). The main session saved its one unfinished file (the payment probe's
gtag spy) as WIP `59886bb` and ruled its open question: delete `public/product/lumi.png`; 6.3 may re-sample
1.3's two redirect guards without weakening them. Resumed at stage "finish" in the same worktree.

## [2026-10-14 07:31] build | Wave 7 merged: task 6.3 (clean-up and dependency retirement); merge gate green
6.3 passed its review (resumed run `wf_b9732366-0d9`; 26 commits). Merged `--no-ff` `4a05b92`. About 230 legacy files
deleted (old components, `features/home`, `playos`, `app/fonts`, `globals.css`, 18 legacy `src/lib` modules, 7
retired guard tests, `docs/standards`, the four puppeteer QA tools), `LEGACY_PATHS` and `LEGACY_ROUTES` empty; 11
packages retired one by one by name (tailwind-merge, motion, lucide-react, two Radix, drei, fiber, three,
@types/three, zustand, vite-tsconfig-paths), four caret pins made exact, `source-map-js` 1.2.2 for GHSA-68fv-2mgg-jv7q
(floored); `npm audit --omit=dev`: one low (dompurify via posthog-js), no high or critical; the `fflate` floor stays
(posthog-js still brings it); 36 public files deleted (all DELETE-WITH-REBUILD, `lumi.png` on the main session's
ruling); the batch follow-ups (client-only map of the new events in `track.ts`, the store's not-configured state as
`NotFoundPanel`, the axe store-tier case on the database stand-in, the payment probe's gtag spy, one copy-page reader,
stale comments and copy-page notes). Rulings: [tasks](engineering/tasks.md) 6.3 "Merged". The main session removed two
stale guard allowances (banned-phrases' KHEELONA_PLUS pending item; motion-properties' `globals.css` exemption; both
proven red with plants) and stale comments. The main checkout's `node_modules` was replaced by the worktree's, which
matches the new lockfile (no retired package left). Gate: build green (4 open placeholders, the legal drafts); verify
284 files, 5177 passed, 2 skipped; lint 0 errors, 4 warnings (was 9); checksums 643. Left: `qa:payment` on the sandbox
(7.1), six dev-only high advisories (a package decision), `README.md` and `docs/store-go-live.md` rewrites (7.3).
Next: wave 8 (task 7.1, full QA on L and LP).

## [2026-10-14 07:32] agent | Wave 8 (task 7.1) started: full browser suite (main session) and the QA agent's checks
The main session runs `npm run verify:e2e` on `f6eac29` (it also stands for 6.3's own e2e check: one run, not two)
and, after the agents finish, Lighthouse. The QA agent covers what the suites do not: tracking parity on LP (test plan
§5, every beacon answered locally), per-page criteria (§7), the redirect matrix (§8), the checkout invariants (§9),
CLS with fonts delayed (N17) and the production dry-run placeholder list; defects to `wiki/qa/defects.md`, results to
`wiki/qa/results-2026-10-14.md`. CMO built-page reviews start when the suite finishes (CPU).

## [2026-10-14 07:53] qa | Wave 8: full browser suite green after 6.3; CMO built-page reviews started
`npm run verify:e2e` at `a5124aa`: **1486 passed, 0 failed, 28 skipped** (13.5 min); it stands for 6.3's own e2e check.
The 21 store tests that need a store database (the signed event page's form, its axe case) skip on a plain run and
were run once with 6.1's read-only stand-in (fake values, nothing submitted): store-secondary and axe specs **283
passed, 0 skipped**. The other skips are the known ones (V5's `/thanks` parity, the tracking probe's LP rows, which the
QA agent covers). Three CMO reviewers started on the built pages: A conversion pages (`/`, product, AI toys, safety,
team, contact, setup, 404), B the journal (hub and 20 guides), C the legal pages and the store host. The QA agent is
still running.

## [2026-10-14 09:03] qa | Wave 8 round 1 reported; D056: the founder answers the reviews' questions; fix batch planned
QA agent ([results](qa/results-2026-10-14.md), [defects](qa/defects.md)): nothing in the site fails; no S1 or S2.
Tracking parity on LP passes every row it can prove (GA4 `G-7LMKSFEXZ9` and Meta `1051265191046395` exact; ViewContent
exact; the B11 events carry field names and codes only; nothing reached production: every beacon answered locally);
redirect matrix 256 of 256; checkout invariants all pass; CLS with fonts delayed 0.0001-0.038; the production
placeholder scan refuses exactly the four legal drafts. S3: QA-001 and QA-002 (the LP probe can leak redirect-followed
and page-close requests; PostHog drops webdriver browsers) and QA-003 (three tag diagnostic calls missing from the
Lighthouse block list: fixed now). S4 ruled: QA-004 (plan wording follows the original site), QA-005 (the footer link
to `/contact#grievance`). CMO built-page reviews: A (conversion pages) 2 blocking (overlapping tap areas on the first
phone screens; "Seven families" uncounted), 11 minor; B (journal) pass, 5 minor; C (legal and store) 2 blocking (the
WhatsApp bubble over store prices at 412; the delete limit's reach), 10 minor. V11's Meta region text corrected to the
build's ("The United States and other countries"). The founder answered eight questions in two rounds:
**[D056](decisions/D056-founder-answers-built-page-reviews-2026-10-14.md)** (delete limit left as is; "Real families";
the in-app note on; refund "reaches you"; keep the Karnataka emblem and the Kheelona+ line; no examples note; the
founder turns Meta's automatic events off). Fix batch 7.1a-7.1f in [tasks](engineering/tasks.md) "Wave 8 round 1".

## [2026-10-14 09:07] agent | Wave 8 fix batch launched (run wf_4eb5e856-7af): 7.1a-7.1f, base `fdb7580`
7.1a chrome and interaction (high), 7.1b copy fixes (high; copy stage on meet-kheelu, safety, setup, stories, home,
terms in `.claude/worktrees/w8-7.1b`), 7.1c store fixes (high; copy stage on store and store-confirmation in
`w8-7.1c`), 7.1d the related-guide ring (normal; copy stage on ten guides in `w8-7.1d`), 7.1e the LP probe's leak and
PostHog visibility (normal), 7.1f share images for the 20 guides (normal). Ports 3600-3605 / 6200-6205.

## [2026-10-14 12:01] qa | Wave 8 closed: fix batch 7.1a-7.1f merged and reconciled; full browser suite, stand-in run, payment sandbox and Lighthouse green
Run `wf_4eb5e856-7af` (27 agents, about 2 h): 7.1a, 7.1c, 7.1d, 7.1e, 7.1f passed review; 7.1b fixed-unreviewed, its
last fix (the age-3 line on `/safety` and `/setup` in the CMO's own words) checked at the merge. Merged `--no-ff`:
7.1a `ce2eb1d`, 7.1b `bdff94d` (conflicts: `home.test.tsx` imports; `e2e-harness.test.ts`'s no-rule sample page, now
the buyer's guide, since 7.1a's shared tap-area rule leaves no page without one), 7.1c `55e17f1` (`components.md`
rows), 7.1d `1a7e360`, 7.1f `f9476be`, 7.1e `08874e0`. Reconciliation `ec3991a`: the age-3 sentence "If your child is
3, keep a grown-up nearby." on the product page's FAQ 3 and the buyer's guide too (copy review 7.1b minor 2; every FAQ
answer review A M8 named now says it one way); `llms.txt` and `pricing.md` re-pinned (`PRICING_UPDATED` 2026-10-14);
deviation rows V17-V25 written, V4 retired, V7 and V9 amended; source markers' tap area cut to 4 px above and below
(7.1a's tap-area spec found neighbouring markers taking each other's taps on three articles; the spec now fails on it,
proven red with the old area planted: 5 cases); Tabs compensate no target inside the tab box; stale Storybook literals;
the shared-head-photo guard over all 20 guides; `lp.ts` decodes only PostHog's form `data`, and the probe waits for
page-close beacons; docs (architecture, test plan, defects QA-001 to QA-005, store copy pages, index, open questions
G19-G22, tasks.md merge rulings and follow-ups). Gate: build green; verify 288 files, 5467 passed, 2 skipped; lint 4
warnings; checksums 643.
Closing checks on the merged build: Playwright 1609 passed, 0 failed, 34 skipped (13.5 min; a first launch with the
store's database settings blanked showed the store's not-configured state and failed the 4.7 store-bubble tests: an
environment mistake of the main session's, re-run as the milestone runs are); the stand-in run (store-secondary, axe,
chrome, tap-areas) 453 passed, 0 skipped; `qa:payment` on the Razorpay sandbox clean (gateway order from our tier
table, sheet open, no content-policy refusal, `preorder_payment_window_opened` sent, signed webhook accepted, forged
refused; no payment completed); Lighthouse local 93-98 / 96-100 / 96 / 100, LP-tags performance 92-97 (approved
exceptions only). The `/thanks` bubble at 360 px passes over the chargeback link only mid-scroll; at the page's end it
sits clear of everything (no change). Worktrees and branches removed. New founder questions: G19 (the films heading's
"in their own homes" against the 2026-10-11 answer), G20 (`/terms` section 9's age line), G21 (the confirming `/thanks`
tab title), G22 (a refused event link's words). Next: wave 9 (7.2), the beta push and beta QA.

## [2026-10-14 12:06] deploy | Wave 9 (7.2): beta push refused by GitHub (token lacks the `workflow` scope); the live `main` has moved (G23)
Before pushing: merged `origin/beta`'s placeholder `24e92e3` (vercel.json only; ours kept, tree unchanged; `92a3b70`) so
the push is a fast-forward; checked what the push publishes for the first time (`wiki/`, 362 files, and
`design-system/`, 643, never on GitHub before): D010's rules hold (secret scan: only test fakes; PostHog files hold
aggregates only, no person or session ids; no investor material; no file over 4 MB); CI (`verify.yml`) is read-only
with no secrets, and the archive tag it needs is on GitHub; the beta build is self-contained (four legal drafts are
listed, not refused, outside production). `git push origin reset/website-v2:refs/heads/beta` was **refused**: "refusing
to allow an OAuth App to create or update workflow `.github/workflows/verify.yml` without `workflow` scope". Nothing
reached GitHub; `beta` stays `24e92e3`, `main` untouched. The active gh login lacks the `workflow` scope; the founder
refreshes it (`gh auth refresh -h github.com -s workflow`), then the main session pushes again.
Found at the same time: `origin/main` has 11 commits since the branch point (`77552ff`), 12-13 Oct: #18 the parent app
on `/privacy` and `/terms` (App Store and Play), #19 product claims withdrawn or reworded, #20-#22 the journal written in
the admin dashboard and synced at build (`tools/blog/sync.mjs`, `api.kheelona.com`, a deploy hook; CSP and image-host
changes in `security-headers.ts` and `next.config.ts`), and two CLAUDE.md edits describing it. Merging the rebuild at
Gate B as it stands would undo them: open question G23. A read-only agent is mapping each change against the rebuild.

## [2026-10-14 12:40] decision | D058: the site follows the live team's code check; the founder's rulings; wave 8b planned
A read-only agent mapped PRs #18-#22 against the rebuild ([reconciliation map](qa/live-main-reconciliation-2026-10-14.md)):
the live team's code check of 12 Oct withdrew claims the rebuild still made (one-tap delete, servers in India, the closed
library, topics and quiet hours, the new-word count, "about a minute"), and #18 added the parent app to `/privacy` and
`/terms`. The founder answered four rounds of questions: D057 (the journal from the dashboard; the films heading; the
`/terms` age line; a refused event link's words; applied in `fda50f8`) and D058 (follow the code check; Bluetooth and
the languages stay; the app is free with Kheelona+ paid on top; Aman stays the grievance officer; own-model training
with an opt-out in the app; the processors named; the report follows the app; 36 months then deleted). Narrowing notes
added to D017, D018, D020, D036, D055. Wave 8b in tasks.md: 8b.1 claims and the parent app on the pages (copy batch),
8b.2 the journal from the dashboard (architect design, then build), 8b.3 merging `origin/main` into the rebuild.

## [2026-10-14 12:45] agent | Wave 8b started: 8b.1 copy batch (run wf_c359ee74-7a4, base `0d8344b`); 8b.2 design (architect)
8b.1 in `.claude/worktrees/w8b-8b.1` on `build/w8b-8b.1` (ports 3610/6210): copy groups privacy+terms, home+meet-kheelu,
safety+setup, and ai-toys, team, stories, 404, contact, store; then the modules and parity rules; machine-file hashes
reported for the main session. 8b.2: the architect writes ADR-014 and `journal-pipeline.md` (read-only on code).

## [2026-10-14 13:23] decision | 8b.2 designed (ADR-014, journal-pipeline.md); D059: the dashboard's voice check follows the DS, uploads as fallback, the dashboard after Gate B
The architect's design: the journal reads a committed snapshot of the dashboard's posts
(`src/content/en-IN/stories/posts.generated.json`, prebuild step 15; only a production build after the flip calls the
API); one adapter `postToArticle` into the rebuild's `Article`; eight new nullable post fields and six node attributes
for the backend (§13, to pass to Aman); DS photos by key with uploads as fallback; `ui/VideoEmbed` with a reviewed
`frame-src` patch (D057); guards in three layers; the 20 guides corrected per D058 in their modules first, then exported.
The founder answered its three questions (D059). Next: wave i of 8b.2 (8b.2a, 8b.2b, 8b.2c) in parallel with 8b.1.

## [2026-10-14 13:26] agent | 8b.2 wave i launched (run wf_fed52266-980, base `7448270`): 8b.2a, 8b.2b, 8b.2c
8b.2a (the four claim-bearing guides per D058; copy groups, worktree `w8b-8b.2a`, ports 3620/6220), 8b.2b (the sync,
validator and source switch; 3621/6221), 8b.2c (VideoEmbed and the frame-src patch, a frozen file through a reviewed
diff; 3622/6222). 8b.1 still running (`wf_c359ee74-7a4`).

## [2026-10-14 13:34] deploy | `beta` pushed: Vercel deployed it behind Vercel login; CI's `npm ci` needed one lock entry; the live `main` has open security alerts (G25)
The founder refreshed the gh login (`apoorva262` now has the `workflow` scope; a first try approved as `apoorvakheelona`
failed). `git push origin reset/website-v2:refs/heads/beta` (fast-forward from `24e92e3`): `c2e0f1d`, then `82b9444`;
`main` untouched (`8c4718a`). Vercel: "Deployment has completed"; `betawebsite` and `betastore.kheelona.com` answer 302 to
Vercel's login (no bypass secret here yet). CI (`verify.yml`) failed at `npm ci`: npm 11.12 on the runner refused the
lock ("Missing: @emnapi/runtime@1.11.3"; sharp's wasm build needs it; npm 11.6 here does not check). Fixed by adding
that one entry from the registry's metadata (`82b9444`, proven with npm 11.12.1 `npm ci --dry-run`, macOS and Linux).
Dependabot on `main` (production): 1 critical, 4 high, 9 medium, 3 low; every critical and high is a package the rebuild
already has fixed (next 16.3.8, sharp 0.35.5, source-map-js 1.2.2): open question G25, for Aman to patch `main` now.
This push published `wiki/` and `design-system/` to the public repo for the first time (D010; checks in the 12:06 entry).

## [2026-10-14 15:21] build | 8b.1 merged (`24ea2e4`): claims and the parent app on the site's pages (D058); V26-V36; G26-G31
Run `wf_c359ee74-7a4` (11 agents): copy pages in four groups, CMO review passed in round 2
([review](qa/cmo-review-claims-8b.1-2026-10-14.md)), modules, parity rules; task review passed in round 2 (round 1's
blocker, a guide test that needed the withdrawn one-tap sentence on the copy pages, fixed in `0704cc0`). The merge
re-pins `llms.txt` (token 93b2979f…, full 42173ef3…) and `pricing.md` (deb48acc…, f90f7ec9…). Deviation rows
[V26-V36](qa/deviations.md) (V35, the safe-AI-toy guide's retention line, retires at the 8b.2a merge; V11 amended by V32).
Checks on the merged tree: build green; `npm run verify` 288 files, 5512 passed, 2 skipped; Playwright on the 12 changed
routes (text and visual parity, chrome, axe, no-sideways, first-screen, links, content-integrity, no-js,
legal-template): 478 passed, 8 skipped, 0 failed. Partly applied: D058 item 1's talk-time limit and WiFi off at rest
(no copy yet). New questions G26-G31 (five for the founder, one for Aman); follow-ups planned as 8b.1b. Ruled: the
providers' keep-nothing promise stays (D020 items 1-4; D058 does not supersede them) until the founder's contract check.

## [2026-10-14 15:28] build | 8b.2 wave i merged: 8b.2a (`d4f411d`), 8b.2b (`1a9fc6d`), 8b.2c (`d623cf0`); V37; G32
Run `wf_fed52266-980` (12 agents). 8b.2b and 8b.2c passed review in round 1; 8b.2a ended fixed-unreviewed after two
review rounds (the merge script had to follow 8b.1's moves; two guides had lost their deletion answer), and the main
session read its last fix (`24fd09a`) before merging. 8b.2a merged with its resolution script v2 (blob `34d3b1b`): one
parity rule for the safe-AI-toy guide (`ARTICLE_CLAIM_FIXES`, row V37; V35 retired). Merge fixes (`4c7258b`):
`JournalImageUrl` derived from `JOURNAL_IMAGES` (proven red), the sharp floor's note. Rulings: the snapshot shape is
`{ generated, posts }` (ADR-014 corrected); the lazy video player is accepted; the providers' keep-nothing promise stays
until the founder's contract check (journal pipeline §9.2); 8b.2d takes the play word and figure spacing; 8b.2e
exports the four corrected guides dated 2026-10-14. Checks on the merged tree: build green; `npm run verify` 293
files, 5804 passed, 2 skipped; Playwright on the four guides, the hub and Home (parity, axe, no-sideways,
first-screen, links, content-integrity, no-js, perf budget): 139 passed, 5 skipped, 0 failed. Docs: structure §1, §3
(the journal's scripts, config and lib), architecture §10 and §14, artifacts, index. Question G32 (the providers' place
in the four guides). Next: wave ii (8b.2d) with 8b.1b.

## [2026-10-14 15:30] agent | Wave ii launched (run wf_437afd5d-b48, base `24d7631`): 8b.2d (the adapter, the photo table) with 8b.1b (8b.1's and 8b.2a's follow-ups)
8b.2d (ports 3630/6230): `postToArticle`, `articleToPost`, the ring, the photo table, the play word and figure spacing;
no consumer switched. 8b.1b (3631/6231): `/safety`'s screenshot alt without "delete all chats"; D058's withdrawn claims
as guard entries (frozen mockups exempt only where a claim-fix rule covers the route); the safe-AI-toy and should-kids
guides' advice questions; Storybook stories and fixtures in the D058 wording. Founder items G26-G32 not in scope.

## [2026-10-14 15:51] qa | Checkpoint before the beta push (8b.1 and 8b.2 wave i in): full Playwright, the store stand-in, `qa:payment`
On `43fc8c4` (the code of `4c7258b`): `npm run verify:e2e` 1609 passed, 34 skipped, 0 failed (the same counts as wave 8's
close); the store stand-in set (store-secondary, axe, chrome, tap-areas) 453 passed; `qa:payment` clean on the
sandbox (the four fields and consent; create-order 200 with a sandbox gateway order; the amount from our tier table,
49900 paise; preorder_form_started, preorder_start, begin_checkout value 499, preorder_payment_window_opened; no CSP
refusal with 8b.2c's `frame-src`; a signed webhook accepted, a forged one refused; no payment). Lighthouse not re-run:
no layout or script change on a shipped page since wave 8 (the video player loads only on a page with a video, and
none has one; the perf-budget spec is green); it runs at 8b's close, after the journal switch (8b.2e). The diff to
`origin/beta` holds no secret, phone number or raw capture; the only addresses are aman@ and connect@kheelona.com and a
test fixture's example.org.

## [2026-10-14 17:26] deploy | `beta` updated to `ac68650` (8b.1 and 8b.2 wave i); CI green; Vercel deployed. Wave ii resumed after the usage limit
`git push origin reset/website-v2:refs/heads/beta` (fast-forward `82b9444..ac68650`); `main` untouched (`8c4718a`; the
G25 patch not yet on it). CI `verify` on `ac68650`: success (3m19s). Vercel: "Deployment has completed". Beta no
longer shows the claims D058 withdrew. Wave ii (`wf_437afd5d-b48`): both builders stopped at the account's usage limit
(reset 04:00 PDT) without a report. 8b.1b had committed `b9384ed` (the `/safety` alt) and `055ff95` (the guides' advice
questions); the main session saved each worktree's uncommitted files as unverified WIP commits (8b.2d `ce84187`:
topics, photos, nowrap, read-minutes, ring; 8b.1b `47d4942`: D058 claim entries, claims.md rows, a fixture), deleted
8b.2d's scratch test folder, and resumed both in their worktrees (run `wf_55e2af9d-ae9`).

## [2026-10-14 21:06] agent | Wave ii paused while the Mac slept (05:00-08:28 PDT), not stuck; a 4-hour sleep blocker started
`pmset -g log`: the Mac entered sleep at 05:00 PDT and only dark-woke for seconds at 05:56, 06:30, 07:00 and 08:01;
both resumed builders (`wf_55e2af9d-ae9`) show the same gaps and have worked again since 08:28. `caffeinate -i -s -t
14400` now blocks idle sleep (on battery, closing the lid still sleeps the Mac).

## [2026-10-14 22:34] build | Wave 8b ii merged (8b.2d `eab6e46`, 8b.1b `9908c4c`); rulings; wave iii (8b.2e, 8b.1d) handed to builders
Run `wf_55e2af9d-ae9` (resumed after the usage limit): 8b.2d passed review in round 2 (one blocking fix: a talking
guide could link a pasted full address to a product page or the store; now refused); 8b.1b passed in round 1. Merged
`--no-ff`, both clean. Build green; `npm run verify` 299 files, 6015 passed, 2 skipped; Storybook built; targeted
Playwright (`KH_SLUGS=safety,story-what-to-look-for-in-a-safe-ai-toy`, every project) 459 passed, 29 skipped, 0
failed; `content-integrity` over every route plus `journal-figure` 61 passed. Rulings (`07ef609`): the answer card's
detail is the nodes above a rule before the first h2 in a post with an answer (journal pipeline §4, §5.1, §13 B2);
the round trip's listed set accepted (the-gentle-way-off-the-phone 3 → 4 min, should-kids-use-ai 5 → 4 min, three
no-wrap spans; on the Gate B pack); files outside the written Owns accepted (8b.2d: vocabulary.ts, the journal
stories, journal-figure.spec.ts; 8b.1b: content-integrity.spec.ts, FaqList and ModesSection stories); FeatureSplit's
`skills` variant has no story until the weekly report ships; deviations V28 and V37 amended; artifacts rows for the
two journal fixtures. Hand-offs: `Article.meta.og` typed (8b.2e); new task 8b.1d (three claim entries narrowed so
parents' advice passes the journal validator, five rewordings caught, claims.md's withdrawn rows marked, the stories
held to the mockups through their fixes). Worktrees and branches removed. Wave iii next: 8b.2e with 8b.1d.

## [2026-10-14 22:38] agent | Wave 8b iii started (run `wf_e07be4c1-904`, base `9a25fdb`): 8b.2e the switch, 8b.1d the claim guard
8b.2e (risk high) per journal pipeline §12 with the wave ii hand-offs; its snapshot scan goes in a new guard file, not
banned-phrases (8b.1d's). 8b.1d (risk medium) per tasks.md. Sleep blocker renewed for 8 hours (`caffeinate -i -s`).

## [2026-10-14 23:57] build | Wave 8b iii merged (8b.2e `3b1e070`, 8b.1d `792108b`); 8b.3: `origin/main` merged (`dae33e6`)
Run `wf_e07be4c1-904` (1 h 18 min). 8b.2e passed review in round 1: `posts.generated.json` (the export of the 20 guides)
and `journal.ts` in one commit, every consumer on the registry, the article tests on the frozen export
(`test/fixtures/journal/approved/`), the 20 modules and `from-article.ts` deleted, `Article.meta.og` typed; rendered
words, the hub, `llms.txt` and `pricing.md` equal before and after except the ruled list. 8b.1d failed review round 1
(the narrowing let "Track your child’s new words in the app." and four other product claims through); its fix was not
re-reviewed, so the main session probed it: 13 claim wordings red, 12 parents' lines green, 0 mismatches. Both merged
`--no-ff`, clean. Main-session fixes `955720f`: stale comments (to-article.ts, ArticleTemplate.tsx, vocabulary.ts,
stories page test), the hub test's vacuous stub branch, architecture §5.4/§6.1/§9.2/§17, structure §3.3/§4/§5,
`.claude/rules/content.md`, new `.claude/rules/journal.md`; rulings in journal pipeline §12 (four inert differences
added to the ruled list; article parity once a writer edits; 8b.2g's prerequisites: the count pins). Build green
(journal-sync 20 posts pass; journal-pages 20 prerendered); `npm run verify` 301 files, 6038 passed, 1 skipped. 8b.3:
`git merge -s ours origin/main` (`8c4718a`, PRs #18-#22): every file of §11's table resolves to the rebuild's; main's
`GRIEVANCE_EMAIL` (connect@) stays out (D058 item 4); `git diff HEAD^1` empty; `origin/main` is an ancestor.
Worktrees removed after the checkpoint.

## [2026-10-15 01:05] qa | The wave 8b close checkpoint (D052): full Playwright, stand-in, qa:payment, Lighthouse, the CMO's hidden blocks
At `dae33e6` (8b.3 merged): `npm run verify:e2e` 1613 passed, 34 skipped, 0 failed (13.4 min); the store stand-in run
(Supabase stub, test keys) 453 passed; `qa:payment` clean (sandbox order `order_TntNycphjdJwuF`, 49900 paise from our
tier table, the four checkout events, no CSP refusal, the signed webhook 200, a forged one 400). **Lighthouse**
(13.4.1, simulated, mobile, on battery): local 94-98 on all ten pages (accessibility 96-100); with the tags (lp-tags)
the first medians of 3 put home 89, the store 88 and `/stories` 87 under 90; five runs each gave home 92, the store 91
and `/stories` 88. On `/stories` the tags add 240-410 ms of blocking time (about 2 ms without them) and LCP lands at
2.6 s or 3.2 s by run; no journal data in the client chunks; one run logged the Meta pixel's `//log/error` call refused
by the CSP (open question G18). Listed in the Gate B pack: re-measure on mains power. **CMO built-page review** of the
four blocks the visual pass hides whole ([review](qa/cmo-review-hidden-blocks-8b-2026-10-14.md)): passed; m1-m3 on
`/safety` fold 4 fixed (`f967d84`): "child‑safety" with a non-breaking hyphen and `text-wrap: pretty`; the third
control runs full width (`ks-trust--span-last`); the alt names the Save voice recordings switch; D046's caption on two
copy pages; V28 amended. The first try at m2 raised the selector's specificity and overrode the never list's
three-then-two layout at 1024 px and up (`/safety` 1440 grew 118 px); the visual parity test caught it, and
`:where(:nth-child(odd))` fixed it (height 5413 px, the mockup's). After the fixes: build green; the unit tests of the
touched sections and the guards 1254 passed; Playwright on safety, ai-toys, meet-kheelu, privacy and terms 570 passed
plus the re-run 65 passed. Diff since `ac68650` scanned: no secret, only aman@kheelona.com and the help@example.org
fixture; design-system/ intact (643 files); no mockup or checkout-contract file touched. Next: push `beta`.

## [2026-10-15 01:20] deploy | `beta` pushed `d79299d`: CI green; Vercel's deployment failed; beta still serves `ac68650`
`git push origin reset/website-v2:refs/heads/beta` (fast-forward `ac68650..d79299d`, with `origin/main`'s history since
8b.3). CI `verify` success (run 38622684581). Vercel: "Deployment has failed" 48 s after it started
(`dpl_7vU3JqKQVFr1e9rsP6MfMDUBiQ5T`); GitHub records no reason, the build log is only in the Vercel dashboard, the
browser extension is not connected, and the Vercel CLI is the founder's (never run). Ruled out locally: package.json,
the lock, vercel.json and next.config.ts are unchanged since `ac68650`; `npm run build` with `VERCEL=1
VERCEL_ENV=preview VERCEL_GIT_COMMIT_REF=beta` and no other variables passes (journal-sync 20 posts pass;
journal-pages 20 pages; SITE_ENV beta); no Node-24-only API in src or scripts (.nvmrc 24); the proxy bundles no
journal data. New on Vercel in this push: step 15 now checks a real snapshot and postbuild step 20 checks 20 pages
(before 8b.2e both printed "no snapshot yet"). A failed deployment is not aliased, so both beta hosts keep `ac68650`.
This log commit goes to `beta` too, to see whether the failure repeats.

## [2026-10-15 02:16] deploy | Beta's Vercel failure found and fixed: on Vercel, prerendered pages live in `.next/server/route-cache`
`f2491b0` failed the same way (`dpl_ErceHcr19K9gTeNb256WdbyvSojC`, 68 s). The founder's `vercel inspect --logs` stopped
at the CLI's login; the founder then pasted the build log from the dashboard. Prebuild passed (journal-sync 20 posts, no
request, SITE_ENV beta) and `next build` made all 41 pages, then postbuild step 10 printed "nothing to scan (no
prerendered HTML)" and step 20 failed with "no prerendered page" for all 20 guides. Cause: Vercel plugs its deployment
adapter in ("Applying modifyConfig from Vercel"), and with any adapter Next 16.3 writes each prerender under
`.next/server/route-cache/<kind>/<sha256 of the source route>/$/` instead of `.next/server/app`
(`node_modules/next/dist/server/lib/route-cache-key.js`; `build/index.js` switches on `config.adapterPath`). A local
build with `VERCEL=1` keeps the old layout, which is why every local run passed; `ac68650` deployed only because step 20
had no snapshot to check then. Step 10 would also have stopped the first production deploy at Gate B (production
refuses an empty scan). Reproduced in a clean clone with a stub adapter (`NEXT_ADAPTER_PATH`), exactly Vercel's errors;
Node 22.23.3 and a clean clone without an adapter both passed, so neither was the cause.
Fix (main session): `scripts/prerendered.mjs` lists the prerendered folders in both layouts; step 10's
`scripts/guards/placeholders.mjs --html` and step 20's `sync-posts.mjs --pages` read through it (findings keep their URL
path). Tests: new `test/prerendered.test.ts` pins the layout to the installed Next's `getRouteCacheKey` and the
`adapterPath` switch; Vercel-layout cases in `test/guards/placeholders.test.ts` and `test/journal-sync.test.ts`, red on
the old scripts (4 failures) and green on the new. Proven on the real build through the stub adapter: steps 10 and 20
pass (38 prerendered files, 20 pages; production scan too), and each goes red (exit 1) on a planted marker or a deleted
guide page. Plain build green too. `npm run verify`: 302 files, 6048 passed. Docs: [lessons §1](engineering/lessons.md#1-nextjs-16-and-vercel-behaviour),
[structure](engineering/structure.md) scripts, tasks 2.9 and ADR-004 (the folder), [Gate B pack](qa/gate-b-pack.md) §5
(check the first production build's log for both lines). No site output changes, so no e2e re-run (D052).

## [2026-10-15 02:20] deploy | `beta` `99afe51` deployed on Vercel (the route-cache fix); CI green
`git push origin reset/website-v2:refs/heads/beta` (`f2491b0..99afe51`). Vercel "Deployment has completed" 38 s after
it started (20:46:42-20:47:20 UTC); CI `verify` success. Both beta hosts answer 302 to Vercel's login, as before, so the
pages are checked in beta QA (task 7.2) once the bypass secret arrives. A Vercel deploy failure shows only "Deployment has
failed" on GitHub: the reason is in the dashboard's build log (the founder can paste it, as on 2026-10-14).

## [2026-10-15 03:18] decision | D060: the beta links open to the public (no Vercel login); kheelona.com unchanged until Gate B
The founder asked "can we make it live for public?" and chose "Open the beta links" over going live on kheelona.com
(Gate B cannot happen yet: a production build stops on the four draft legal pages, D029). The founder turns off Vercel
Authentication in the dashboard (the main session never changes Vercel settings). Checked in the code before it opens:
beta sends `X-Robots-Tag: noindex, nofollow` on every response (`next.config.ts`) and the store shows "Pre-orders open
here shortly." with the WhatsApp button (D051). Once the hosts answer 200, the main session checks them and runs beta QA
(task 7.2) without the bypass secret. [D060](decisions/D060-beta-open-to-the-public-2026-10-14.md).

## [2026-10-15 03:23] qa | Beta public (D060): smoke passed; beta QA (task 7.2) handed to a workflow (run `wf_9d6aaf76-174`)
The founder turned off Vercel Authentication: both beta hosts answer 200 with `x-robots-tag: noindex, nofollow`. Main
session smoke: 14 pages 200, a bogus path 404, robots.txt, sitemap.xml, llms.txt and pricing.md 200; betastore shows
"Pre-orders open here shortly." with no Razorpay; no Meta pixel, GA4, Ahrefs or GTM in the home page; robots meta
noindex; canonical to https://kheelona.com; `/safety` carries f967d84's alt (the newest build is served);
`x-vercel-id` `sfo1::bom1::…` (function region bom1). Beta QA scoped to what a deploy changes (D052): four checks run
in parallel by QA agents, each then refuted by a verifier: (1) hosts, N1 noindex on every route and file, the redirect
matrix on Vercel, the store APIs' 503, region and timing; (2) CTAs to betastore, chrome, the tracking probe and a
§5.3 capture walk, then a read-only HogQL check of `env = 'beta'`; (3) axe and Lighthouse on beta; (4) the store
form and `/thanks` phone screenshots from the local build with stand-in values (D051). Evidence under
`wiki/raw/qa/beta-2026-10-15/` (local, uncommitted, D039).

## [2026-10-15 03:37] qa | Beta QA (task 7.2) on hold at the founder's word ("hold beta-qa")
Workflow `wf_9d6aaf76-174` stopped mid-run, before any check reported; the keep-awake stopped too. No server, browser
or Lighthouse left running; no tracked file changed. Partial evidence stays local in `wiki/raw/qa/beta-2026-10-15/`
(uncommitted, D039). To resume: re-run the workflow script with `resumeFromRunId` (agents that finished return cached
results) once the founder says go. The beta links stay public (D060).

## [2026-10-15 03:43] ingest | The marketing advisor's homepage proposal (2026-10-12): review handed to a workflow (run `wf_13c2e74f-ae8`)
The founder shared a senior marketing advisor's homepage proposal: a content document (`Kheelona_Website_Content.docx`,
22 homepage sections, an ad first screen, a reserve page, 11 open items) and a clickable design (`Kheelona Website
Redesign.html`, the untracked file whose origin was unknown until now). The founder asked us to review the
recommendations against the current site and what makes parents buy, decide what to take, then plan and update the
site, with the usual tech and non-tech reviews. Kept local and uncommitted (a third party's draft with names):
`wiki/raw/feedback/advisor-homepage-2026-10-12/` (both files, the docx as text, the design rendered at 1440 and 390
plus the ad screen and reserve page, and the 37 numbered recommendations AP-01..AP-37); `.gitignore` names the folder.
Workflow: six reviews in parallel (copywriter; claims and compliance with the banned-phrase checker; search
visibility; PostHog evidence, read-only; benchmarks; architect for feasibility), then the CMO agent decides each item
(adopt, adapt, already, reject, founder) and writes its review page, then a buyer's advocate and a guardrails auditor
challenge the decisions. Early read (main session): the proposal conflicts with D016 (the brain promise as the
headline), the 3-7 band ("Ages 3+"), R5 (feelings), D058 (choose topics), D023 (ships 20 Oct), ADR-013 (cash on
delivery, a new form) and the DS (its own palette and fonts), and carries ideas the CMO will weigh (the
asks-back line, a hero film, stat tiles, a comparison table, sample conversations, an offer bar).

## [2026-10-15 04:40] decision | D061: the advisor's proposal reviewed and decided; wave 8c planned
Workflow `wf_13c2e74f-ae8` (9 agents, no errors): six reviews (copywriter: adapt 7, reject 15; claims: every claim
classed, the guard catches only 3 of the stale facts; search visibility; PostHog read-only: 410 paid phone sessions,
0 orders, 90% never scroll, films the most-clicked element, the buy bar and navbar produced all 3 purchases;
benchmarks; architect: Home at 56 of 60 KB HTML), then the CMO decided AP-01..AP-37 (0 adopted as written, 7 adapted,
12 already, 15 rejected, 3 for the founder; [its page](qa/cmo-review-advisor-proposal-2026-10-15.md)), then a buyer's
advocate and a guardrails auditor challenged it (resolutions in [the review](research/advisor-homepage-proposal-review.md)).
The founder answered four questions ([D061](decisions/D061-advisor-proposal-what-we-take-2026-10-15.md)): Kheelu on the
first phone screen of Home and the product page; ads stay on Home (no /lp page); the later price as a plain line on
the offer cards; parents' own words from the consented films. The two quotes were read off the films' burned-in
subtitles locally (ffmpeg frames; the transcripts stay local: they name children and a neighbourhood). Wave 8c in
[tasks](engineering/tasks.md): 8c.1 the first phone screen (high), 8c.2 the later price and the share link, 8c.3 the
quotes, recognition strip, four steps and example (high), 8c.4 the FAQ wording, a languages answer and guard entries.
[A fact pack for the advisor](brand/for-the-advisor.md) for the founder to forward.

## [2026-10-15 04:41] build | Wave 8c handed to the build workflow (run `wf_6522caae-8ac`, base `94a799f`)
Four builders in parallel worktrees (8c.1 and 8c.3 high risk: adversarial review, fix, re-review; 8c.2 and 8c.4
normal: one review), ports 3461-3464 and 6011-6014. Lighthouse in the worktrees is advisory (four builds on one machine,
on battery); the main session re-measures after the merge. Then: merge, full `npm run verify` and build, targeted
Playwright on Home and the product page, Lighthouse, the CMO's phone review of the built pages, deviation rows, beta.

## [2026-10-15 05:19] decision | D061 follow-up: seven more answers from the founder (asked after the build started)
The founder asked whether we had questions before building; the main session asked seven. Answers: the approved hero
art's Kheelu on the first phone screen (what 8c.1 builds); no label line; the share text approved as written (what
8c.2 builds); no cash on delivery (revisit after launch); Home fold 5 keeps its heading; Made in India (already decided
in D034 and on the site: footer, "Country of origin"; now also a perk on the offer cards, new task 8c.5 after 8c.2);
nothing else from the rejected list. None of the answers changes the running build.

## [2026-10-15 05:39] decision | D061 item 12: the expert video comes back as a trimmed clip (founder); cut proposals running
The founder asked to keep the counsellor's video, as "a video from an expert". It is the founder's own YouTube video
(4:46). Downloaded locally (audio, captions, 720p video; kept git-ignored in the advisor's folder) and read: the first
half is general (screens, talk), the second half makes results claims about Kheelu the site cannot carry. Founder:
a trimmed clip of the general part only; credit "Chaitra, therapist and developmental coach" (no "Dr."); written
permission on file; paid or given a Kheelu, so a disclosure line. Changes D038 F9 for this video only. The CMO and a
claims reviewer propose the cut independently (workflow `wf_7be1470f-7e4`); task 8c.6 builds it after 8c.3.

## [2026-10-15 06:11] decision | D061 item 13: the expert clip's details (founder); task 8c.6 specified
The CMO and a claims review proposed cuts independently (workflow `wf_7be1470f-7e4`): both on the product page after
the offer, both cut before "Dr." and before every Kheelu claim, both with the disclosure "Kheelona made this video with
Chaitra and compensated her for it."; the CMO found her coat badge reads "Dr Chaitra C R" beside a medical symbol.
Founder: no "doctor" in our text, the coat and badge shown as they are (risk accepted), the CMO's 34-second cut, the
original YouTube video unchanged (the site hosts its own copy, never the full video), built from the 720p download.
Task 8c.6 in [tasks](engineering/tasks.md) carries the cut, the 11 caption lines, the copy, the guard entries.

## [2026-10-15 08:00] build | Wave 8c 8c.1-8c.4 merged; verify after one guard exception; production build green
Workflow `wf_6522caae-8ac`: 8c.3 passed its adversarial review; 8c.2 and 8c.4 failed review once and were fixed (the
main session checked both fixes: the CTA spec reads the values placed after Gate A from the registry; the claims guard
has no RegExp modifier group and loads on Node 22.23.3, prebuild step 15 green on it); 8c.1 met 390 × 844 and
412 × 915 on both pages with a 4:3 phone board, not 360 × 590 (the founder: leave as built, D061 item 14), and its
last fix round was lost to a network error (worktree clean). Merged `1cdc5c1`, `6677665`, `38a1d96`, `a6e06f4`;
the main session resolved the shared rule lists (deviations.ts, two route tests, components.md) in one order and
updated two assertions (the offer rule before the claim fixes; two hero LCP images, one per board). `npm run verify`
found one red: `test/utm.test.ts` refused `src/content/en-IN/share.ts` (the share message's tagged kheelona.com
address); ruled not an internal link and given a named, self-checking exception. Production build: 20 journal pages,
no open placeholders. Deviation rows V38-V46 filed; the Gate B pack lists them and the WhatsApp ₹ check. Follow-ups
folded into 8c.5 ([tasks](engineering/tasks.md) "8c.1-8c.4 merge rulings").

## [2026-10-15 08:03] qa | Wave 8c merge: Home and the product page in the browser, green
`KH_SLUGS=home,meet-kheelu` on the merged build (`aed858d`): visual and text parity (with the V38-V46 rules),
first-screen, cta, axe, no-sideways, perf-budget, content-integrity, chrome, no-js: 190 passed, 8 skipped, 0 failed.
The 8c worktrees removed (merged, clean). 8c.5 and 8c.6 building (workflow `wf_011a9512-2c5`, base `aed858d`).

## [2026-10-15 09:14] build | Wave 8c 8c.5 and 8c.6 merged (`576c8d9`, `2729940`); review follow-ups fixed by the main session
Workflow `wf_011a9512-2c5`: both passed review first time. 8c.5: "Made in India" on both offer cards (DS `house`),
the share link in a new tab (Button gains `target`), the hero's help line out of the WhatsApp bubble's column (no
hero link under the bubble at the matrix phones; Kheelu's first-screen boxes unchanged), content-integrity allows the
cap twice on Home, llms.txt answers the languages question. 8c.6: the 34-second expert clip in its own fold after the
product page's offer (poster first, tap to play, captions in the DS style, Nunito ExtraBold on white pills, which the
main session accepted over the task's dark box; the disclosure burned in and printed under the credit); the final
file transcribed locally holds only the 11 caption lines. The clip's build and words-check scripts kept beside the
local-only source (`wiki/raw/feedback/advisor-homepage-2026-10-12/expert-video/`). The optional Home link was not
built (fold 3's one link slot is taken). Main-session follow-ups from the reviews: the poster's alt no longer says
"white coat"; the fold's never-list test reads each line apart (a leading "Dr." was missed); the endorsement entry also
catches "Recommended by a speech therapist", "Paediatrician-approved" and the like; perf-budget weighs the expert
poster; `/pricing.md` no longer lists "Made in India" under "Included" (pins re-set). Rows V47 and V48 filed; V38, V40,
V42 amended; claims.md's advisor row points to D061.

## [2026-10-15 09:26] qa | Wave 8c close checkpoint: verify, build, Storybook, browser, Lighthouse
`npm run verify` 307 files, 6489 passed; production build green (20 journal pages, no open placeholders); Storybook
built; Playwright on Home and the product page (parity with V38-V48, first-screen, cta, axe, no-sideways, perf-budget,
content-integrity, chrome, no-js, films, tap-areas): 215 passed. Lighthouse (battery, indicative): local Home 93,
product 94, store 98; with the tags Home 85, product 83, store 84 (the unchanged store also fell from 88-91, so the drop
is mostly the run's conditions; re-measure on mains power with `/stories`, Gate B pack). Found: Best Practices lost
`image-aspect-ratio` on Home and the product page: the hero board hidden at phone widths (task 8c.1) asks for a 1 px
candidate, and Lighthouse read its size from the width and height attributes although the element has no box. Phones
get sharp candidates (w=256-384, probed in Chromium at 360, 390 and 412). Fixed with `object-fit: contain` on art-board
layers (no change on screen: visual parity green on six art-board pages; BP back to 96, the audit passes).

## [2026-10-15 09:31] deploy | `beta` `cf60e8a` deployed (wave 8c); the CMO's built-page review running
The first push timed out (HTTP 408 on a slow upload with the 3 MB clip); a retry with a larger `http.postBuffer`
went through (`ee273b5..cf60e8a`). Vercel "Deployment has completed" in 32 s; the product page on beta shows the expert
fold, "Made in India", the later-price line and the parents' quotes. GitHub's push reply flagged Dependabot alerts on
the default branch (`main`, the live site: G25 is Aman's). The CMO reviews wave 8c on beta, phone first (workflow
`wf_cb359084-f20`); a second reviewer checks any blocking finding.

## [2026-10-15 09:57] qa | The CMO's review of wave 8c on beta: passed, 12 minor; tasks 8c.7 and 8c.8 building
[The review](qa/cmo-review-wave-8c-2026-10-15.md) on `cf60e8a`: all eight checks pass (the first phone screen, the offer
cards, the quotes, the strip, the expert fold, the FAQ, the page order, every new line); Lighthouse on beta Home 91,
product 99. m1 (not from 8c): Home throws React #418 on every load on beta. The main session found the cause: Vercel
re-renders Home (ISR, STALE) under the segments `["", "index"]`, so `usePathname()` is `/index` on the server and
the buy bar is left out of the HTML, then added in the browser. A stub-adapter local build prerenders `/` and has the
bar, so only Vercel's runtime shows it. Task 8c.7: a path hook that normalises `/index`, the four shell components on
it, a page-error guard in the e2e fixtures, a beta deploy check. Task 8c.8: the product page's rulings (the strip after
the offer, the clip re-encoded with raised captions, a readable disclosure and a clean poster, the clip capped on
laptops, the FAQ's "What if my child doesn't like it, or it stops working?", the film button in the languages answer,
the credit clear of the bubble, the example's closing line dropped). m9 and m12 are the founder's (workflow
`wf_71b12167-174`, base `1963f060`).

## [2026-10-15 09:59] decision | D061 item 15: no disclosure line under the parents' quotes (founder)
The CMO's m9 asked whether either family got Kheelu free or at a discount. Founder: "No need to add any line". Recorded
with the endorsement-guidelines risk accepted, as for the films (D040); the expert clip keeps its disclosure.

## [2026-10-15 11:21] build | 8c.7 and 8c.8 merged; rulings; docs
Workflow `wf_71b12167-174`: 8c.7 passed its second adversarial review (round 1 found the beta check read the build's
prerender, not Vercel's runtime render: the runbook's loop now waits 5 minutes and reads a HIT after a STALE); 8c.8
passed first time. 8c.7: `src/lib/page-path.ts` (`usePagePath()`, `/index` folded to `/`) read by StickyBuyBar,
NavBar, WhatsAppFloat and MotionController (MetaPixel and PostHogGate untouched), a whole-tree rule that only it reads
the raw path, tests with the path mocked to `/index`, a page-error and hydration guard on every e2e spec (the LP
probe's own browser not yet covered: follow-up). 8c.8: the strip after the offer (offer card 3,102 → 2,828 px at 390),
the clip re-encoded (captions' foot at 69%, ruled over 80% on the builder's evidence of Chrome's control row; the
disclosure at caption size; the poster's face clear; 700 px cap from 720 px; credit left on phones), the product FAQ's
"What if my child doesn't like it, or it stops working?", "Two languages" an in-page link that plays film 6 (ruled over
the button, which needs a new rich-text node, and the drop, which breaks the 40-word rule), the example's closing line
dropped. Rows V41, V42, V44, V46, V48 amended; the Gate B pack carries the beta deploy check; structure.md lists
page-path.ts. Follow-ups: FAQ-answer links in the browser's blue (as the approved mockup's), the LP probe's page-error
coverage, a few comments still give the expert fold's old place.

## [2026-10-15 11:48] deploy | `beta` `398c5ee` (8c.7, 8c.8): Home's runtime render carries the buy bar; no React #418
Checkpoint before the push: `npm run verify` 308 files, 6536 passed; build green; Playwright on Home and the product
page 156 passed; the stand-in run 453 passed (the page-error guard live on all). The first push failed locally (zsh read
`$H:r` as a modifier; nothing reached GitHub); `git push origin reset/website-v2:refs/heads/beta` then went through.
Vercel Ready at 06:12:18Z. The runbook's check (§5), run 5.5 minutes later: `HIT, HIT, STALE, HIT`; the HIT after the
STALE (Vercel's runtime render, still under `"c":["","index"]`) carries `class="kh-buybar`. Chromium on beta at
390 × 844 and 1440 × 900: Home and the product page each one buy bar, no page or console error (Vercel's feedback
script excluded). The CMO's m1 is fixed on Vercel.

## [2026-10-15 12:07] decision | D062: quick visual changes from here on; the project summary written
The founder: "now we are going to do quick visual changes from here on, and till we do final changes, we will keep it
quick changes" and "we will do detailed QA and other integrations once website is final." Recorded as
[D062](decisions/D062-quick-visual-changes-until-final-2026-10-15.md): per batch, `npm run verify` and the build, a
quick review only for a risky change, push `beta`, docs updated; the full Playwright, Lighthouse, CMO reviews, beta QA
and the integrations deferred to the final pass; the non-negotiables kept. [Project summary](engineering/project-summary.md)
written: where it lives, what is built (waves 1-8c), the decisions, the quality at `398c5ee`, how a batch runs,
what is deferred, what waits on the founder, and the first quick-change batch.

## [2026-10-15 12:31] decision | D063 and quick batch 1 handed to the build workflow (`wf_3b6c14b5-b84`, base `23d83d31`)
The founder chose the hero photo B2 (Advik · studio hug) from a sheet of 13 candidates in five kinds, and kept the
phone number only on `/contact` and the legal pages' seller block (E-Commerce Rules r.4(2)(d)); the GSTIN comes off
the site; the year-by-year content adapted to the claims rules by the main session (all lines `findBanned`-clean;
the guard does not catch "at their own pace", "a tutor" or "grows with them", so they were dropped by hand)
([D063](decisions/D063-quick-batch-1-choices-2026-10-15.md)). Six builders under D062's quick rules: Q1.1 hero, Q1.2
"What is Kheelu?" sticky scroll, Q1.3 safety collapsible, Q1.4 films order, offer alignment, footer gaps, Q1.5 GSTIN and
phone, Q1.6 the WhatsApp logo from Wikimedia Commons.

## [2026-10-15 12:33] build | Quick batch 1 on hold at the founder's word ("hold it")
Workflow `wf_3b6c14b5-b84` stopped before any builder committed; the six empty worktrees removed. Nothing running.
The batch stays specified in [tasks](engineering/tasks.md) (Q1.1-Q1.6) and [D063](decisions/D063-quick-batch-1-choices-2026-10-15.md),
ready to start again when the founder says go. Beta unchanged at `398c5ee`.

## [2026-10-15 13:22] decision | D065: the site sells; the founder answers G26, G28, G29, G30 before the end-to-end update
The founder asked for the whole site updated end to end, phone first and consistent across pages, as a D2C site that
sells, and went to sleep after answering: the direct promise within D016, ages 3 to 7, "Pre-order Kheelu" with a short
price line (GST and the breakdown only at checkout), first 500 on offer cards only, the daily talk-time limit (G28),
"Nothing renews without you." (G30), "Delete all chats" deletes from the servers since the app changed (G26), the
doesn't-know line (G29) ([D065](decisions/D065-selling-site-founder-answers-2026-10-15.md)). The copywriter's plan is
being written (workflow `wf_2e1884fe-cd4`); then the build.

## [2026-10-15 13:42] build | The selling update: the D2C plan, copy v2 and wave 1 running (founder asleep)
The copywriter's D2C plan (workflow `wf_2e1884fe-cd4`: copy audit, D2C patterns, PostHog, claims; the CMO and a growth
marketer challenged it) was written before D065 and contradicted it; both challengers said so. Main-session rulings on
what D065 left open (recorded in the copy v2 run and tasks): Home keeps D064's sequence with the offer moved up after the
expert clip, the compare table to the product page, the guides and "How we can help" off Home, at most three exits; the
sticky-scroll section headed "Kheelu asks. Your child thinks." with six points and "What is Kheelu?" kept as FAQ 1; a
sticky laptop nav from 900 px; one risk-reversal line "Full refund until dispatch · {returnDays}-day returns"; the hero
link "Watch Kheelu with real children" (new cta `hero-film`); offer cards keep the split without "incl. GST"; real film
posters, not AI cast photos, beside real captions. Copy v2 (workflow `wf_14d4124c-342`: rewrite, guard, CMO, fix) and
build wave q2a (`wf_708188f8-5e5`, base `f6096ce5`: Q2.1 picture, films, offer; Q2.3 GSTIN and phone; Q2.4 WhatsApp logo
and footer; Q2.5 motion and the sticky nav; Q2.6 the clip without burned-in words; Q2.8 the short price line) run in
parallel; wave 2 (Home's middle, safety, every page's close) follows the approved copy.

## [2026-10-15 15:45] build | Wave q2a merged (Q2.1, Q2.3, Q2.4, Q2.5, Q2.6, Q2.8); verify and the build green
Workflow `wf_708188f8-5e5`: Q2.1 and Q2.3 passed review; Q2.4 and Q2.6 mechanical; Q2.5 and Q2.8 failed review and were
fixed (`cb0d306d`, `ac9ec874`). Q2.8's merge conflicted in 11 files, so a builder integrated it with the merged work in
its worktree (`09618ed4`); then `--no-ff` merges `09574fec` (Q2.8) and `88fadce2` (Q2.5), no conflict. On the merged
tree: `npm run verify` 6728 tests passed (6 skipped); jscpd found one new clone (the micro-interactions' selector list
repeated in the reduced-motion block), fixed by setting that transition only under `prefers-reduced-motion:
no-preference` (`91ac40b2`; motion guard 52 green); the production build green. Deviation rows V49-V57 written and V48
amended (the clip without burned-in words); D050 notes the new logo; structure.md gains the hero-crop and WhatsApp-logo
recipes; two e2e specs' stale strings fixed (films.spec's play label, motion-hero.spec's `home-photo` story). Open from
Q2.8's notes for the final pass or wave 2: the bar's small line wraps at 360 ("refundable · ₹4,999 in / total"), the
full-mode bar line wraps at 360 × 640, the drawer's second note wraps at 360.

## [2026-10-15 15:45] build | The selling update's cta values registered before wave 2 (`ffa029da`)
`src/lib/tracking/cta.ts`, tracking inventory §6, architecture §8.3 and `test/guards/tracking-registry.test.ts` gain the
plan §11 values `hero-film`, `home-why`, `home-asks`, `home-asks-learn`, `home-offer`, `product-ask`, `safety-facts`,
`guide-answers` (new, placed after Gate A, D065) and `finale`'s `/setup` close (held under `finale.added`, so the
mockup comparison stays exact). `see-it-ask`, `see-it-ask-learn`, `compare-learn`, `faq-more`, `hero-learn` and
`product-safety` stop firing and stay registered. No event name or ID changes. The guard was proven red on a planted
change (5 failures), then green (128). `test/e2e/cta.spec.ts` compares built pages with the mockups, so it is re-based at
the final pass (D062).

## [2026-10-15 15:50] agent | Wave 2 of the selling update (q2b) handed to the build workflow (`wf_20668add-448`, base `ffa029da`)
Q2.9 Home end to end (risk high), Q2.10 the product page, Q2.11 `/safety`, Q2.12 every other page's close and the
footer's laptop rows (risk normal), from plan v2. Rulings passed to the builders: the WhatsApp bubble stays persistent
(D050), the hero photo cropped clear of it; the share text stays as D061 item 7; plan §13 items 1-6 and 8 as
recommended; `faqs.ts` split by entry (Q2.9 price-and-advance and its two new ids, Q2.10 cost-and-advance,
delivery-start and after-six-months, Q2.12 the guide's new price answer after how-much); the product page's
statutory "Consumer care" row gets the phone back (Q2.10, the phone guard narrowed to that row); `/llms.txt` shows the
wa.me address (Q2.9). Each builder screenshots its pages at 360, 390, 412 and 1440 and fixes what looks wrong.

## [2026-10-15 16:30] agent | Wave q2b stopped by the account's session limit; work saved and resumed (`wf_195cc865-68e`)
`wf_20668add-448` ended after 24 minutes with no report: all four builders hit the session limit (not a failure of the
work). Saved as WIP commits by name in each worktree: Q2.9 `5ffb51ed` (21 files: CtaBlock, FeatureSplit, OfferSection,
RecognitionStrip, faqs, offer), Q2.10 `d1db9269` (13 files: ExampleConversation, TrustSection's `pointer` variant, the
sections registry; its scratch test moved out), Q2.12 `8f502c28` (10 files: /setup, CloseSection) after its footer commit
`78bf33c4`; Q2.11 had committed `1ffd49f9` and `1207b85f`. The run was resumed with "finish" entries on the same
worktrees, with a note that Q2.10 and Q2.11 both add to TrustSection (keep both at the merge). The account changed at the
founder's `/login` (2026-10-15).

## [2026-10-15 19:10] build | Wave q2b merged (Q2.9-Q2.12); 2 parity tests red, the build green; merge rulings
`wf_195cc865-68e`: Q2.11 and Q2.12 passed review; Q2.9 (two reviews) and Q2.10 (one) were fixed after review and not
re-reviewed. Merged `--no-ff` in the order Q2.11, Q2.12 (`62896f3e`, deviations.ts both kept), Q2.9 (`9d1c29e3`,
faqs.test kept both), Q2.10 (`98373f7f`, 7 files: see its message). On the merged tree `npm run verify`: 6894 passed,
2 failed (the product page's parity list now meets Home's perk list on the shared offer card: ordering, re-pinned by the
follow-up below); the production build green (20 journal pages, no open placeholder).
**Main-session rulings at the merge (the founder signs at Gate B):**
- Edits outside the written Owns accepted, each serving its task's What: Q2.9 CtaBlock, FilmsStrip, HeroSection,
  OfferSection, ui/OfferCard, FeatureSplit, RecognitionStrip, ui/Photo (`lcp: "eager"`, additive: the phone crop loads
  eagerly at no high priority, CMO m14), cta.spec and anchors.spec; Q2.10 `filmLink` exported from faqs.ts; Q2.11
  TrustSection's six-item never list; Q2.12 CloseSection (`meet` optional) and ArticleTemplate (the close by topic). The
  copy pages' meta rows (home.md, meet-kheelu.md, ai-toys-for-kids-in-india.md) take the plan v2's metas: the plan is
  the approved copy.
- The product page's two decision answers stay in the plan's words, approved short and pinned (cost-and-advance 37/31
  words, after-six-months 31): nothing confirmed can lengthen them (F7).
- The machine files' contact: "WhatsApp us: <wa.me address>" and the email on its own line, the same in both.
- Deviation rows V58-V64 written; V28 amended.
**Follow-ups handed to two fix builders** (next entry): the offer cards' Kheelona+ note above the button and no help
line under the product card; the product page's "Recognised by" label strip and its fifth question; the guide on
`price-and-advance` (the duplicate `price-in-total` goes); `/team`'s close lead read from navigation; OfferSection's
unused `close` variant; anchors M2; the help line in the plan's words "Questions? Message us on WhatsApp." and its tap
target at 360; a shared footer rule for parity (V54, V64); `/privacy`'s deletion paragraph against G26; stale comments
and catalogue rows. Home's phone length (18 screens at 390 × 844 against the plan's 13-14) goes to the consistency review.

## [2026-10-15 21:40] build | Fix wave q2c merged (Q2.13, Q2.14); verify 6917 passed, the build green
`wf_97f23df3-150`: both passed review. Merged `bea71b73` (Q2.13: the Kheelona+ note inside both offer cards before the
button, no help line or repeated price under the product card, the product page's "Recognised by" label strip and its
fifth question, the guide on `price-and-advance` with `price-in-total` gone, `/team`'s close lead from navigation,
OfferSection's unused `close` variant gone, anchors M2 proven over the sample-chat tabs) and `e676c84e` (Q2.14: the help
line "Questions? Message us on WhatsApp." from one source, its link a 44 px tap area by DS padding, the footer's columns
one shared parity rule, `/privacy` names "Delete all chats" in two places, six-item TrustSection docs). Catalogue rows
combined. Main-session clean-up `5b245a26`: one "Recognised by" label (`recognitionLabel`), the note with `text-wrap:
pretty`, `/setup` reads `seller.support.message`, films.spec's chip "0:34", chrome.spec's not-vacuous step-aside case on
Home only (the product hero's price is clear of the resting bubble since Q2.10), structure.md's map for Home, the product
page and `/safety`. Rulings: the out-of-Owns edits of both tasks accepted (home.test, the fixtures' `note`, the guide's
test, confirmation.ts, the machine files' "Message us on WhatsApp: <wa.me>" and their DATED re-pins); the store's
checkout column keeps "Rather talk to a person?" (approved mockup, checkout-adjacent). `npm run verify`: 315 files, 6917
passed; jscpd no new clone; DS intact; the build green (20 journal pages, no open placeholder).

## [2026-10-15 21:45] qa | Consistency review of every page at phone and laptop sizes (`wf_78365aa5-dfe`, `5b245a26`)
The founder asked for "website consistency across pages" and "website and Mobile version both are good", so one review
runs before beta although D062 defers the full QA: four lenses on the local production build (the CMO selling on a phone
with a ruling on Home's 18-screen phone length; QA on phones 360/390/412; QA on laptops 1024-1440; a cross-page
consistency extraction), then one independent verifier per blocking or major finding.

## [2026-10-15 22:00] cleanup | Docs updated at the founder's request; the consistency review paused
The project summary rewritten for the selling update (waves q2a-q2c, quality at `5b245a26`, the rulings to confirm,
next steps, waiting on the founder); status and index follow. The consistency review `wf_78365aa5-dfe` was stopped to
save the usage allowance; resume it with `resumeFromRunId` (finished reviewers replay from cache).

## [2026-10-15 23:30] qa | Consistency review done: 16 serious findings, all confirmed; R1, R2; fixes Q2.15, Q2.16
`wf_78365aa5-dfe` (resumed after the pause; 20 agents): the CMO, QA phones, QA laptops and a cross-page extraction found
42 findings; each of the 16 blocking or major ones was confirmed by an independent verifier, none refuted. The CMO's
[review](qa/cmo-review-selling-update-built-2026-10-15.md): the update sells on every page; the CTA block's four shapes on
phones is the one major failure. **Rulings (main session):** R1, Home's phone length (about 15,000 px, 18 screens at 390 ×
844, the offer at screen 9) accepted for launch with no cuts and guarded (offer heading ≤ 7,700 px, page ≤ 15,500 px);
after launch, compare how far paid phone sessions get from `#asks` to `#offer` (the founder decides any test). R2, one
CTA shape: full width with the arrow on phones, inline from 720 px. The product FAQ keeps "Still have a question?" (plan
§3 fold 11 names it). The ghost link under the closes reads "See how Kheelu works" everywhere. Deferred: the laptop hero
crop still downloads on phones (CMO-9; next/image has no per-viewport priority); an inline buy block after the
product page's compare table (CMO-8: a new placement, the founder's); Home's hero at 1024 × 768 (QAL-12); the footer's
full-width layout (QAL-13). Fixes written as tasks Q2.15 (the CTA block, the offer folds, closes, copy and rhythm) and
Q2.16 (layout and chrome defects).

## [2026-10-16 01:10] build | Fix wave q2d: Q2.16 merged; Q2.15 resumed after an API timeout (`wf_517716ff-de8`)
`wf_409ee373-453`: Q2.16 (layout and chrome defects) built, failed review on one red browser check (the /thanks
bubble as a small tap target while stepped aside) and was fixed (the tap-target check skips inert targets; a /thanks
browser case added). Merged `1c615207`: the bubble steps aside from `/contact`'s contact ways, the hub's topic chips,
the 404's list and `/thanks`'s chargeback line (D050 otherwise unchanged); titles and wrapping button labels balance
(no lone last word); links in FAQ answers and trust bodies take the DS link colour; the store header's logo never
shrinks and its trust rows get 44 px tap rows (CSS only); the footer's legal row is one group; `/safety`'s controls in
one column from 900 px; `/team`'s founder heads wrap by the card's width; the compare table's caption inset; FAQ rows
hover on pointer devices. Rulings: `text-wrap-style: balance` over the spec's `pretty` (measured: pretty left 18-29 lone
words); the founder head's width-dependent wrap (the token guard refuses 1199 px); the out-of-Owns test edits accepted.
Q2.15's builder stopped on an API timeout (no response for 13 minutes) after committing R2's one CTA shape and the
product close (`fb3d4ce6`); its offer-fold work was saved as a WIP commit (`b0b3e6df`) and the task resumed.

## [2026-10-16 01:40] decision | D066: the founder's answers on the built selling update
Asked one by one: the WhatsApp bubble appears after the hero on Home's phones (overturns the overnight ruling); the share
text signed (no GST); one more Pre-order block after the product page's comparison table; of three wordings only "See
how Kheelu works" (the offer lead and the closes' eyebrow stay as built, so Q2.15's versions of those two are not taken);
F7 not decided; G29's pre-launch test line removed everywhere; G28's Wi‑Fi-off-at-rest and no-endless-conversation lines
added; Home's length kept (R1); G27's sentences stay off. Built as task Q2.17 after Q2.15 merges.

## [2026-10-16 03:10] build | Q2.15 merged (`0f438089`); Q2.17 (D066) handed to the build workflow (`wf_c035e7f1-354`)
`wf_517716ff-de8` (resumed after the API timeout) passed review: one CTA shape on every page (R2: full width with the
arrow on phones, inline from 720 px); one offer fold on Home and the product page from 900 px (card and picture
top-aligned, the trust line and the card's third row as two rows); the product close laid out as every close; the
product's safety link as Home's secondary button; the drawer's note on two lines; the band rhythm on `/safety` and
`/setup`; Home's language-clip caption at its player's width; the sticky scroll's points at the reading measure; the
guide's close trust line on one row; "3‑year‑old" unbroken; `test/e2e/home-length.spec.ts` (R1: the offer heading at
7,545 px, the page 15,003 px at 390 × 844, limits 7,700 and 15,500). Merge conflicts (not-found.test's import,
two catalogue row pairs) resolved by keeping each side's changed row. Q2.15 also changed Home's offer lead and added a
"Pre-order" eyebrow to five closes; the founder declined both (D066 item 4), so Q2.17 reverts them along with D066's
other items.

## [2026-10-16 05:00] build | Q2.17 (D066) merged (`e395a2d1`); rows V65-V68; verify and the build before beta
`wf_c035e7f1-354` passed review (its own verify: 7027 passed; the build green). Built: Home's phone bubble after the
hero (hidden and inert until the buy bar first shows; `data-buybar-seen` from StickyBuyBar); the signed share text; a
Pre-order block after the product page's comparison (`product-compare`, registered after Gate A under D066); the
pre-launch test line off the product page, `/safety`'s answer and `/terms` §12 (the journal snapshot had no hit); G28's
two lines on `/safety` and the product page (claims page notes them confirmed); Home's offer lead and the five closes'
eyebrows back as approved. `/llms.txt` re-dated 2026-10-16 (the Safety tab line left). Ruling: the bubble waits only on
Home (where `#hero-cta` is the Pre-order button); `/contact` unchanged. Deviation rows V65 (one CTA shape), V66 (offer
folds and consistency), V67 (layout and chrome), V68 (D066); D050 notes the change. Known for the final pass: the product
page's visual parity is red at 360/390/1440 (the offer fold's composition changed in Q2.15; re-based on the approved beta,
D062).

## [2026-10-22 13:30] decision | D067: the founder approved the drafted legal pages as final
Privacy, terms, refund and shipping are `status: "approved"` in `src/content/en-IN/legal/` (words unchanged, "Last
updated" 14 October 2026); the draft notes are gone from the redesign's legal page sources, `tools/import-legal.py` and
`pages/_shell/facts.json`. The production prebuild's placeholder guard (step 30) no longer stops on the legal pages.

## [2026-11-10 21:34] decision | D068: deliveries start 15 December 2026
The founder moved the public delivery date from mid-November to 15 December 2026 (2026-11-10). The line reads exactly
"Deliveries start 15 December 2026" on every page, the store, `/thanks`, the receipt of a new order, `llms.txt` and
`pricing.md`, and the Product JSON-LD `availabilityStarts` is `2026-12-15`. D023's other terms stand; the date in D023 and
D037 is superseded. The retired date is a banned phrase in delivery wording (`delivery-mid-november`, claims §4); the
frozen mockups keep the old line, which the parity layer reads with the new date applied (deviations V69). The 42 copy
blocks of `wiki/site/pages` and the facts page follow. Built as action F1.

## [2026-11-13 17:00] decision | D069: OpenAI's Ads Measurement Pixel and Conversions API measure the ChatGPT advertising
The founder asked for the ChatGPT advertising to be measured (2026-11-13). OpenAI's pixel (`CtmHigpYxafJN3qgbj3xnv`) loads on the
three production hosts only, off on a team device, from `src/lib/ads/` (loader, event data, optional server call); `order_created`
carries the raw order reference as its event id and the amount in paise. OpenAI switches automatic advanced matching on with no
option to turn it off, so `OPENAI_AAM_POLICY` ("verified-pages" by default, "require-off" as the alternative) keeps the SDK off the
pages that show the company's contact details. The ad click rides in the existing `fb_attrib` JSONB as `oai_oppref` / `oai_obref`
(no migration); the server call sends nothing without `OPENAI_ADS_CAPI_KEY`, off production, or for an order with no OpenAI
reference. The Report-Only CSP admits two exact OpenAI origins. `/privacy` is not changed here: its wording waits for the founder.
Built as action F6.

## [2026-11-13 18:05] decision | D069: /privacy names OpenAI's tools; its "Last updated" is 13 November 2026
The founder approved the OpenAI wording for `/privacy` on 2026-11-13. It is in both sources of the page (the redesign's
`pages/privacy.html` and its built `privacy/index.html`, and `src/content/en-IN/legal/privacy.ts`) and in the quoted copy
blocks of `wiki/site/pages/privacy.md`: the OpenAI Ads Measurement Pixel and OpenAI Conversions API blocks, `kh_oppref`, "a
Meta or OpenAI cookie", the reports our server sends to Meta and OpenAI, an OpenAI row in the recipients table (linking OpenAI's
privacy policy) and the ChatGPT advertising sentence. "Last updated" is the founder's date (D055 item 8, D067), so it moves
from 14 October to 13 November 2026 on `/privacy` only, with the page's sitemap `lastmod`; terms, refund and shipping keep 14
October. The earlier entry of 17:00 ("its wording waits for the founder") is superseded by this one. Built as action F6.

## [2026-11-13 18:15] decision | /privacy: one sentence discloses GA4 Google signals, pending the founder's sign-off
The founder decided to turn on Google signals in the GA4 property after the merge; the setting is his, and agents never touch it.
The Google Analytics block of `/privacy` gains one sentence for it: "We’ve also turned on Google signals: if you’re signed in to
Google with ad personalisation on, Google links your visits to your Google account through its cookies and gives us totals such
as age range, gender and interests, never who you are, and you can turn this off in your Google ad settings." It is in both
sources of the page and in the quoted block of `wiki/site/pages/privacy.md`, in its own commit so it can be dropped cleanly, and
it still needs the founder's sign-off on the wording. "Last updated" stays 13 November 2026. Built as action F6.

## [2026-11-13 18:27] decision | /privacy: the summary card, the retention list and kh_oppref brought in line with the tool blocks (D069)
The founder approved the Google signals sentence (kept as committed) and had three spots on `/privacy` fixed before the merge: the
summary card "This website measures visits." now says the Meta Pixel follows visits to other sites, that a visitor signed in to
ChatGPT in the same browser may be recognised by OpenAI's pixel, and that a visitor signed in to Google with ad personalisation on has
their visits linked to their Google account; the retention list's cookie item reads "kh_utm, kh_fbclid and kh_oppref for as long as your
visit lasts; kh_order for 2 hours" (`kh_oppref` is a session cookie); and an item "OpenAI keeps what it receives as described in OpenAI's
privacy policy" (linked; that page gives no fixed period) follows Meta's. Both page sources and the quoted blocks of
`wiki/site/pages/privacy.md` carry the words; "Last updated" stays 13 November 2026. The register of deviations from the frozen mockups
has the row for all of `/privacy`'s D069 words (V70). Built as action F6.

## [2026-11-24 12:00] decision | D070: the conversion bug fixes B1 to B7, one pull request each
The founder approved the fixes from the 24 November customer-journey review, each by name: the phone scroll snap goes
and the films viewer keeps the page's place (B1); Razorpay can return through our own server, and the store recovers
the order a tab started (B2); a per-tab form draft without the child's age (B3); `keepalive` on the confirm call (B4);
a Pre-order tap that goes at once and a cached store page (B5); approved wording for the rejected lines, a permanent
redirect for `/products/khelu`, an early store page view and a payment-window-left signal (B7). Each is its own pull
request with the Lighthouse gate; the founder merges.

## [2026-11-24 15:00] decision | D070 addendum: the store says "Khelu" (C1 PR 1, K-176)
The founder approved the store name in chat ("The store name: 'Kheelu' → 'Khelu'"). Every buyer-visible "Kheelu" on the store (the
page, `/thanks`, the event page, the not-found page, titles, descriptions, share-card alt), the order email and the Razorpay payment
sheet now reads "Khelu"; event names and payloads, IDs, database values, image file names, CSS classes and URLs did not change. The
frozen mockups keep Gate A's word: deviations.md V71. Frozen files changed only by reviewed patches naming D070 / C1.

## [2026-11-24 17:00] build | D070 addendum: the reservation page, Pay always on screen, no new words (C1 PR 2, K-176)
The founder's "Go" of 24 November covered five UI/UX changes; this is the store layout (Change 1, items 1 to 7 and 9; the three
safety lines stay out until Q24). On the store page only (the event pages pass none of the new props): a pay bar below 900 px
(the DS buy bar, fixed; the form's own button mirrored; a tap submits the same form; it shows from the first scroll and steps aside
for a field's focus, the consent tick, the alerts, B2's notice, the form's own button and the footer), the form's own pay button
sticky in its column from 900 px, the refund and delivery trust links opening the store's own question in place (their `href`s
kept as the no-JavaScript fallback), the three money answers open at load, the questions directly under the pay block with the
agreement card after them, and the small Khelu linking to the first film. No visible string, no design-system file, no URL changed.


## [2026-11-24 21:45] decision | D071: the test store takes Razorpay Test Mode payments; the key mode must fit the build (T1, K-182)
The founder's one-by-one sign-off of 24 November (a permanent Razorpay test environment) supersedes D051, "beta never takes a payment".
`storeEnv()` now accepts a store configuration only when the Razorpay key's mode fits the build: production `rzp_live_` only, the
test store (beta) `rzp_test_` only, preview and development anything but `rzp_live_`. A refused key reads as not configured (the
store says "opening shortly", the routes answer 503, `missingStoreEnv()` names `RAZORPAY_KEY_ID`), never throws, and logs one line
with the mode only. Email is off on beta. New `src/config/test-store.ts` lists the test Supabase projects (production refuses them,
beta requires one once the list has one; empty for now, T1b adds the id). Frozen `src/lib/store/env.ts` changed only with its
regenerated reviewed patch naming D071; D051 is marked superseded. Production with a live key answers as the tag does.

## [2026-11-25 15:30] decision | D072: the address form takes any house/street and city, and the PIN code must belong to the picked state (K-184 B8)
The founder's one-by-one sign-off of 25 November (checkout code). The address is asked after payment, so a blocked form leaves a
paid order with no address, and an iPhone test of the test store showed a house called "10" refused. `validateAddress` now takes any
non-empty house/street (1 to 120) and city (1 to 60), and refuses a PIN code whose first three digits belong to another state with
"This PIN code belongs to a different state. Please check your PIN code and state." under the PIN field and in the address route. The
table is the new `src/lib/address/pin-state.ts` (a new file inside the frozen `src/features/preorder/lib/` would fail checkout-freeze),
built from the Department of Posts' All India Pincode Directory: a shared prefix accepts every one of its states, an unknown prefix
(and 9xx) is always allowed. Frozen `validate.ts` changed only with its regenerated reviewed patch naming D072; frozen `validate.test.ts`
by one literal (a Karnataka PIN). New assertions in new test files. `site/checkout.md`, `qa/test-plan.md` and `engineering/structure.md` updated.

## [2026-11-25 22:30] decision | D070 addendum, recorded a day late: the founder's "Go" of 24 Nov on five UI/UX changes, UI/UX only
In chat on 24 November the founder approved five UI/UX changes from the same customer-journey review as D070, in this
order: (C1) the reservation page as one clean page with Pay always on screen; (C2) a payment that can't lose a parent:
B2 to B4, then the in-app browser notice goes once the test payments pass; (C3) a short, normally scrolling phone home
page with the existing decision sections moved up; (C4) decision content first on the product page; (C5) the Pre-order
button kept with engaged visitors (the films viewer; Team, Safety, Privacy). The rule that came with it: UI/UX only, no
new copy, no design-system edit; the approved content changes were the store's "Khelu" and B7a's language line. C2's "UPI first" was skipped
because it needed a new label; the Razorpay prefill already existed; B2 to B4 merged on 24 November (#29, #31, #36), and
the notice stays until the phone tests on the test store pass, then goes app by app (D071). The home headline stays as
it is (the same message); later that day the founder also kept the footer line and the "Talking helps young brains grow"
chapter, and asked for C6 (the home films lead removed) and C3b (the films right after the demo, on phones only). Each change is its own
pull request, one entry each below (C1's are the entries of 24 Nov 15:00 and 17:00). Merge times are IST. The same
answers are recorded as an addendum in [D070](decisions/D070-conversion-bug-fixes-2026-11-24.md).

## [2026-11-25 22:30] build | C3 (#40): the phone home page: decision sections first, nothing pinned (one-time Lighthouse exception)
Merged 24 Nov 16:00 (`263de09e`), stacked on B1 (#32), after the founder checked the preview on a phone. Phones under
700 px only, by CSS `order` on the home page (a `page--home` body class is the only HTML change), so every section and
every word stay: hero, statement, the demo, then the offer, safety, privacy and the FAQ, then the story as before.
Nothing is pinned on phones any more: chapters that advanced by scrolling advance by time while on screen, the films are
a sideways list, and crossing 700 px reloads the page once. The first screen shows the existing ages and price line
again (hidden on phones since 22 Oct); the hero's two scroll-animated lines are not shown on phones; the bottom bar
keeps "Pre-order Khelu" as the main button. On a 390 x 844 phone the page went from 28.0 to 16.6 screens and the offer
from 89% to 14% of the way down. No visible string changed. Gate: the founder's one-time exception (entry below);
accessibility 100 = 100, product 91 = 91.

## [2026-11-25 22:30] build | C6 (#41): the home films lead removed at the founder's request
Merged 24 Nov 16:08 (`e341a827`). "Seven short films with our pilot families, and a word from an expert." is removed,
not rewritten, from the films section of `/` (`redesign/index.html`); it appeared nowhere else as visible copy. The
founder's reason (24 Nov): that stage is over, so customers are no longer called "pilot families" or "pilot parents" in
new wording. The legal and privacy pages' "pilot families" wording is left for the legal review, on hold until
30 November. Gate passed (home 93 = 93, LCP 3.21 to 3.10 s).

## [2026-11-25 22:30] build | C5 (#43): "Pre-order Khelu" stays in the films viewer and at a film's end
Merged 24 Nov 17:02 (`c3949767`). In the full-screen films viewer on `/` and the product page, the bar's own "Pre-order
Khelu" button sits in a strip under the film, never over the picture; a tap closes the viewer first, then opens the
store, so Back returns to the page. A film that ends holds on its last frame with the button solid and the footer's
existing price line beside it (before, it moved on to the next film by itself); a tap replays, a swipe goes on. Team,
Safety and Privacy already carry the same sticky bar, so they needed no change. Taps on the viewer's button report
`cta=film-viewer` ([tracking inventory](site/tracking-inventory.md)). No visible string changed (existing text in a new
place). Gate passed (home 94 = 94, product 91 = 91, team 94 to 95).

## [2026-11-25 22:30] build | C4 PR 1 (#30): the product page is served at /products/khelu; /products/kheelu and every older product address answer one 308
Merged 24 Nov 17:14 (`f1c6d2f3`); the rules are in [D070](decisions/D070-conversion-bug-fixes-2026-11-24.md)'s addendum
of 24 Nov. Canonical, `og:url`, the sitemap, the Product and Offer `url`, WebPage, BreadcrumbList, the navigation, the
footer, the 133 internal links, `llms.txt` and `pricing.md` use `/products/khelu`; the old URL is in no sitemap.
`/products/kheelu` and every older product address reach it in one permanent hop (Next answers 308 for `permanent:
true`, the same effect as a 301) on the apex and `www`, query kept; a test forbids chains. The Product `@id` stays
`https://kheelona.com/products/lumi#product` (ADR-012). No visible text changed. Gate passed (product 91 = 91, home
95 = 95).

## [2026-11-25 22:30] build | C4 PR 2 (#42): the product page puts the decision content first
Merged 24 Nov 17:23 (`d3850af0`), `/products/khelu` only, layout only. Order: hero, films, the safety summary, the FAQ,
then what you get, logos, how it works, example conversations, modes, comparison, details and the close (a DOM move, so
keyboard and screen-reader order follow; 17,452 to 11,727 px tall at 390 px). The cost and the refund questions lead
the FAQ, and the FAQPage JSON-LD follows in the same order with the same text (there is no delivery question, so none
was added). Modes, comparison and the details fold into closed `<details>`; the declarations (MRP, origin,
manufacturer, consumer care) stay open. The hero button and the sticky bar are the main buttons; the other buttons use
`.btn--ghost`. The home page's sound engine no longer starts inside the first tap on every page (a FAQ tap 160 to 96 ms,
local, 4x CPU). No visible string changed. Gate passed (product 91 = 91, home 95 = 95).

## [2026-11-25 22:30] build | B7a (#33): the Spanish/French language list replaced with the approved line
Merged 24 Nov 18:16 (`7db9ce1a`). The founder narrowed B7 part (a) on 24 Nov to this one change. Wherever the site
listed "10 languages, including ... Spanish and French" (the product page's spec row, the product FAQ answer and its
FAQPage text, the Product structured data on home and the product page, row 5 of the buyer's guide's table, three
`llms.txt` lines, and the blog sentence that `facts.json` rewrites at build), it now reads "Speaks English, Hindi,
Kannada and 7 more Indian languages." word for word; where the line answers a question it reads "Khelu speaks English,
Hindi, Kannada and 7 more Indian languages." (the founder's OK, 24 Nov). The Spanish and French chips are gone from the
home languages chapter and the product page's language card. Guards: `languages-list-spanish-french`
([claims](product/claims.md) section 4) and `test/guards/rejected-wording-built.test.ts`. Unchanged by the founder's
choice: the home headline, the footer line and the "Talking helps young brains grow" chapter. Gate passed (home 94 to
95, product 91 = 91, buyer's guide 96 = 96). Left for the founder (PR #33): the same line in the blog dashboard's copy
of "The hard questions parents ask about AI toys".

## [2026-11-25 22:30] build | C3b (#44): on phones, the films come right after the demo
Merged 24 Nov 18:58 (`2abedb0e`), at the founder's request of 24 Nov (phones only). The phone home order is now hero,
statement, demo, films, offer, safety, privacy, FAQ, then the rest as C3 left it; the films start at 14% of the page
instead of 49%. Layout only: CSS `order`, the films' placeholder sized like the section, and the posters held until the
visitor is one screen away (one IntersectionObserver on `#films`), so the first load requests the same 10 files as C3.
Desktop unchanged (0 differences over 903 elements at 700, 1024 and 1440 px). No visible string changed. Gate passed
against C3's numbers (home 94 = 94, LCP 2.97 to 2.94 s): C3's exception is not used further.

## [2026-11-25 22:30] gate | The founder's two one-time exceptions to the Lighthouse gate (24 Nov): B5b (#37) and C3 (#40)
**B5b** (merged 24 Nov 17:07, `c03fe27a`): the store page is served from the cache and refreshed every 300 s (the
ADR-005 window) instead of rendered per visitor (1.0 to 2.2 s before the first byte in production, 24 Nov); a stale page
can't mischarge, because create-order re-decides the tier on the server. Store performance 100 = 100, but lab LCP 0.78
to 0.91 s: a cached response carries no `Link: preload` header, so Lighthouse's model starts the stylesheet only after
the HTML. Tried and rejected: a fonts-only `Link` header (no gain) and `experimental.inlineCss` (LCP 1.08 s). **C3**
(entry above): home performance 95 to 94 and lab LCP 2.83 to 2.97 s, for a phone page of 16.6 screens instead of 28
with the offer at 14%. Both were granted once; every other pull request keeps the gate.

## [2026-11-26 10:05] decision | D073: the store's in-app browser note is switched off for every in-app browser (C2, K-177)
The founder's one-by-one sign-off of 26 November (store code). The note "Paying by UPI? Open this page in Chrome or Safari."
(with "Copy link") shipped switched on in task 7.1c (D056 item 3) for the Instagram, Facebook/Messenger and WhatsApp browsers.
B2 (#36) now sends those browsers through Razorpay's own return route, and the founder's test payments on the test store
passed: an iPhone on 25 November (Safari, the LinkedIn browser, the Instagram browser) and an Android phone on 26 November
(Chrome, the Instagram browser, the LinkedIn browser), the rest accepted on the founder's basic test. The growth team
recommended switching the note off only for the tested apps; the founder chose all in-app browsers. `inAppNote.enabled` in
`src/content/en-IN/store/in-app-note.ts` is now `false` (the words stay); `isInAppBrowser`, the page, the checkout, tracking
and the design system are untouched. Real in-app payments are watched after the merge, and if B2 is ever reverted the note
comes back in the same release. Records: [D073](decisions/D073-in-app-note-off-all-browsers.md) (supersedes D056 item 3 for this
note), a dated line in D070, deviation V25 retired and V73 added, `site/pages/store.md` (Fold 2 notes, phone order, sources,
"Changes after approval (C2)"), and the in-app rules in `test/e2e/support/deviations.ts` and their tests.

## [2026-11-26 19:40] build | K-66 (#53): `/khelu` answers one 308 to `/products/khelu`
Merged 26 Nov 10:55 (`dc38e6b6`). People type the toy's name as an address, and `/khelu` answered 404 while `/kheelu` and
`/products/kheelu` already redirected. One permanent rule beside the `/kheelu` one in `src/config/redirects.ts`, its row in
`test/guards/redirect-hops.test.ts` and in [url-map](site/url-map.md) §4d; the query string passes through, so tagged links
keep their campaign. Next answers 308 for `permanent: true` (the same effect as a 301, as for every product redirect since
the rename). No page, sitemap, canonical, robots or schema change. Checked live 26 Nov 19:33: `https://kheelona.com/khelu`
answers 308 to `/products/khelu` (query kept); `www.kheelona.com/khelu` first gets Vercel's domain-level 308 to the apex,
as every `www` address does (P10), then this one. Gate passed (product 91 = 91, home 94 = 94).

## [2026-11-26 19:40] decision | D074: each refund reaches PostHog as `purchase_refunded` (K-124, #54)
The founder's one-by-one sign-off of 26 November (store code). Merged 26 Nov 12:39, together with #55, which was stacked on
it. When the Razorpay webhook applies a `refund.processed` to a known order (full or partial), the server sends one PostHog
event joined to the sale by `transaction_id` and the same distinct id as `purchase_confirmed`; no personal data, nothing to
Meta, GA4 or OpenAI. Frozen `fulfil.ts` and `posthog-server.ts` changed only through their reviewed patches; the registry
lists the event as added (`decision: "D074"`) and the tracking-registry guard has its own section. The production Razorpay
webhook had no refund events ticked until the founder added them on 26 Nov, so refunds before that never reached the store.
Record: [D074](decisions/D074-refund-event.md).

## [2026-11-26 19:40] decision | D075: the order keeps the PostHog session id, and `purchase_confirmed` carries it (K-124 part b, #55)
The founder's explicit sign-off of 26 November (store code; option 1 of three). Merged 26 Nov 12:39 (`8d2031f1`).
`create-order` reads the session id from the visitor's existing PostHog cookie on the server and stores it in
`preorders.ph_session_id`; `purchase_confirmed` sends it as `$session_id` when the order has one, so PostHog attributes the
sale to that session's own entry referrer, landing path, click ids and UTMs. Not sent with refunds. **Migration
`0005_ph_session_id.sql` was applied by hand in the SQL editor on the test project and on production before the merge**
(the order the decision requires: the code inserts the column on every order). Record: [D075](decisions/D075-session-id-on-orders.md).

## [2026-11-26 19:40] build | K-187 (#56): analytics tags only in production builds
Merged 26 Nov 12:40 (`fd6100f5`). On 24 Nov a local build opened under the production host names sent the team's own test
visits to the live PostHog project. Since #56 the server decides from the build's environment (`SITE_ENV`,
`src/config/analytics-env.ts`) whether to write the tags at all: production builds as before; beta (the test store)
PostHog only, tagged `env=beta`; development and preview builds no Ahrefs, GA4, Meta Pixel, OpenAI pixel or PostHog, and
`/ingest/**` answers 404 there. Production output byte-identical to `main` before it; no guard changed. Noted in
[tracking inventory](site/tracking-inventory.md) "At a glance".

## [2026-11-26 19:40] decision | D076: a nightly copy of the store database into a private Google Sheet (K-189, #57)
The founder's explicit sign-off of 26 November, including that the sheet holds parents' and children's data. Merged
26 Nov 18:55 (`4ca1d1b5`). The Edge Function `db-backup` copies every column of `preorders`, `event_tiers` and
`webhook_events` into the sheet at 02:00 IST (pg_cron + pg_net, URL and secret from Vault), reads only, never deletes a
sheet row, and reports `db_backup_completed` to PostHog. The website's output is byte-identical. Record:
[D076](decisions/D076-store-db-nightly-sheet-copy.md); how it runs: `supabase/functions/db-backup/README.md`.

## [2026-11-26 19:40] deploy | D076 live on production: `db-backup` deployed, scheduled and run; test round and restore drill skipped
The founder set it up on production on 26 Nov from a fresh clone of `main` with Supabase CLI 3.4.0
(`functions deploy db-backup --remote=<project-ref> --no-verify-jwt --use-api`: no `link` step, no `config.toml`, no
Docker). A request without the secret got the function's own 401, so JWT verification is off. With the three Edge Function
secrets set, the first run by hand (dashboard Test, 19:12:55) was OK in 6 s: every row of the three tables copied, 0 cut
cells, `Status` filled, `db_backup_completed` in PostHog with no `env`. `setup-cron.sql`: block 1 OK, the two Vault secrets
added in the Vault screen (block 2: two rows), block 3 created `kheelona-db-backup` (`30 20 * * *`). Block 4 first failed
with `invalid URL " https://…"`: `db_backup_url` had been pasted with a leading space, which would have stopped every
nightly run before it reached the function. Fixed with `vault.update_secret` (the URL is not a secret) and checked with a
length query (URL 63 characters; the secret's length matched `BACKUP_CRON_SECRET`); block 4 then answered 200 ok in 4.6 s
(19:24). **The founder skipped the test-project round and the restore drill (accepted risk): no restore from the sheet has
been tried, so the restore runbook is unproven.** The README's "As deployed" section and `setup-cron.sql` block 2 now carry
the CLI v3 command and the length check. The first scheduled run is 27 Nov 02:00 IST.

## [2026-12-08 13:45] decision | D078: the store form's email check cleans what a phone adds and says what to fix (K-240; proposed)
Proposed, pending the founder's one-by-one sign-off before merge (checkout code). On 6 December one buyer on a phone was refused six
times on the email field alone and paid the next day; what was typed is unknown and was not looked up. `normaliseEmail` (new, in the
frozen `src/features/preorder/lib/validate.ts`) removes invisible characters from a paste, spaces beside the `@` and dots and trailing
dots, and lower-cases; `PreorderForm` runs it on submit and for the "Continue paying" prefill, so the address checked is the one sent,
stored and handed to Razorpay. A refused address now gets one of four lines (empty, a space, not exactly one `@`, anything else)
instead of the one line that read as "the box is empty". `looksLikeEmail` and its regex are byte-identical and the route is not
changed, so the server accepts exactly what it accepted. Frozen `validate.ts` changed only with its regenerated reviewed patch (a D078
block added to D072's); `PreorderForm.tsx`'s signature changes by the import and two email lines, nothing in `jsx`, and its review record
gains a D078 block. New assertions in three new test files. D077 is the open phone-first pull request #67 (same files: whichever merges
second is rebased). `site/pages/store.md` (Email row) and `site/checkout.md` (form field table) updated. Record:
[D078](decisions/D078-email-check-says-what-to-fix.md).

## [2026-12-08 14:30] decision | D079: the store form says why it refused an email address (K-242; proposed)
The human approved the tracking change on 2026-12-08 (growth team decision 2026-12-08-k240-email-fix-signoff): `preorder_form_rejected`
also says why the email was refused, never the value. `emailRefusal` (new, in the frozen `validate.ts`) returns one of four fixed codes
(`email_empty`, `email_space`, `email_at`, `email_format`), one per D078 line, and `validateContact` shows the line for the same code,
so the lines are unchanged. `PreorderForm` sends `email_reason` beside `tier` and `fields` only when the email is among the refused
fields; GA4 and PostHog only, never Meta; the registry, the client map, the dispatcher's type and architecture §8.2 move together.
Frozen `validate.ts` changed only with its regenerated reviewed patch (a D079 block added to D072's and D078's); `PreorderForm.tsx`'s
signature changes by the import and the `track` line, nothing in `jsx`, and its review record gains a D079 block. `/privacy` (Google
Analytics block) gains "and our code for why when it is the email address" and "Last updated" moves to 8 December 2026: **proposed
words, pending the founder's word-for-word sign-off.** `qa/deviations.md` V10, V70, `site/pages/privacy.md` and `qa/test-plan.md`
updated. D077 is the open phone-first pull request #67 (same files: whichever merges second is rebased). Record:
[D079](decisions/D079-form-rejected-email-reason.md).

## [2026-12-08 16:27] build | K-244a: the early PostHog signals carry the browser's user agent, so PostHog stops counting them as bots
The founder approved on 2026-12-08 (growth team card K-244, part a). `store_arrived` (`kh-early`), `preorder_payment_window_hidden`
and `store_cta_tapped_early` (`kh-beacon`) now carry `$raw_user_agent` = `navigator.userAgent`, the key posthog-js sends on every
event. Without it PostHog classed every one of them `Automation / no_user_agent` (`$virt_is_bot = true`), so the default test-user
filter hid them since 24 November. The inline script also base64-encodes UTF-8 (as `beaconCapture` does), so a user agent beyond
ASCII cannot lose the event; for ASCII the body is unchanged. Its size guard moves from 1,500 to 1,600 bytes (1,474 → 1,532).
Registry (`events.ts`) and [tracking inventory](site/tracking-inventory.md) §17 updated together. PostHog only: no GA4, Meta,
OpenAI, dispatcher, checkout or payment change. `/privacy`: no new words ("your device and browser" already covers it, the founder
agreed); "Last updated" stays 8 December 2026, the merge day; if merged later, it moves to that day. Events before the merge stay
flagged (classification reads stored properties).

## [2026-12-08 18:10] build | K-248: the Microsoft Shopping feed is served at /feeds/microsoft-shopping.tsv, with the live price
The founder approved on 2026-12-08 (growth team card K-248, "send a PR"). The approved Merchant Center feed "Khelu India" is now a
route, `src/app/feeds/microsoft-shopping.tsv/route.ts` (`force-static`, `revalidate = 300`, `content-type:
text/tab-separated-values; charset=utf-8`, `x-robots-tag: noindex`), so Microsoft's "Automatically download file from URL" fetches it
daily and it never expires (a hand upload lasts 30 days: 7 January 2027). The words are one content module
(`src/content/en-IN/feeds/microsoft-shopping.ts`), copied byte for byte from the approved file; `price` is the live
`offer.headlinePaise` (LAUNCH, then FULL after the first 500 units) with two decimals and ` INR`, `availability_date` is
`DELIVERY_SCHEMA_DATE` + `T00:00+0530`, `availability` stays `preorder`. In token mode the body equals the approved file byte for
byte (`test/fixtures/feeds/microsoft-shopping-approved.tsv`, `test/microsoft-shopping-feed-k248.test.ts`); the builder throws on a
tab, line break or double quote. Not linked, not in the sitemap, `robots.txt`, `llms.txt` and `pricing.md` unchanged, no redirect
(redirect-hops guard lists the path). No page, bundle, tracking, checkout or store change. [url-map](site/url-map.md) §2 and §3
updated. Record: [D080](decisions/D080-microsoft-shopping-feed-url.md).

## [2026-12-02 10:54] build | D077 phone-first checkout: store asks only the WhatsApp number, Razorpay asks the email, details after paying (branch, not pushed)
The founder asked (2 Dec) for the local demo's flow on store.kheelona.com with real payments, replacing the current form
directly, Razorpay's window asking the email, and autofill on every field on iPhone and Android. Built on branch
`growth/2026-W49/store-phone-first` ([D077](decisions/D077-phone-first-checkout.md)): create-order takes the number alone
(name/email/age stored as empty strings: no migration); `fetchPaymentEmail` + the webhook's payment entity give the order
its email inside `markPaid` (only where it is empty); a confirmation skipped for want of an email goes once, late
(`sendLateAck`); /thanks asks the name and the child's age (and a missing email) with the address; the team alert names the
order by phone while the name is not given; `address-level1` added to the state select. New tests:
`test/store-phone-first.lib.test.ts` (16), `test/store-phone-first.routes.test.ts` (12), autofill checks in both form tests;
about 20 existing test files updated to the one-field form. Whole suite: all green except the checkout guards
(checkout-freeze, checkout-signature, checkout-jsx-contract, tracking-freeze), which need their reviewed patches and
fixtures regenerated for D077 (blocked pending the founder's explicit OK), and the known Node-22-only failures on this Mac
(placeholders, journal-sync, topics, env). Not committed, not pushed; nothing is live.

## [2026-12-02 11:08] gate | D077 checkout guards updated with the founder's OK; full verification on this Mac (branch, not pushed)
The founder approved in chat: "OK, update the checkout guards for D077". checkout-signature: the three presentation
signatures regenerated (KH_UPDATE_SIGNATURES=1) and the diff reviewed: only the D077 fields, validation and the state's
autocomplete. checkout-jsx-contract: PreorderForm.json and AddressForm.json re-seeded (KH_SEED_CONTRACT=1 after deleting
them); proven mechanically that the old PreorderForm record minus the four removed fields equals the new one, and
AddressForm gained only its three fields and address-level1. checkout-freeze: ten reviewed patches regenerated against
archive/pre-reset-2026-10-10 (eight logic files, each with a D077 paragraph; five of them new), and a narrow REWORKED list
(PreorderForm.test.tsx, AddressForm.test.tsx: a non-literal patch only when its header cites D077, printed every run) with
its own self-test; every other frozen test stays literal-only. Each guard proven red by a planted violation (an unreviewed
PAYABLE_STATUSES change, a reworked patch without D077, an extra store field), then restored byte for byte. jscpd: one
new clone from two added imports in the address route, removed by reordering those imports (no logic change).
Verification: tsc (both configs) clean; eslint 0 errors (warnings all pre-existing); jscpd at its 3 baseline clones;
design-system checksums intact (643 files); vitest 7817 passed, 27 failed, all of them Node-24-only tests on this Mac
(placeholders, journal-sync, topics, env: ERR_UNKNOWN_FILE_EXTENSION on Node 22.16); full production build with its 5
prebuild and 2 postbuild steps passed (NODE_OPTIONS=--experimental-strip-types for Node 22); local end-to-end on next dev
with a scratch Supabase stand-in, Chrome emulation iPhone 13, Pixel 7, 1440x900: 95 checks passed (store form, order row,
gateway refusal wording, /thanks with and without the payment's email, saving, autofill tokens, no page errors, no
sideways scroll). Still to do before the PR: one Razorpay Test Mode payment locally (needs the founder's rzp_test_ keys
in .env.local). No database change, no Razorpay change, nothing deleted; not committed, not pushed, nothing live.

## [2026-12-12 18:00] build | K-272 store redesign: the PR #81 demo's look and the 11 December flow on the store (D081; branch, not pushed)
The founder decided on 11 December to build the demo store's look and order of steps into store.kheelona.com
([D081](decisions/D081-store-redesign-details-after-paying.md)). One branch: Aman's #67 commit (author kept; six conflicts
resolved) plus K-272's commits. Stage A: the live tick box back before paying (`validatePhoneStart` checks the phone and the tick;
`create-order` requires `accepted === true`), the email, name, child's age and address asked on /thanks with the live validators
(K-240 email clean-up and four lines, K-184 PIN and state, K-165/K-182 house number), the email read-only once the order has one,
`email_reason` sent only where an email field exists (the details step, Q6), the founder's age line "Khelu is for children aged 3+.".
Stage B: the look (product card, step bar, films rail and full-screen viewer, the kheelona.com footer without the brain line, the
/thanks banner and done state, "Save and finish"), one stylesheet scoped under `.ks-rd`. Stage C: `/privacy` (the store sentence and
the Meta and OpenAI accuracy edits; the tick paragraph unchanged; "Last updated" 12 December 2026, proposed), this record, the
deviations row V74, new tests (no child data to any tracker or ad platform, the footer, the films, the confirmation email exactly once).
Guards regenerated and reviewed: validate.ts, create-order, address, the two frozen form tests (patches cite D077 and D081), the
signatures, the contract fixtures (proofs in the dev log), banned-phrases (two exact strings), `EXEMPT_FILES` (one exact path).
**The new strings, the /privacy sentences, the date and the checkout code are PENDING the founder's one-by-one sign-off.**


## [2026-12-12 23:45] build | Store: the demo's header, perk and films line, the site's photo, no pay bar or bubble, a struck later price (D084; committed, not pushed)
The founder compared the live store (#82) with the PR #81 demo point by point ([D084](decisions/D084-store-demo-header-struck-later-price.md)).
Demo: the header ("Secure checkout", "Help on WhatsApp"), no fixed pay bar and no bubble, "Free delivery anywhere in India", the films'
lead and the site's posters, 14 px between the pay button and its fine print. Live: the age line, the questions, the footer without a
tagline, the company details hidden, no top strip. New: the site's photo of Khelu (`kheelu-1200.webp`), and in token mode "~~₹7,999~~
₹4,999" (red line; "Later price" for screen readers), without "in total" or the cap line. The struck price goes against PRICE-01's advice;
the founder accepted the risk, and `no-struck-price` allows exactly the two new hits. Checkout signature of the store page regenerated
(removals only). Checked locally at 393 px (next dev with the Supabase stub and fake keys; no payment).

## [2026-12-13 00:10] build | Store, second round: "Payments by Razorpay." alone, a small bubble thinking "Have questions?" (D084; committed, not pushed)
The founder's second round of 12 December ([D084](decisions/D084-store-demo-header-struck-later-price.md)): the store page and /thanks
close on "Payments by Razorpay." alone (the event pages keep the full line with the chargeback link); the WhatsApp bubble is back on the
store page, small (44 px), with a thought cloud "Have questions?" (`WhatsAppFloat` `think`, aria-hidden; `whatsapp-float` tracking kept).
The store page's signature regenerated (the bubble and a content read). PR #84's branch merged in locally so the delivery line reads
"Lot 1 deliveries will start soon".
## [2026-12-12 23:30] decision | D082: no delivery date anywhere, "Lot 1 deliveries will start soon" (branch growth/2026-W50/delivery-lot1-soon)
The founder asked on 12 December to take the delivery date off every page: no "15 December" any more, only "Lot 1
deliveries will start soon" ([D082](decisions/D082-delivery-lot-1-soon.md), superseding D068's date). `DELIVERY_TEXT` is the
new line and `DELIVERY_SCHEMA_DATE` is gone, so the store, /thanks, the receipt email, the offer card, the buy bars, the
FAQs and the legal content follow it; the Product schema drops `availabilityStarts`; the Microsoft feed's
`availability_date` is empty (fixture -21 bytes). The redesign's sources, `seo.json`, the story generator, `llms.txt` and
`pricing.md` carry the same words, and `tools/build-pages.py` rebuilt the 40 pages (no other change). /refund's next
sentence says "If they are delayed,". The copy pages in `wiki/site/pages/`, `product/facts.md` and `product/claims.md`
follow. New banned-phrases entry `delivery-15-december` (scoped to delivery wording). Legal "Last updated" dates kept.
Phone check (mobile first), Chrome at 375 and 393 px: 8 static pages (home, product, shipping, refund, terms, contact,
safety, a story) and 13 store stories (order summary, offer card, trust line, /thanks order rows and done card, store
details): no sideways scroll, no overflow; every chip, row and card line on one line; the store's perk list is hidden
on phones by design. Pull request open; the founder merges.

## [2026-12-13 00:15] build | Store price order: "₹4,999 ~~₹7,999~~", the price first (D084; committed, not pushed)
The founder asked for ₹4,999 before the struck ₹7,999. `StoreProduct` prints the price, then the struck later price ("Later price" for
screen readers); the test pins the order. The dev overlay's hydration warning on the local preview comes from a browser extension
(`bis_skin_checked`, `bis_register` attributes added in the browser; the server's HTML has none): no effect on visitors.

## [2026-12-13 00:40] build | /thanks: more room under "What happens next" (D084; committed, not pushed)
The founder asked for space between the "What happens next" heading and its steps: 20 px on phones (was 10), 24 px from 900 px (was 8),
in store-redesign.css. Checked at 393 px and 1440 px on the local /thanks preview.
## [2026-12-12 23:30] build | /terms and /privacy: Khelu is an AI toy, used under a parent's supervision (D083)
The founder asked, on 12 December, for the privacy policy and the terms to say that Khelu is an AI toy and is to be used under
a parent's supervision ([D083](decisions/D083-ai-toy-parent-supervision.md)). `/terms`: short version item 6 gains "It's an AI
toy: use it under a parent's supervision."; section 9 gains the paragraph "Khelu is an AI toy. Children should use it under a
parent's or guardian's supervision." `/privacy` section 1: the children paragraph gains "Khelu is an AI toy: children should use
it under a parent's or guardian's supervision." Sources edited in `redesign/pages/`, pages rebuilt with `tools/build-pages.py`;
the app's mirrors in `src/content/en-IN/legal/` match. Both pages were already dated 12 December 2026, so no date moves.
## [2026-12-12 23:55] build | kheelona.com footer: "We make AI toys that support brain development." (D085; committed, not pushed)
The founder asked for the footer line on the whole website to read "We make AI toys that support brain development.", with "brain
development." highlighted ([D085](decisions/D085-footer-support-brain-development.md)). Changed in the shared footer
(`redesign/pages/_shell/footer.html`, rebuilt into 40 pages and the 404) and in the home page's `redesign/index.html`. The store's
footer keeps no tagline. banned-phrases, rejected-wording-built, site-pages and the store footer tests pass; check-seo passes.
Checked at 393 px and 1440 px.
## [2026-12-02 09:54] build | Demo store (local only): phone first, then a dummy payment, then delivery details
The founder asked for a local demo of store.kheelona.com in the site's own look, with a new order of steps: phone number only,
then payment, then the rest of the details after paying; a dummy payment, no Razorpay. Built as a static page on the site's
`site.min.css` in `redesign/store-demo/` (index.html, store.css, store.js) on branch `growth/2026-W49/store-demo`
(worktree `.wt-store-demo`): **not committed, not pushed, and the real store and checkout are untouched**. No analytics
and no network calls; the order lives in the browser's storage so a reload after paying comes back to the details step.
Prices, delivery date, perks and FAQ copy are taken from the live home page. Served with `python3 -m http.server 5180` from
`redesign/`, at http://store.kheelona.localhost:5180/store-demo/. Checked in Chrome (iPhone 13 and 1440x900): phone
validation, a failed and a successful payment, reload after paying, details validation, done screen; no script errors.

## [2026-12-11 15:41] build | Demo store: the Meet Khelu films and the site's footer; committed for review, kept off the live site
The founder asked to add the films from the Meet Khelu page to the demo store, below the checkout and before the questions, and
to use the main site's footer. `redesign/store-demo/index.html` now carries the product page's films section (the same seven
films, words and markup, from `products/khelu`), its films viewer and the site footer (`pages/_shell/footer.html`'s output).
One difference: in the footer and the viewer, Pre-order Khelu scrolls to this page's checkout instead of opening the store.
`store-films.js` runs the rail, the viewer and the footer wave without `main.min.js` (no smooth scroll, cursor or page code on a
checkout). The founder approved it on a phone-width check in Chrome. **Kept off the live site:** the redesign build publishes
every `<dir>/index.html`, so `store-demo` is added to `optimize.mjs` `EXCLUDE_TOP` and `check-seo.py` `SKIP`; the build makes
the same 41 pages without it and check-seo passes. Still a demo: dummy payment, no Razorpay, no analytics; the real store and
checkout are untouched. Branch `growth/2026-W50/store-demo-films` from `main` `f6c189b0`.

## [2026-12-13 01:00] build | One merge for everything: #83, #86 and #81 merged into #85's branch (D082-D085)
The founder asked for every committed change on production. Each open PR appends to wiki/log.md, so merging them one by one re-conflicts
after each merge. #85's branch now carries main (#84), #83 (D083, the AI-toy notice), #86 (D085, the footer line) and #81 (the demo
store, never served); the conflicts were wiki-only, kept on both sides. The demo store's own files take "Lot 1 deliveries will start soon"
and the new footer line too, so no "15 December" or "develop brains" is left in a served or reference page. Merging #85 lands all of them.

## [2026-12-13 02:40] build | /products/khelu: gallery + buy box at the top; every buy button chilli with bold white text (D086)
Branch `growth/2026-W50/meet-khelu-page-redesign` (from main 2cfdbb37), local only. After a competitor audit, the founder asked for the
benchmark pages' sales set-up at the top of Meet Khelu, phone first, and the buy button in the brand orange everywhere. Checked at 393px
and 1440px in Chrome; site-pages test and check-seo pass; Lighthouse mobile 95-97 (live build 97), accessibility 97 (white-on-chilli
contrast, the DS exception). Not pushed.

## [2026-12-13 03:05] build | Meet Khelu title: "Khelu - AI rabbit", then "A toy that supports brain development." (D087)
The founder's wording for the buy box's H1 and the line under it. check-seo, site-pages and the banned-phrase tests pass; checked at
393px and 1440px on the local site. Not pushed.

## [2026-12-13 03:40] build | Meet Khelu: "Age 3+", icon features, "37% off" + "First 500 units", reviews section with placeholders (D088)
The founder's notes on the buy box. Review boxes carry [PLACEHOLDER] markers, so the production build stops until real reviews replace them.
site-pages, banned-phrase and rejected-wording tests pass; check-seo passes; checked at 393px and 1440px. Not pushed.

## [2026-12-13 05:10] build | Ages 3+ everywhere; "Khelu: AI rabbit for kids"; Recognised by after the reviews; WhatsApp thought cloud (D089)
The founder's instructions. One rule set over redesign sources, src/content, schema, llms/pricing and the tests (mockups read through
`withMockupFacts`; open-ended-ages narrowed to allow 3 only; four FAQ/lead word counts two lower). Full Vitest: only the 31 Node-24
baseline failures remain (same as before the change); check-seo passes. 13 dashboard posts still say "3 to 7" (edit in admin Blog).
Legal pages now say 3+: to re-review. Not pushed.

## [2026-12-13 05:40] build | Meet Khelu: reviews from the home page's real parent quotes; title "Khelu: AI toy for kids" (D090)
No placeholders left on the page; no star ratings (none were given). Page tests and check-seo pass. Not pushed.

## [2026-12-13 05:55] build | Meet Khelu reviews: the English quotes first (Pune, Hyderabad), then Mysuru (D090)
The founder's ordering. Not pushed.

## [2026-12-13 06:40] build | Meet Khelu gallery: four sales cards (buttons, asks back, offline, parent app); size card drafted, not shown (D091)
Cards rendered from redesign/tools/gallery-cards; deploy build, site-pages test and check-seo pass. Not pushed.

## [2026-12-13 07:10] build | Gallery cards on white with a floor shadow; size card filled (35 × 24 × 24 cm) as slide 2; Size row in the specs (D091)
The founder gave the size. Deploy build, site-pages test and check-seo pass. Not pushed.

## [2026-12-13 07:30] cleanup | Gallery sales cards reverted and deleted (D091 reverted)
The founder asked to revert and delete every created image: the five cards, their variants and the template are gone; the gallery is the
8 slides of D086 again. The specs keep "Size: 35 × 24 × 24 cm". Deploy build, site-pages test and check-seo pass. Not pushed.

## [2026-12-13 07:45] build | Meet Khelu reviews: five stars on each (D090 update)
The founder's instruction. check-seo and site-pages pass. Not pushed.

## [2026-12-13 08:00] build | Meet Khelu: Recognised by logos level on desktop (no staggered rise)
The founder saw the four tiles "in slope". Cause: pages.js' [data-stagger] GSAP y tween fought .backed__card's CSS transform
transition, so each tile lagged (one stayed 36px low). The row has no stagger now; all four tiles measure the same top, transform none,
at 1440px and 393px. Not pushed.

## [2026-12-13 17:20] decision | D092: Meet Khelu drops "What asking back sounds like"
The founder asked to remove the section. Section 8 (#ask: three example chats, its Pre-order button) is gone from the product page;
script, styles and the product-ask tracking value stay (inert). site-pages 30/30; checked at 393px and 1440px. Not pushed.

## [2026-12-13 17:55] decision | D093: Meet Khelu title "AI toy for kids"; comparison moved up and redesigned
Title "Khelu: AI toy for kids, screen-free, ages 3+ | Kheelona". #compare now sits after "Recognised by", open, one table at every
width (tick/dash/cross with a key; words shown on laptops). 393px: table 361px wide, no sideways scroll; 1440px: marks level per row.
check-seo and site-pages pass. Not pushed.

## [2026-12-13 18:15] decision | D093 update: comparison rows "Teaches kids", "Develops vocabulary", "Parents in control"
The founder's wording for rows 2-4; other columns marked honestly. "Develops vocabulary" flagged against D016 for the claims review.
site-pages + banned-phrases 540 pass; marks level per row at 393px and 1440px. Not pushed.

## [2026-12-13 18:35] decision | D093: "Supports vocabulary growth"; "Asks your child a question back" back as row 4
Five rows now. Skip/WhatsApp hide while any page Pre-order button is in view (product.js observer). 540 tests pass; 393px no
sideways scroll. Not pushed.

## [2026-12-13 19:05] decision | D094: safety line, whole safety picture, FAQ top five, apps "the algorithm decides"
The founder's words for the safety line; encryption not yet confirmed anywhere (open for the CTO and legal). FAQ 5 + "More
questions (6)". check-seo, site-pages and banned-phrases pass; checked at 393px and 1440px. Not pushed.

## [2026-12-13 19:20] decision | D094 update: safety line says "encrypted"
The founder: encryption will be done before selling. Launch gate recorded in D094. Not pushed.

## [2026-12-13 20:30] qa | Meet Khelu full-page QA (local, branch growth/2026-W50/meet-khelu-page-redesign)
13 sizes (320-1920px): no sideways scroll, no broken images, no script errors, no failed requests, no blank screens (every
scroll frame checked; the only near-empty frames were fade-ins caught mid-way or section spacing). 22 interaction checks pass:
gallery swipe/thumbs, films viewer, FAQ + More questions, folds, phone menu, hash links, 17 internal links, reduced motion,
JavaScript off, animation bundle blocked (falls back to the static layout, nothing hidden). Tracking unchanged vs main: same
scripts, WhatsApp and store links, no forms; only product-ask is gone with its section (D092); checkout/data code: wording only.
Fixed: the films viewer's Pre-order was glass, now chilli (site.css order); comparison marks filled in over ~3s, now <1s; the
"Have questions?" bubble sat on reviews, tables and the 320px title: now shown at the top and beside the FAQ only.
Lighthouse phone with compression (as on Vercel): performance 97, accessibility 97 (only the D041 chilli CTA), best practices 100;
LCP 2.6s, CLS 0. Unit tests: 8,379 pass, the same 31 baseline failures. Not pushed.

## [2026-12-13 20:50] decision | D095: "Example account" labels removed everywhere
Meet Khelu (3), Home (2), Safety (tag + caption), Setup (2 tags + caption). check-seo, site-pages, banned-phrases pass.

## [2026-12-13 21:05] build | Meet Khelu review stars larger (18px -> 24px)
The founder: "a little big". Phone and laptop checked. Not pushed (the founder: wait).

## [2026-12-13 21:55] gate | Meet Khelu redesign pushed: PR #87 (D086-D095)
The founder: "Push it. and merge it." Branch growth/2026-W50/meet-khelu-page-redesign pushed (explicit destination); PR #87
against main; Vercel preview passed. main requires an approving review (REVIEW_REQUIRED), so the founder approves and merges
on GitHub; a merge to main is live on Vercel. Launch gate: encryption on (D094).

## [2026-12-13 22:10] deploy | Meet Khelu redesign LIVE (PR #87, merge 6ca2a971)
The founder approved and merged PR #87; Vercel production deploy succeeded. Live check at 8 sizes (320-1920px): new title
and H1, price as a deal, 3 reviews, 5-row comparison, FAQ top five + More, "encrypted" safety line; no sideways scroll, hidden
content, broken images, script errors or failed requests; every buy button chilli. Tracking loads (Google Tag Manager, Meta
pixel, PostHog via kheelona.com); requests were aborted in the check so no test visits were counted. Home, Safety, Setup:
no "Example account", no "3 to 7". Store host 200.

## [2026-12-14 07:25] build | Meet Khelu phones: Skip from the comparison, "Have questions?" from the films (D096)
Founder's instruction. On phones the Skip button stays hidden until the comparison table, and the WhatsApp "Have questions?"
bubble until the films (then beside the films and the FAQ only). Tablets and desktops unchanged. Checked at 6 sizes; full
Vitest same baseline (8,379 pass, 31 known failures); design system intact. Local branch
`growth/2026-W50/meet-khelu-phone-skip-wa`, not pushed.

## [2026-12-21 20:30] decision | D097: new Home hero (pre-order discount · 37% off), phone first
Founder's instruction. The pinned Khelu hero is replaced by a plain section laid out like bondu.com's hero: kicker, H1,
lead on the photo's empty wall, Khelu centred below (phones: tall crop of code/Khelu_Hero_Home.png; 700px+: the whole
photo, copy left), 37% sticker, "Pre-order now" (cta=hero), "Arrives before 21 Feb · Order by <today+2>". Full mode drops
the kicker and sticker. Checked at 360, 375, 402, 540, 768, 1280, 1440 and 1920px; no script errors. Lighthouse phone
(local static build, 5 runs): performance median 90 vs main 85 on the same machine, CLS 0, SEO 100, best practices 100,
accessibility 96 (only the D041 chilli CTA). check-seo passes; full Vitest 8,380 pass, the same 31 baseline failures as
main. Branch `growth/2026-W52/home-hero-preorder`, not pushed.

## [2026-12-21 21:40] build | D097 review: offer bar above the nav, round sticker with slow zoom, smaller phone type
The founder's first review. "Pre-order discount · 37% off" moved into an offer bar above the nav (Home; slides away with
the header's transform once the page scrolls); the hero sticker is the Meet Khelu sticker's round style with the same
wording and fonts as before, breathing slowly, by Khelu (phones: left paw; 700px+: right ear); phone H1 28px, lead 15px
with tighter word and line spacing. Full mode drops the bar and the sticker (test updated). Checked at 360, 375, 402, 768,
1280, 1440, 1920px; Lighthouse phone 88-90, CLS 0; site-pages 31/31; full Vitest same 31 baseline failures as main;
check-seo passes. Not pushed.

## [2026-12-21 22:10] build | D097: hero sticker from the founder's reference (coral pebble, "37% off")
Hand-drawn coral pebble with a thick white edge and a thin inner white ring, "37% off" in heavy white type, tilted, slow
zoom; inline SVG, still `<div class="sticker">` so full mode removes it. Phones by the left paw, 700px+ by the right ear.
Delivery chip one line at 360px. Lighthouse phone 90-92, CLS 0; site-pages 31/31; check-seo passes. Not pushed.

## [2026-12-21 22:35] build | D097: yellow sticker, shorter H1 and lead on phones
Sticker Sunshine (#ffcf4d) with ink "37% off" (white edge and inner ring kept). Phones (<700px): H1 "AI toy that supports
brain development.", lead "Khelu answers questions in your child's own language and helps in overall growth."; 700px+
unchanged; one H1. check-seo passes; site-pages 31/31. Not pushed.

## [2026-12-21 22:50] build | D097: hero lead darker
The founder: the lead was hard to read on the photo. Colour #36363b (was --ink-2 #5c5c62) everywhere; weight 500 on
phones, where it sits on the window light. Not pushed.

## [2026-12-21 23:15] decision | D098: Home "A day with Khelu" card rail after the hero
Founder's instruction (layout reference: bondu.com's "real day" rail). H2 "Khelu helps your child learn throughout the
day." + "A Day with Khelu"; six pastel cards (night card for bedtime) with time, title, one sentence, child/Khelu bubbles
and a 1:1 photo slot each (placeholders until the founder's photos). Phones: swipe + dots; 700px+: arrows. Checked at 402
and 1000px (dots follow the swipe, arrows step one card and disable at the ends). check-seo passes; site-pages 31/31;
Lighthouse phone 83-90, CLS 0. Not pushed; placeholders must be replaced before launch.

## [2026-12-21 23:55] build | D098: the founder's six photos in "A day with Khelu"
Photos Frame 1-6 (bubbles drawn in) replace the placeholders and the HTML bubbles. Descriptive file names in
assets/img/day/ (3 widths + 2 gap sizes each), alt text with the bubble words, lazy loading. Card copy cut to a two-word
title + one short line; smaller type (16/13px on phones). Checked at 402 and 1280px. check-seo passes; site-pages 31/31.
Not pushed.

## [2026-12-21 22:05] build | D098: Frame 1 photo replaced
The founder replaced Frame 1 ("Hi, Khelu!" bubble text larger); khelu-says-hello re-encoded (3 widths + 2 gap sizes).
Same words, so the alt text is unchanged. check-seo passes. Not pushed.

## [2026-12-21 22:25] decision | D099: Home "Featured in" strip after A day with Khelu
Founder's instruction: a small, wide strip with CNA (YouTube video from 0:53), YourStory and South First, each a link to
the piece (new tab). Names set in our type until the logos are added (none in the repo). Day rail bottom padding cut so
the strip sits close. Checked at 402 and 1280px; check-seo passes; site-pages 31/31. Not pushed.

## [2026-12-21 22:40] build | D099: real press logos in "Featured in"
The founder asked to find the logos online. CNA (SVG), YourStory (PNG → lossless WebP) and South First (WebP) fetched
from each publication's own site into assets/img/press/; greyscale until hover. Checked at 402 and 1280px; check-seo
passes; site-pages 31/31. Not pushed.

## [2026-12-21 22:55] build | D099: "Featured in" heading in Glory
The founder: use our Glory font, in the site's style. The label is now Glory 650 in ink, sentence case (was small grey
uppercase Instrument Sans), 18px on phones and 22px from 700px. Checked at 402 and 1280px. Not pushed.

## [2026-12-21 23:05] build | D099: colour logos on phones, desktop label centred
The founder: phones show the press logos in colour; on desktop "Featured in" is vertically centred on the logos and
set further left. Measured at 1280px: label, logos and strip share one centre line. Not pushed.

## [2026-12-21 23:30] decision | D100: no sound; films rail + reviews after Featured in; "learn throughout the day" marked
Founder: remove the sound ("Hello my friend"); new section "Watch how kids use Khelu" (sideways films, like Meet Khelu,
shorter players) and Meet Khelu's "What parents say" below it; highlight "learn throughout the day". Old Home reel
removed (no film twice; the expert video is no longer on Home). Shared rail/review CSS moved to site.css; Meet Khelu
measured unchanged. Checked at 402 and 1280px; check-seo passes; site-pages 31/31. Not pushed.

## [2026-12-21 23:50] decision | D101: hero lead 3 lines, no Watch in the bar, smaller reviews, "What's included"
Founder: hero lead in 3 lines (3 lines 1000-1920px; short lead 700-999px); "Watch" removed from Home's sticky bar
(hero-film no longer sent; tracking inventory updated); smaller review boxes and text; new "What's included with
Khelu?" section, four tiles with image placeholders and the site's own captions until the founder's. Checked at 402 and
1280px; check-seo passes; site-pages 31/31. Not pushed.

## [2026-12-22 00:05] build | D101: the founder's Frame 7-10 in "What's included", bigger tiles
Images replace the placeholders (descriptive names, alt text, srcset); captions match the images (no quick-start card
image). Phones: a swipe row of large tiles (297px at 402); desktop: four across, 305px at 1280. check-seo passes. Not pushed.

## [2026-12-22 00:20] decision | D102: no Skip button anywhere; "Backed by the best" strip; What's included aligned
Founder: Skip section removed from every page (shell + Home; each built page one line fewer); What's included tiles back
inside the text column from 700px, captions rewritten from the photos in two lines; new "Backed by the best" strip (twice
Featured in's size) replaces the old Backed by cards. Checked at 402/1000/1280/1440 and Meet Khelu; check-seo passes;
site-pages 31/31. Not pushed.

## [2026-12-22 00:35] build | D102: "Backed by the best" at 1.5x Featured in, normal logo size
Founder: not double size; the section 1.5x Featured in's height, and good on phones. 133 vs 88px from 1000px, 178 vs
113px on a 402px phone; logos at Featured in's size. Not pushed.

## [2026-12-22 00:55] decision | D103: Home safety card; Backed by logos aligned on phones
Founder: Meet Khelu's safety section on Home after "Backed by the best", image = the Privacy centre phone mockup, placed
like the app tiles (top in view, bottom cut by the card). D094 encryption gate applies. Backed by on phones: logos in two
left-aligned columns, more room under "Kheelona is supported by". Meet Khelu's card measured unchanged. check-seo
passes; site-pages 31/31. Not pushed.

## [2026-12-22 01:10] build | D103: the safety card's phone rises slightly on scroll
Founder: a slight scroll movement on the app. The phone rises up to 2.25rem as the card crosses the window (initRise,
off with reduced motion); mockup crop 65% so its lower edge stays under the card's edge. check-seo passes; site-pages
31/31. Not pushed.

## [2026-12-22 01:30] decision | D104: languages after safety (banner on phones), Bring home card; safety and Backed tweaks
Founder: more room between the safety button and the rising phone on phones; Backed by logos centred per column, the
Karnataka seal + name as one logo; "It speaks your home language" after the safety card with 8+ Indian languages (9:
the app list minus Alpha) and a moving banner on phones; Meet Khelu's "Bring home a toy that asks back" after it, no
picture on phones. Open: other pages still say "7 more Indian languages". check-seo passes; site-pages 31/31. Not pushed.

## [2026-12-22 00:45] decision | D105: Home's old chapters removed (closing card → offer); script error fixed
Founder: remove everything between the Pre-order card and "Bring Khelu home". Ten sections out, with their scripts and
the unused sound module. Found: since D100 the old reel's script threw on Home and stopped the rest of main.js; fixed,
no console errors on phone or desktop. home-why, home-asks, home-asks-learn, safety no longer sent (inventory noted).
check-seo passes; site-pages 31/31. Not pushed.

## [2026-12-22 01:05] decision | D106: "8+ Indian languages" everywhere; Home: languages unpinned, offer removed, new closing line
Founder: languages to 8+ everywhere (pages, structured data, llms.txt, facts.json, Shopping feed + its fixture); the
languages section is a plain section with greetings rotating by themselves on every screen (was pinned 380vh on
laptops); "Bring Khelu home." removed (home-offer, share-whatsapp on / no longer sent); closing card "Gift your kids a
learning toy that they love." with the Why questions photo. No console errors at 402/1280; check-seo, site-pages, feed
and wording guards pass. Not pushed.

## [2026-12-22 01:40] decision | D107: footer line; 21 Feb + Order by everywhere; guides off on phones; Meet Khelu day rail + gallery
Founder: footer "We make AI learning toys that support brain development in kids." in two lines; Guides for parents hidden
on phones; more room above the Home closing card; the hero's "Arrives before 21 Feb · Order by" on every trust line, the
legal pages with 21 February 2027 (no ship-start date given; store and emails unchanged); Meet Khelu gets the day rail
before the films and What's included photos 1-2 as gallery photos 1-2. site-pages tests updated; full suite 31 failures =
main's. Not pushed.

## [2026-12-22 01:55] decision | D108: Meet Khelu gets Home's improved sections
Films, reviews, Backed by the best, safety card and closing card on Meet Khelu now match Home (own ids and tracking kept;
the films' two quote cards removed with Home's layout). No console errors at 402/1280; check-seo passes; site-pages
31/31. Not pushed. Next: QA of every page, waiting on the founder's go-ahead.

## [2026-12-22 02:10] build | D109: Meet Khelu perk line fixed; gallery slides 3, 4, 6 removed
The delivery perk is one sentence again (was split by the list's flex layout); gallery down to seven (cut-out Khelu,
Learning by asking film and the Advik photo out). Founder approved the rest; QA pass next. Not pushed.

## [2026-12-22 02:45] qa | Site QA pass (5 agents): fixes from it
Tests: no new failures (31 = main's set); lint 0 errors; typecheck only the 2 known; check-seo pass; ds-checksums intact;
Lighthouse (gzip-served build) equal or better than live on /, /products/khelu, /safety, /terms, a story; CLS 0; only
failing a11y audit = white on Chilli (D041 exception). Crawl of 41 pages x 2 viewports: no console/page errors, broken
images, overflow, duplicate ids or unset Order-by dates. Fixed: the phone rule hiding #guides also hid the guide list on
/ai-toys-for-kids-in-india (now Home and Meet Khelu only); Shipping no longer says "We can't promise an arrival date"
after the 21 February 2027 line; Refunds says "delivered before" like Terms and Shipping; the three legal pages'
"Last updated" is 22 December 2026. Report: Meet Khelu audit artifact, tab "Site QA · 22 Dec". Not pushed.

## [2026-12-22 15:20] decision | D110: headline, socials, app buttons, bar flash, logos, Kheelona+ question
The founder's review of PR #89. Home H1 "Khelu is an AI learning toy that supports brain development." (mark from
"AI" to "development", smaller on desktop); LinkedIn, Instagram and Facebook buttons in both footers (YouTube waits for
an official link, D039); Google Play and App Store buttons under the safety card on Home and Meet Khelu; the sticky bar
starts hidden so it no longer flashes on load; Backed by logos in colour at every width; "What happens if I don't renew
Kheelona+?" on Home and Meet Khelu (rhyme player), replacing D041 F7. check-seo passes; site-pages tests pass; the
k272 footer test fails as on main.

## [2026-12-22 15:50] fix | D110 follow-up: hovers that never flicker
The founder: the social icons flickered with the pointer on their corner. Cause: the hover lifted the button 2px, so at
its edge the pointer left it, the hover ended, it dropped back and the hover began again. Now no hover moves its own hit
area: social buttons fade to ink and only the icon inside lifts; the app buttons get a shadow and no lift; the footer
links slide their text inside the link (padding) instead of moving the link. Checked with the pointer held on the top,
bottom, left and corner of each: 0 hover flips. The iOS link the founder sent is the one already on the App Store button.

## [2026-12-22 16:10] fix | D110 follow-up: two highlight colours in the Home H1
The founder: "AI learning toy" in one colour, "brain development." in another, nothing else highlighted. Now peach on
"AI learning toy" and sky on "brain development."; each mark stays on one line. Desktop size clamp(2.125rem, 3.4vw,
3.125rem): three lines at 1024-1920px, two at 390px, three at 320px; no sideways scroll.

## [2026-12-22 16:40] fix | D110 follow-up: YouTube channel
The founder gave the official channel: https://www.youtube.com/@kheelona.robotics (D039's "no YouTube channel yet" is
now past; the old @kheelona handle is still someone else's). Added as the third footer button (LinkedIn, Instagram,
YouTube, Facebook) on every page, and to the official profiles: seo.json sameAs (so every page's Organization JSON-LD),
llms.txt and the source pages' inline JSON-LD. check-seo passes; site-pages 31/31.

## [2026-12-24 14:45] decision | D111: store delivery date, 3+ in the posts, Home title and description, box contents, page dates
The founder, with "do only minimal changes": the store, /thanks and the receipt email say "Lot 1 arrives before 21 February
2027" (D082's no-date line retired there); "3 to 7" becomes "3+" in every post through eight exact-text rules in
facts.json; Home title "Khelu by Kheelona: an AI learning toy for kids aged 3+", description "Khelu by Kheelona is an AI
learning toy that supports brain development." and a new first sentence in the Home answer "What is Khelu?"; the box is
Khelu, a USB-C cable and a guide; the two dashboard-only posts get smaller covers; sitemap and page dates follow the
words. check-seo prints one finding (Home description 72 characters, accepted). Not pushed.

## [2026-12-24 14:59] build | K-279: the under-fives section in "What to look for in a safe AI toy"
The founder approved it in chat on 24 December 2026 ("do this"; D111 update). One story-overrides `insert` (an H2, "Is an AI
toy right for a child under five?", and one paragraph citing the post's source 2) before "What do child-safety groups say
about AI toys?", in the same entry as K-278's date; the post's two built files change and nothing else (no card, hub,
sitemap or llms.txt change). check-seo prints the one accepted finding. Not pushed.

## [2026-12-24 16:02] fix | D111 fifth round: Home description and "What is Khelu?" answer, box wording, two captions
The founder approved new words: the Home meta description (and og/twitter, WebPage) is "Khelu is a screen-free rabbit that
answers questions in your child's own language, then asks questions in return, so they learn to think, explain and speak up.
Less screen time. More conversation. More confidence."; the whole Home "What is Khelu?" answer (and its FAQPage entry) is
rewritten without Bluetooth mode; the box is "a charging cable and a quick-start guide" (product page chip, list and
charging line, store, /terms, /refund, /setup, pricing.md, app mirrors); the captions "A charging cable to charge Khelu
through its tummy" (Home) and "Charges with its charging cable" (product page). The Home title is not changed:
build-pages.py caps titles at 60 characters. check-seo prints the Home description-length finding only.

## [2026-12-24 16:40] decision | D111 sixth round: Home title "Khelu: an AI learning toy that supports brain development"
The founder chose the shorter Home title (57 characters) after the 71-character one failed the build's 60-character title guard
(`redesign/tools/build-pages.py` `check()`); title, Open Graph, Twitter, WebPage name and manifest follow. Guard unchanged.

## [2026-12-24 16:15] decision | D112: Bluetooth mode is removed from the whole website
The founder asked for it ("whole website", sixth round, 24 December 2026). The product page's Bluetooth card and its
Modes row, the Product JSON-LD "Modes" value (Home and the product page), six guides, the pillar's "Does Khelu need Wi-Fi?"
FAQ (visible and FAQPage), /setup, llms.txt, the Microsoft Shopping feed and the app text mirrors drop the Bluetooth part;
the pages' dates are 2026-12-24. History is untouched. Not pushed.

## [2026-12-26 18:45] decision | D113: Khelu's own voice and safety layer, and AWS named on /privacy
The founder confirmed on 26 December that Khelu runs on Kheelona's own voice system with its own safety layer, and approved the
words in chat. "with Google's safety filters on top" becomes "with our own safety layer on top" on Home, Meet Khelu, /safety,
/privacy, /terms, /setup, the pillar, llms.txt, pricing.md and three posts (exact-text rules in `facts.json`); the safety article adds
one voice-layer sentence; /privacy names Amazon Web Services (AWS) and says where (India, on AWS, with a backup on Google Cloud).
Nothing about a safety check anywhere. Page dates 2026-12-26. Guard `safety-layer` narrowed to those two phrases; the retired
Google wording is refused on the built output. Not pushed.

## [2026-12-26 19:41] decision | D114: Meta's checkout and purchase value is the toy's full price
The founder approved it one by one ("fix it.", 26 December 2026): Meta and Instagram ads were finding people for a ₹500 toy.
For Meta only, the Pixel's InitiateCheckout and Purchase and the Conversions API Purchase send the toy's full price for the
order (`src/lib/ads/meta-value.ts`: ₹4,999 for a ₹499 reservation, ₹7,999 for a full-price order, ₹4,999 for an event
reservation), browser and server alike under the same event id. GA4, PostHog, OpenAI Ads, Razorpay, emails and receipts
keep the amount collected. Frozen files by reviewed patches (analytics.ts, meta-capi.ts and their two tests). Reading rule:
never compare Meta's value before and after the ship date.

## [2026-12-26 23:51] decision | D115: Meta's server feed codes the phone with the country code
The founder approved it (26 December 2026). Orders store ten local digits, and Meta's format needs the country code, so the
Conversions API Purchase now puts `91` in front of an Indian mobile before hashing it, by the store's own `normalisePhone`;
any other value is coded from its own digits. Meta's server event only: the OpenAI Ads server event is unchanged and not yet
approved. Nothing a visitor sees changes. `meta-capi.ts` by its reviewed patch; tests in
`test/meta-phone-country-code.test.ts`.

## [2026-12-26 23:53] decision | D116: purchase_confirmed says whether Meta's server feed took the sale
The founder approved it (26 December 2026). The server's PostHog sale event gains `meta_capi` (`sent`,
`skipped` or `failed`, which means not confirmed). `notifyPaid` starts Meta then PostHog as one report and hands it to
`after`, so the parent and Razorpay's webhook wait for neither; the emails and the OpenAI Ads report are as before. Nothing
a visitor sees, `/privacy` and `purchase_refunded` are unchanged. Frozen files by reviewed patches. Not pushed.

## [2026-12-29 13:42] decision | D118: Meta gets an AddToCart when the pre-order page opens, and every Meta event carries the product ID
The founder approved the build (29 December 2026). A new Meta Pixel event, `AddToCart`, is sent from the store's front page
once per tab visit (one key, `kh_meta_atc`, in the tab's `sessionStorage`, taken as it sends; a browser that refuses storage
sends nothing). It means "the pre-order page was opened", not a cart and not a sale. The product ID and content type
(`src/lib/ads/meta-product.ts`, `metaProduct()`) are added after the existing keys of the Pixel's `InitiateCheckout` and
`Purchase` and of the Conversions API `Purchase`; nothing already sent moves, and GA4, PostHog, OpenAI Ads and `ViewContent`
are as they were. Frozen files by reviewed patches (analytics.ts, meta-capi.ts). The tracker is the third child of the
store's layout grid, because an eighth child of the page's div would have renamed every field id in the form. Open: the
`/privacy` server list does not name the product yet; the wording is the founder's to approve. Not pushed.

## [2026-12-29 14:40] decision | D118: the two Meta sentences on /privacy, approved by the founder
The founder approved both on 29 December 2026 ("yes to both"). Meta Pixel block: "It tells Meta which pages you looked at, when you
start paying, and whether you pre-ordered and for how much." Meta Conversions API block: "the identifiers in Meta's cookie on
your device, the product, the amount and the order number." "Last updated", the WebPage `dateModified`, the sitemap and the
manifest say 29 December 2026. This closes the open point of the entry above. Also corrected: `src/lib/ads/meta-product.ts` said a
Meta catalogue already uses the ID; it only says what an item would need. No tracking code changes.

## [2027-01-02 13:26] decision | D119: Meta's AddToCart means a pre-order was started; ViewContent on the product page only; the name is Khelu
The founder approved the build and the `/privacy` sentence (2 January 2027). `AddToCart` is no longer sent when the store's front
page opens: an advertisement linked straight to that page, so its clicks became "Add to cart" by themselves. It is sent once per
tab visit when the parent came from kheelona.com (`document.referrer`; every link there to the store is a Pre-order link) or types
the first thing in the form, heard by one `input` listener on the document, so `PreorderForm` and `analytics.ts` are untouched.
Home stops sending `ViewContent` (B9 superseded). `content_name` says "Khelu"; the ID stays `lumi`. `ViewContentTracker.tsx` by its
reviewed patch. `/privacy`, the sitemap and the manifest say 2 January 2027. Meta's "Add to cart" and "View content" fall on the day
this goes live: never compare them across it. Pushed the same day on the founder's word, as a pull request; the founder merges.
