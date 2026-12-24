/**
 * The one delivery value for new orders (D023), rendered wherever a delivery line appears: the
 * `{delivery}` token, trust items, the offer card and the sticky bar. Since the founder's instruction
 * of 24 December 2026 (D111: one delivery date everywhere, 21 February 2027) it names that date,
 * the same one kheelona.com and the legal pages already print (D107). The no-date line of D082 is
 * retired; no schema date (Product `availabilityStarts`, the feed's `availability_date`) stands
 * behind it.
 */
export const DELIVERY_TEXT = "Lot 1 arrives before 21 February 2027";
