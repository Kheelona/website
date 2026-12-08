---
title: "D034: Made in India; manufacturer Kheelona Robotics; MRP ₹7,999"
type: decision
updated: 2026-12-08
sources: ["founder's answers to F3 / L4, 2026-10-11 05:30-05:40 PDT", ../product/legal-requirements.md, ../product/pricing.md]
---

# D034: Origin, manufacturer and MRP (F3, L4)

**Context.** The listing and the box need Legal Metrology declarations, and the E-Commerce Rules and
brief 9.7 need a country of origin and an MRP inclusive of taxes. Nothing may sell above the printed
MRP, and after the first 500 units Kheelu sells at ₹7,999 ([pricing](../product/pricing.md)).

**Choice.**
- **Country of origin: India** (made in India).
- **Manufacturer: Kheelona Robotics Pvt Ltd**, at the registered address in the seller block. The
  Product JSON-LD's `manufacturer` (Kheelona) is now documented by this decision.
- **MRP: ₹7,999** (inclusive of all taxes), the same as the full price after the first 500.

**Still placeholders** (product page declarations block): net quantity, month and year of
manufacture (specs are not final, F4). Consumer-care contact: the support channel on
[facts](../product/facts.md#support-channel).

**Copy note.** Showing MRP ₹7,999 beside the ₹4,999 launch price must follow D028 and the CCPA
dark-pattern guidelines: no countdown or invented scarcity; "MRP" only labels the real MRP.

**Approved by.** Founder. **Date.** 2026-10-11.

**Update 2026-12-08 (K-244b).** The product page's Declarations block now also prints a **Price** row directly after the
MRP row, in token mode, word for word: "Price: ₹4,999 for the first 500 units" (label "Price", value "₹4,999 for the first
500 units"), so a reader or a shopping engine pairs ₹7,999 with MRP and ₹4,999 with the selling price. In full mode (after
the first 500) the row is removed, and the MRP row is then the selling price. The Product offer in JSON-LD carries a
tax-inclusive `UnitPriceSpecification` (`valueAddedTaxIncluded: true`) whose price is swapped with the live price, like
the offer's own. The MRP is never marked up as a list or strikethrough price (no `priceType`, no `ListPrice`). Approved
one by one by the founder, 2026-12-08.
