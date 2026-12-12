---
title: "D082: No delivery date anywhere: \"Lot 1 deliveries will start soon\""
type: decision
updated: 2026-12-12
sources: ["the founder's instruction of 2026-12-12 (chat)", D068-delivery-date-15-december-2026.md, D037-delivery-date-in-schema.md, D023-new-order-delivery.md, ../product/facts.md, ../product/claims.md]
---

# D082: No delivery date anywhere: "Lot 1 deliveries will start soon"

**Context.** [D068](D068-delivery-date-15-december-2026.md) promised "Deliveries start 15 December 2026" on every page, with
the Product schema's `availabilityStarts` `2026-12-15` ([D037](D037-delivery-date-in-schema.md)) and the Microsoft feed's
`availability_date` ([D080](D080-microsoft-shopping-feed-url.md)) behind it. Three days before that date, the founder
asked that the date come off.

**Choice (the founder, 2026-12-12).** "Remove the delivery dates from all the pages in the entire website. Don't show
15th December any more, just add Lot 1 deliveries will start soon." The delivery line is exactly **"Lot 1 deliveries will
start soon"**, with its capital kept in the middle of a sentence ("Lot 1" is a name). No page, schema node, feed or
machine file names a delivery date. This supersedes the date in D068 (and so the date in D023 and D037).

**What follows.**
- `DELIVERY_TEXT` (`src/content/en-IN/delivery.ts`) is the new line; `DELIVERY_SCHEMA_DATE` is gone. The store, /thanks,
  the receipt email of a new order (the frozen `src/lib/email/templates.ts` imports `DELIVERY_TEXT`, so it is untouched)
  and the store's legal content follow it.
- The Product JSON-LD `Offer` keeps `availability: PreOrder` and drops `availabilityStarts`, on the Next app and in the
  redesign's `seo.json`. The Microsoft feed keeps its `availability_date` column, empty (the fixture of the approved feed
  loses the date's 21 bytes and nothing else).
- The redesign's HTML (sources, the story generator, the rebuilt outputs), `llms.txt` and `pricing.md` carry the same
  words. `llms.txt` says "Any earlier delivery date you may have seen is out of date." instead of naming the old dates.
- /refund's sentence after the line reads "If they are delayed," (it was "If that date moves,"), since no date is named;
  its heading and the terms' and shipping page's "if the date moves" promises stay as they are.
- The legal pages keep their "Last updated" dates ([D067](D067-legal-pages-approved-final-2026-10-22.md); D068 did the
  same): only the delivery sentence moves.
- An order placed before 10 October 2026 keeps the line it was sold with ([D054](D054-founder-answers-open-questions-2026-10-14.md)
  item 1; `src/lib/offer/delivery-line.ts` is untouched).

**Guard.** The `delivery-15-december` entry of `test/guards/banned-phrases.data.ts` bans the retired date in delivery
wording ([claims §4](../product/claims.md)), scoped like D068's entry so a post that names 15 December for anything else
passes the journal sync.

**Open.** Microsoft Merchant Center may ask for an `availability_date` on a `preorder` item; if it does, the founder
chooses between a date and another availability. A dated start comes back only by the founder's decision (D037's risk:
a published date that slips gives buyers a refund claim).

**Approved by:** the founder, 2026-12-12 (chat).
