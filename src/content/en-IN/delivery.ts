/**
 * The one delivery value for new orders (D023), rendered wherever a delivery line appears: the
 * `{delivery}` token, trust items, the offer card and the sticky bar. Never an arrival date or a
 * transit time (D022's guardrail). Since the founder's instruction of 12 December 2026 (D082) it
 * names no date at all: the 15 December 2026 start date of D068 is retired, and no schema date
 * (Product `availabilityStarts`, the feed's `availability_date`) stands behind it any more.
 */
export const DELIVERY_TEXT = "Lot 1 deliveries will start soon";
