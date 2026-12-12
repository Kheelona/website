---
title: "D084: the store takes the demo's header, perks and films line, the site's photo, no pay bar or bubble, and a struck later price"
type: decision
updated: 2026-12-12
sources: ["the founder's instruction in a Claude Code session, 2026-12-12 (a point-by-point comparison of the PR #81 demo and store.kheelona.com)", "src/app/store/page.tsx", "src/components/chrome/StoreHeader/StoreHeader.tsx", "src/layouts/StoreShell/StoreShell.tsx", "src/components/sections/store/StoreProduct/StoreProduct.tsx", "src/components/sections/store/StoreFilms/StoreFilms.tsx", "src/content/en-IN/store/store-redesign.ts", "src/content/en-IN/store/store-page.ts", "src/components/sections/store/StoreRedesign/store-redesign.css", "test/guards/no-struck-price.test.ts"]
---

# D084: the store takes the demo's header, perks and films line, the site's photo, no pay bar or bubble, and a struck later price

**Status: the founder's instruction of 2026-12-12.** Amends [D081](D081-store-redesign-details-after-paying.md) and, for the store's
product card only, [D061](D061-advisor-proposal-what-we-take-2026-10-15.md) item 3 (the later price as a plain line). Committed on
branch `growth/2026-W50/store-demo-header-price`; not pushed, not live.

**Context.** After K-272 (#82) went live, the founder compared the live store with the PR #81 demo, point by point, and chose
which side each point takes.

**Choice.**

| Point | Takes | On the store |
|---|---|---|
| Header | Demo | The logo, "Secure checkout" with a lock (from 600 px) and a "Help on WhatsApp" button (click-to-chat with the store text), in place of "Questions? Message us on WhatsApp."; on the store page and /thanks only (`body:has(.ks-rd)`); event pages keep the help line |
| Bottom of the screen | Demo, then the founder's second round | No fixed pay bar (`StorePayBar`); the WhatsApp bubble stays, small (44 px), with a thought cloud "Have questions?" to its left |
| Payments line | Second round | "Payments by Razorpay." alone on the store page and /thanks (no "No payment fees. Nothing recurring.", no chargeback link; /refund#chargeback keeps the steps). The event pages keep the full line |
| Age line | Live | "Khelu by Kheelona · Ages 3+" (unchanged) |
| Perk | Demo | "Free delivery anywhere in India" |
| Films | Demo | Lead "Watch the children do the thinking. Then hear from two of their parents."; the posters kheelona.com's product page shows (`redesign/assets/img/poster-*.webp`) |
| Questions | Live | Unchanged |
| Footer | Live | The kheelona.com footer without a tagline (unchanged) |
| Company details | Live | Still hidden on the store page and /thanks (D081) |
| Top strip | Live | None |
| Pay button to fine print | Demo | 14 px (was 4 px) |
| Photo | The site's | `redesign/assets/img/kheelu-1200.webp` (code/Khelu_By_Kheelona.png, as kheelona.com shows it), in place of the DS `kheelu-front.webp` |
| Price | New | Token mode: the price, then the later price struck through with a red line (DS danger): "₹4,999 ~~₹7,999~~" (the founder, 13 December: the price first), the struck one named "Later price" for screen readers; no "in total", and the line "₹4,999 for the first 500 units. ₹7,999 after that." removed. Full mode: "₹7,999" alone |

**The risk the founder accepted.** [legal-requirements.md](../product/legal-requirements.md) PRICE-01 and D061 item 3 held that a struck
₹7,999 is a bargain claim that is not lawful until ₹7,999 has actually been charged (Consumer Protection Act s.2(47); E-commerce Rules
4(11)(a)), and from 1 January 2027 a price reduction must show the lowest price of the 30 days before it (rule 4(13)). Today no unit has
been sold at ₹7,999. The founder chose the strike anyway. `test/guards/no-struck-price.test.ts` allows exactly two hits (the `<s>` in
`StoreProduct.tsx` and the `line-through` in `store-redesign.css`) and stays red on any other strike in `src/`.

**Tracking.** No event, parameter or ID changes. The bubble keeps `whatsapp-float`; the header button carries no CTA id, as the help
line it replaces did not.

**Delivery date.** The branch also takes PR #84 ([D082](D082-delivery-lot-1-soon.md)), so the preview shows "Lot 1 deliveries will
start soon" everywhere.
