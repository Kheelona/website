---
title: "D080: the Microsoft Shopping feed is served at /feeds/microsoft-shopping.tsv, with the live price"
type: decision
updated: 2026-12-08
sources: ["growth team action K-248 (spec of 2026-12-08), approved by the founder on 2026-12-08", "growth team decision 2026-12-08-weekly-round-followups (the feed's words, price and availability)", "src/app/feeds/microsoft-shopping.tsv/route.ts", "src/lib/feeds/microsoft-shopping.ts", "src/content/en-IN/feeds/microsoft-shopping.ts", "src/lib/offer/offer.ts (headlinePaise, availabilityStarts)", "src/content/en-IN/delivery.ts (DELIVERY_SCHEMA_DATE)", "test/microsoft-shopping-feed-k248.test.ts", "test/fixtures/feeds/microsoft-shopping-approved.tsv"]
---

# D080: the Microsoft Shopping feed is served at /feeds/microsoft-shopping.tsv, with the live price

**Status: approved by the founder on 2026-12-08** (growth team card K-248: "send a PR"). The feed's words, its price and its
availability were approved in the growth team's decision 2026-12-08-weekly-round-followups. Nothing here is live until the
pull request is merged.

**Context.** The Microsoft Merchant Center feed "Khelu India" (India, INR, feed label IN) was uploaded by hand on 8 December 2026.
A manual upload expires after 30 days (7 January 2027), and its price would not follow the site when the first 500 units are
reserved.

**Choice.** Serve the same approved feed at `https://kheelona.com/feeds/microsoft-shopping.tsv`, so Microsoft's "Automatically
download file from URL" fetches it on its own daily schedule:

- The words are one content module (`src/content/en-IN/feeds/microsoft-shopping.ts`), copied byte for byte from the approved
  file. `test/fixtures/feeds/microsoft-shopping-approved.tsv` is that file; in token mode (today) the served body is identical to
  it.
- Two cells are computed from the live offer, never typed: `price` is `offer.headlinePaise` in rupees with two decimals and
  ` INR` (the checkout's own `LAUNCH_AMOUNT_PAISE` while a token reserves one of the capped units, `FULL_AMOUNT_PAISE` after),
  the same amount the Product schema's Offer carries; `availability_date` is `DELIVERY_SCHEMA_DATE` (the Product schema's
  `availabilityStarts`) at `T00:00+0530`. `availability` stays `preorder` in both modes, as the Product schema says PreOrder in
  both.
- The route is `force-static` with `revalidate = 300`, as `/pricing.md` is, so a sell-out moves the feed's price within the same
  few minutes as every page's price. Headers: `content-type: text/tab-separated-values; charset=utf-8`, `x-robots-tag: noindex`.
- The builder throws if any cell holds a tab, a line break or a double quote, so a later copy edit cannot ship a broken TSV.
- It is a merchant-only file: not linked from any page, not in `sitemap.xml`, `robots.txt` and `llms.txt` unchanged, no
  redirect on `kheelona.com` (the redirect-hops guard lists the path). Dotted paths skip the proxy, so it also answers on the
  store host (harmless: noindex); Microsoft is given the apex address only.
- The feed's `link` cell is the approved address with its UTM tag (`bing` / `free_listing`). `test/utm.test.ts` ("the site's own
  links stay clean") lists the content module as its second `NOT_INTERNAL` exception, beside the WhatsApp share message: a cell
  in a TSV served to Microsoft, never a link between our pages. The exception is proposed by the developer and needs the main
  session's ruling, as the first one had.

**Why.** One small route reads only the two offer fields it needs, so nothing else (the page prose swaps in `applyOffer`) can alter
the approved words, and the feed never expires or shows a stale price.

**What changes it.** A copy change is an edit of the content module and of the fixture together, after the growth team's approval
of the new words. A different price, availability or the price ladder is the founder's decision, made one by one.

**Rollback.** Revert the pull request. Before reverting, switch the Microsoft feed back to a manual upload (or re-upload the
file by hand); otherwise Microsoft's next scheduled fetch fails and the listing may pause. No data, schema or env change.
