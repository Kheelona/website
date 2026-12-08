---
title: "D078: the store form's email check cleans what a phone adds and says what to fix"
type: decision
updated: 2026-12-08
sources: ["growth team action K-240 (spec of 2026-12-08), proposed to the founder", "src/features/preorder/lib/validate.ts (normaliseEmail, validateContact)", "src/features/preorder/components/PreorderForm.tsx (onSubmit, onContinue)", "src/app/api/preorder/create-order/route.ts (not changed)", "test/email-check-k240.test.ts", "test/email-check-form-k240.test.tsx", "test/email-check-route-k240.test.ts", "test/guards/fixtures/authorised-diffs/src__features__preorder__lib__validate.ts.patch", "test/guards/fixtures/authorised-diffs/src__features__preorder__components__PreorderForm.tsx.patch", "test/guards/fixtures/checkout-signatures/src__features__preorder__components__PreorderForm.tsx.json", "PostHog `preorder_form_rejected` (field names only), read 2026-12-07 and 2026-12-08"]
---

# D078: the store form's email check cleans what a phone adds and says what to fix

**Status: proposed.** Approved by: pending, the founder's one-by-one sign-off before merge (checkout code). Date of the
proposal: 2026-12-08. Nothing here is live until the pull request is merged.

**Context.** On 6 December 2026 one buyer on a phone was refused six times in about four minutes on the email field alone
(`preorder_form_rejected` with `fields: email`, including a reload) and paid the next day. The event carries field names only,
by design, so what was typed is unknown, and nobody looked it up (no customer data is read or kept for this decision). The
code shows three ways a real address could have been refused, or a wrong one could have been mistaken for an empty box:

- the check (`looksLikeEmail`) refuses a space beside the `@` or a dot (a keyboard suggestion, autocorrect, a paste:
  `name @gmail.com`) and a full stop at the end (`name@gmail.com.`, from the double-space shortcut or a pasted sentence);
- a zero-width or direction character from a paste (WhatsApp, notes) is accepted today and stored inside the address, so
  the receipt may never arrive;
- every refusal showed one line, "We need an email address, so we can send your confirmation.", which reads as if the field
  were empty, so a parent who had typed something tapped again.

A leading or trailing space (including a no-break space), capitals, a `+` tag, a hyphen, digits, an underscore and a
subdomain such as `.co.in` are accepted today and stay accepted (the new tests assert it).

**Options.**

1. Leave it. The one-line message stays; the next parent with a stray space or full stop is refused the same way.
2. Say what to fix only (reason-specific lines), no cleaning. A parent whose phone added a space still has to find it.
3. Clean only (normalise), keep the one line. A real typo still reads as "the box is empty".
4. Loosen the regex so a trailing dot or a space passes. The server runs the same check, so it would accept more than it
   does today, and a bad address would reach the table.
5. A live check on blur. A new behaviour and new events in a frozen funnel file; nothing in the evidence asks for it.
6. **Clean, then check, and say what to fix (chosen).**

**Choice.** `normaliseEmail(raw)` (new, in `validate.ts`) removes invisible format characters anywhere (U+00AD, U+180E,
U+200B to U+200F, U+202A to U+202E, U+2060 to U+2064, U+2066 to U+2069, U+FEFF), trims, removes whitespace on either side
of `@` and `.`, strips trailing dots and lower-cases (what the route already does). `PreorderForm` runs it on submit before
`validateContact`, so the value checked is the value sent, stored and handed to Razorpay, and in "Continue paying" for the
prefill. When the address is still refused, `validateContact` gives the first matching line of these four, shown under the
field as before (word for word, for the founder's approval):

| Reason (after a trim), in this order | Line |
|---|---|
| empty | We need an email address, so we can send your confirmation. (unchanged) |
| contains a space | Please remove the space from your email address. |
| no `@`, or more than one | An email address has one @ in it, like name@gmail.com. |
| anything else the check refuses | Please check your email address. It should look like name@gmail.com. |

`looksLikeEmail` and its regex are byte-identical to the tag's. The route is not changed: it still does `trim().toLowerCase()`
and then `validateContact`, so the server accepts exactly what it accepted before, and a raw trailing dot or a space inside,
posted without the form, is still a 422 (now with the matching line). The refusal still reports
`preorder_form_rejected { tier, fields }` by field name only; no event, request shape, field, label, hint or JSX changes.

**Why.** A parent who types a real address on a phone is never refused for what the phone added, and a parent who made a
typo is told what to fix instead of being told, wrongly, that the box is empty. The cleaning happens in the browser only
because the server's job is to refuse what is not an address, and it still does. The cost is about 0.3 to 0.5 KB raw on
the store page's client chunk (the validator rides on it).

**Frozen files.** `src/features/preorder/lib/validate.ts` is in the checkout freeze (ADR-013 class 1) and changes only with its
reviewed patch (D072's block kept, a D078 block added). `PreorderForm.tsx` is a presentation file: its logic signature changes
by exactly three code lines (the import and the two email lines, nothing in `jsx`) and its review record gains a D078 block.
The frozen `validate.test.ts` is untouched; the new assertions are in `test/email-check-k240.test.ts`,
`test/email-check-form-k240.test.tsx` and `test/email-check-route-k240.test.ts`. No new file in a frozen folder.

**Open pull request D077 (#67).** The phone-first checkout (opened 2 December, not merged) asks for the email in Razorpay's
window and on `/thanks` (a new `validateDetails` that reuses `looksLikeEmail` and the same line), so this store form's email
field would go. If #67 merges, `normaliseEmail` and the four lines still apply to the `/thanks` email (one line in
`validateDetails`). The two pull requests touch the same files (`validate.ts`, `PreorderForm.tsx`, the signature and the two
patches), so whichever merges second is rebased and its fixtures regenerated. This change is one block next to `looksLikeEmail`
and one line in `validateContact`, so that rebase stays small.

**Rollback.** Revert the pull request: `validate.ts` and `PreorderForm.tsx` go back, the two patches and the signature with
them, and the three test files go. No data, schema or env change; stored emails stay valid either way.
