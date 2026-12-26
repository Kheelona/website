/**
 * The value the Meta Pixel and Meta's Conversions API get for a checkout or a purchase (D114, the founder, 2026-12-26).
 *
 * Meta's ad delivery reads `value` as what the product costs, so a ₹499 reservation sent as ₹499 had Meta and Instagram
 * finding people for a ₹500 toy. Meta therefore gets THE TOY'S FULL PRICE FOR THE ORDER, as ViewContent already did:
 * ₹4,999 for a ₹499 reservation, ₹7,999 for a full-price order. Every other tool (GA4, PostHog, OpenAI Ads) and every
 * money flow (Razorpay, emails, receipts) keeps the amount actually collected.
 *
 * Pure, no Node and no DOM import, so the browser event (src/features/preorder/lib/analytics.ts) and the server event
 * (src/lib/store/meta-capi.ts) compute the SAME number from the same order, and Meta's de-duplication (same event name,
 * same event id) never sees two values for one conversion.
 *
 * The rule is the order's own balance rule (src/app/store/thanks/page.tsx, create-order's `balance_status`): a full-price
 * order owes nothing more, any other order owes the launch price less what it paid, never less than nothing. So the
 * toy's price for the order is the larger of the amount collected and LAUNCH_AMOUNT_PAISE: a launch reservation
 * (₹499) → ₹4,999, a full-price order (₹7,999) → ₹7,999, an event reservation (e.g. ₹99) → ₹4,999. No amount is typed
 * here; both come from the checkout's own constants and the server-quoted amount.
 *
 * Reading rule: from the day this ships, Meta's purchase value and ROAS count ₹4,999 where ₹499 was collected, and
 * refunds are not reported. Never compare Meta's value before and after that day; judge ads by cost per reservation.
 */
import { LAUNCH_AMOUNT_PAISE } from "@/config/site";

/** The toy's full price for an order, in paise, from the amount the server quoted for it (paise). Meta takes rupees:
 *  callers divide by 100, as they do for every other tool. */
export function metaValuePaise(collectedPaise: number): number {
  return Math.max(collectedPaise, LAUNCH_AMOUNT_PAISE);
}
