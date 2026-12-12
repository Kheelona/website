---
title: "D081: store redesign — the PR #81 look on the store, the details after paying on /thanks, acceptance by paying (round 3)"
type: decision
updated: 2026-12-12
sources: ["the founder's decision in chat, 2026-12-11 (build the demo store's look and order of steps into store.kheelona.com), and his build answers the same night (Q1 to Q6, Q4a; growth decision 2026-12-11-build-demo-store-into-live-store)", "output/2026-W47/engineering/K272-spec.md (growth workspace)", "D077 (Aman's #67), D078, D079, D072, D070"]
---

# D081: store redesign

**Context.** On 11 December 2026 the founder decided to build the PR #81 demo store's look and its order of steps into
store.kheelona.com, keeping every live safeguard: the store asks the WhatsApp number, then Razorpay takes the payment, then
our own page asks the rest. Aman's PR #67 ([D077](D077-phone-first-checkout.md)) already did the server side of "details after
paying" but let Razorpay ask the email, took the tick away and kept the old look. The founder confirmed that Razorpay's
"Collect email from customers" is switched OFF in Live and Test mode, so the email is asked once, on our page.

**Choice (the founder's answers).**

| | Before | After (D081) |
|---|---|---|
| Base | main | one branch: #67's commit (Aman stays its author, six conflicts resolved) plus K-272's commits, one PR; #67 is closed by the founder afterwards; D077 stays as written |
| Before paying | four fields and a tick (main), or the number alone and a by-paying sentence (#67) | the WhatsApp number and the live tick box with its live words ("I accept the pre-order terms and the refund policy, and I am happy to hear about my own order on WhatsApp.") and live refusal; `create-order` requires `accepted === true` exactly as `validateContact` does; the full four-field body of an older page is still accepted |
| After paying (/thanks) | the address (main); name, age and a missing email (#67) | email (read-only once the order has one, "To change this email, message us on WhatsApp."), name, child's age (free text, 20 characters) and the address, in one save; the email goes through `normaliseEmail` and the four D078 lines, written only where the row's email is `''`, then the late confirmation exactly once; the PIN accepts "560 041" |
| Team alert | name in the subject | #67's format only (subject by the name or the WhatsApp number, rows "not given yet"); no "Missing:" line, no details link, no "details in" email, no admin page |
| Tracking | `preorder_form_rejected` with `email_reason` from the one form | the phone step sends `{tier, fields}` ("phone", "accepted"); the details step sends `{tier = the order's, fields, email_reason only when the email is refused}` through the same dispatcher (GA4 and PostHog, never Meta); no new event, no new parameter |
| Pay bar and WhatsApp bubble | kept (D070 / C1) | kept (Q5) |
| Look | the design system's | the demo's (product card, step bar, films rail and viewer, the kheelona.com footer WITHOUT "We make AI toys that develop brains." and WITHOUT its last row (the © line, the address, "WhatsApp · email · Grievance officer": the founder's Option 1, 12 December; the store's own footer carries those facts once and the kheelona.com footer is unchanged), the green banner and the done state on /thanks), built under one root class `.ks-rd` with ONE stylesheet, so the event pages keep the DS look |
| Event pages (`/e/[event]`) | the four-field form | the same phone-first form (look unchanged) |
| Age words | "Ages 3 to 7" | the founder's "Khelu is for children aged 3+." and "Ages 3+" on the store (his wording of 10 December); other texts keep "3 to 7" until next edited |
| /privacy | "four things" before paying | the store sentence and the Meta and OpenAI server-report sentences say what is asked when and that email and first name are sent only if given by then; the tick paragraph is unchanged; "Last updated" 12 December 2026 (working date) |

**The style exemption.** The demo's look (Glory and Instrument Sans, its colours, radii and shadows) is not in the design-system
tokens, so `src/components/sections/store/StoreRedesign/store-redesign.css` is exempt from `no-off-token` by ONE exact-path entry in
`test/guards/token-exceptions.ts` (`EXEMPT_FILES`). It is still held by the motion guard (transform and opacity only, DS duration
and easing tokens, no loops, reduced motion honoured). The two fonts are served from `public/redesign-fonts/` with
`font-display: swap`. Gate round 1 (12 December) found that the swap from the fallback reflowed the consent label (CLS 0.028), so
the two routes that use them, store `/` and `/thanks`, preload both (`RedesignFontPreloads`, React's `preload()`); the root layout's
design-system font preloads are untouched and no other route fetches them. The same round found the product image's CSS
`drop-shadow` delayed the first painted frame (LCP 0.91 s to 3.60 s in the lab), so the LCP image carries no filter of any kind. The seven silent film loops are copies of `redesign/assets/video/` in `public/video/loops/`.

**Round 3 (the founder, 12 December 2026, reverses two of the 11 December answers).** (1) **No tick box**: the parent accepts the
pre-order terms and the refund policy by paying, under the line beside the pay button ("By paying you accept the pre-order terms and the
refund policy."). `validatePhoneStart` checks the phone alone; `create-order` records `terms_accepted_at` at the time of the request
(the time the parent pressed Pay) and `wa_consent` true (the number was given in the Indian WhatsApp number field, whose hint says it
is for messages about the order); the legacy full-form body still needs `accepted === true`; no migration, no column renamed; the
client no longer sends `accepted`. (2) **The child's age is six buttons**, 3 · 4 · 5 · 6 · 7 · 7+, stored as text; `validateDetails`
refuses any other value with "Please choose your child’s age."; the legacy `validateContact` keeps its free-text rule. Also: every
pre-order screen follows the demo's layout and words (exceptions: untrue lines, the real Razorpay window, the live validators); no step
bar on the phone step; the questions open collapsed; the "What you are agreeing to" card is not on `/` (it stays on the event pages);
the card's trust row with links, the Razorpay line and the help line are replaced by the demo's three-item check-mark row; /thanks
has the demo's banner, heading "Where should we send it?" (the page's h1), grid and done screen (summary rows, "Change details",
"Back to kheelona.com →"); the 320 px sideways wobble is fixed at its cause (the form's implicit grid track); and /privacy's checkout
paragraph and /terms' acceptance sentence say "press Pay", with /terms dated 12 December 2026 (working dates, proposed words).

**Guards changed, each reviewed.** `checkout-freeze` patches regenerated against `archive/pre-reset-2026-10-10` for `validate.ts`,
`create-order`, `address`, `PreorderForm.test.tsx`, `AddressForm.test.tsx` and the `PreorderForm.tsx` review record (headers cite D077
and D081; the REWORKED list is unchanged); `checkout-signature` regenerated for PreorderForm, AddressForm and the two store pages;
`checkout-jsx-contract`: `PreorderForm.json` re-seeded (the main record minus the name, email and age fields; round 3 takes the tick out and the label reads "Pay ₹499 →"),
`AddressForm.json` re-seeded (the three added fields, the PIN field's `maxLength` 7, the button "Save and finish"; round 3: the age is six radios and the label has an arrow); `banned-phrases`
allows exactly "Khelu is for children aged 3+." and "Khelu by Kheelona · Ages 3+" (the bare "Ages 3+" stays red).

**Unchanged.** The server-decided amount, the Razorpay order and its signature checks, `markPaid`'s atomic paid-once update, refunds,
every tracking event name and ID, the database (no migration; the columns start as empty strings), `fulfil.ts`, `razorpay.ts` and the
tolerant read of an email a payment ever carries.

**Known trade-offs.** Meta's and OpenAI's server reports now normally carry the phone alone (the email and first name arrive after
the payment), so expect a lower match quality; no later re-send. A parent who pays and never opens /thanks leaves an order with a
phone and no details until the founder calls the number.

**Approved by.** The founder, in chat, 2026-12-11 (direction and build answers). Pending his one-by-one sign-off before merge: the
checkout code, the new strings listed in the K-272 sign-off sheet, the /privacy sentences and their date.

**Round 4 (the founder on a phone, 12 December 2026).** (A) /thanks below 900 px is at the store card's scale around and under the pre-order card
(15 px body, section headings at most 20 px; "What happens next" in one screen; a compact "Your order"); the card itself is as it was. (B) /thanks carries the
kheelona.com footer WITHOUT its Pre-order button and price lines (`SiteFooter` `cta: false`, `ph-no-capture`), before the payments line, in every state.
(C) The footer's column links are 14 px, regular weight, with a tap target of at least 28 px on phones. (D) **The store legal block (the store footer's five
policy links, the company name, address, WhatsApp and email line, grievance officer and ©) is not shown on `/` and /thanks**: D032's placement of the
grievance block on the store footer is superseded on those two pages. It is hidden by CSS scoped to the redesigned pages (`body:has(.ks-rd) .kh-footer`), so
StoreShell and its five-link contract are untouched, and the event pages and every other store page keep the block. The five policies stay reachable through
the kheelona.com footer's Help column (the same URLs), and the seller and grievance facts stay on kheelona.com /contact, /privacy, /refund, /shipping and /terms.
The phone's text inflation is switched off for the store (`text-size-adjust: 100%`).
