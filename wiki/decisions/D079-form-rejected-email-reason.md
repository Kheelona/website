---
title: "D079: the store form says why it refused an email address, as one of four fixed codes, never the value"
type: decision
updated: 2026-12-08
sources: ["growth team action K-242 (spec of 2026-12-08), proposed to the founder", "growth team decision 2026-12-08-k240-email-fix-signoff (the human approved the tracking change on 2026-12-08)", "src/features/preorder/lib/validate.ts (emailRefusal, EmailRefusal, EMAIL_MESSAGES)", "src/features/preorder/components/PreorderForm.tsx (onSubmit)", "src/lib/tracking/events.ts, src/lib/tracking/new-events.ts, src/lib/tracking/track.ts", "src/content/en-IN/legal/privacy.ts and redesign/pages/privacy.html (the proposed sentence)", "test/form-rejected-reason-k242.test.tsx", "test/guards/fixtures/authorised-diffs/src__features__preorder__lib__validate.ts.patch", "test/guards/fixtures/authorised-diffs/src__features__preorder__components__PreorderForm.tsx.patch", "test/guards/fixtures/checkout-signatures/src__features__preorder__components__PreorderForm.tsx.json"]
---

# D079: the store form says why it refused an email address, as one of four fixed codes, never the value

**Status: proposed.** The tracking change was approved by the human on 2026-12-08 (growth team decision
2026-12-08-k240-email-fix-signoff, "Tracking change (approved)": the reason, never the value; its own small pull request after
[D078](D078-email-check-says-what-to-fix.md)). The `/privacy` words and the "Last updated" date below are **proposed words,
pending the founder's word-for-word sign-off**; nothing here is live until the pull request is merged. Date of the proposal:
2026-12-08.

**Context.** `preorder_form_rejected` reports which fields sent a parent back, by name only. On 6 December 2026 one buyer was
refused six times on `email` alone, and the event could not say whether that was a typo, a space a phone added or an empty box.
[D078](D078-email-check-says-what-to-fix.md) cleans what a phone adds and shows one of four lines. The pulse still cannot tell
which of those lines a parent saw, so it cannot tell whether D078 worked or what to fix next.

**Choice.** When the email is among the refused fields, the event carries one more property, `email_reason`, with exactly one of
four fixed codes, one per line D078 shows, in the same order:

| Code | When (on the cleaned address, first match wins) | Line the parent sees (unchanged) |
|---|---|---|
| `email_empty` | empty after a trim (including a field that held only invisible characters) | We need an email address, so we can send your confirmation. |
| `email_space` | whitespace inside | Please remove the space from your email address. |
| `email_at` | no `@`, or more than one | An email address has one @ in it, like name@gmail.com. |
| `email_format` | anything else `looksLikeEmail` refuses | Please check your email address. It should look like name@gmail.com. |

`validate.ts` holds one source for both the code and the line: `emailRefusal(value)` (new, exported; null when the check accepts the
value), the `EmailRefusal` union and a private `EMAIL_MESSAGES` record replace D078's private `emailMessage`. `validateContact`
shows `EMAIL_MESSAGES[code]`, exactly the lines it showed. `PreorderForm` sends `email_reason: emailRefusal(contact.email) ??
undefined` beside `tier` and `fields`; `contact.email` is the cleaned address that was validated, so the value classified is the
value checked, and `track()` drops an undefined parameter, so a refusal that does not involve the email sends exactly
`{ tier, fields }` as before. The code comes from a closed union (a typed string cannot compile as the property), so the address,
its local part and its domain cannot leave through it. `fields` and `tier` are unchanged, so the pulse's `fields = 'email'` filter
keeps working.

**Where it goes.** Exactly where `preorder_form_rejected` already went: GA4 and PostHog through the dispatcher, never Meta. GA4 also
receives the property (the dispatcher sends one parameter list to both); it is not a GA4 custom dimension unless someone registers
it. No new event, no ID or loader change, no server change. The registry (`src/lib/tracking/events.ts`), the client map
(`new-events.ts`), the dispatcher's type (`track.ts`) and architecture §8.2 move together, held by the tracking guards.

**`/privacy` (a tracking change ships with its disclosure; tracking inventory, "must not change" 13).** The Google Analytics block
of section 5 changes from "being asked to correct an answer (which answers, never what you typed)" to **"being asked to correct an
answer (which answers, and our code for why when it is the email address, never what you typed)"**. The PostHog block is unchanged
("It is told the same steps of a pre-order as Google Analytics."). "Last updated" moves from 13 November to **8 December 2026**,
proposed as the day of the change; if the words are approved on another day, that day is used. Both page sources and the built
`redesign/privacy/index.html`, `sitemap.xml` and `manifest.json` (for `/privacy` only) move together; title, meta description,
canonical, H1 and JSON-LD types are unchanged. **Proposed words, pending the founder's word-for-word sign-off:** the sentence
and the date are his to approve or to change before the pull request is merged.

**Frozen files.** `validate.ts` is in the checkout freeze (ADR-013 class 1) and changes only with its reviewed patch (the D072 and
D078 blocks kept, a D079 block added). `PreorderForm.tsx` is a presentation file: its logic signature changes by exactly two code
lines (the import and the one `track` call, nothing in `jsx`) and its review record gains a D079 block. The frozen
`validate.test.ts` is untouched; the new assertions are in `test/form-rejected-reason-k242.test.tsx`. No new file in a frozen
folder.

**Open pull requests.** #67 (phone-first checkout, repo decision D077, not merged; its number is not reused here) removes the
store form's email field and edits the same files (`validate.ts`, `PreorderForm.tsx`, the signature and the two patches), so
whichever merges second is rebased and has its fixtures regenerated. K-241 (#71, merged 2026-12-08) also rewrote
`redesign/sitemap.xml` and `manifest.json`: this branch was rebased onto it and `python3 tools/build-pages.py` re-run from
`redesign/` (no further change).

**Rollback.** Revert the pull request: `validate.ts`, `PreorderForm.tsx`, the registry files, the patches, the signature, the
`/privacy` words and date and the test file go back. No data, schema or env change; events before and after simply lack or carry
`email_reason`.
