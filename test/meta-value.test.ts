import { beforeEach, describe, expect, it } from "vitest";
import { FULL_AMOUNT_PAISE, LAUNCH_AMOUNT_PAISE, TOKEN_AMOUNT_PAISE } from "@/config/site";
import { preorderAnalytics } from "@/features/preorder/lib/analytics";
import { openAiCapiPayload } from "@/lib/ads/openai-capi";
import { metaValuePaise } from "@/lib/ads/meta-value";
import { metaProduct } from "@/lib/ads/meta-product";
import { purchaseEventId } from "@/lib/fbq";
import { registerPostHog, resetPostHogForTests } from "@/lib/posthog";
import type { PreorderRow } from "@/lib/store/db";
import { purchasePayload } from "@/lib/store/meta-capi";
import { purchaseConfirmedEvent } from "@/lib/store/posthog-server";

/* D114 (the founder, 2026-12-26): for ONE order, Meta's checkout and purchase value is the toy's full price for the order,
 * from the browser and the server alike under the same event id, while GA4, PostHog (browser and server) and OpenAI Ads
 * (pixel and Conversions API) keep the amount collected. Every number here is a business fact: a ₹499 reservation is worth
 * ₹4,999 to Meta and ₹499 to everyone else. */

type Call = [string, Record<string, unknown> | undefined];
let gtag: Call[];
let fbq: unknown[][];
let ph: Call[];
let oaiq: unknown[][];

beforeEach(() => {
  gtag = [];
  fbq = [];
  ph = [];
  oaiq = [];
  resetPostHogForTests();
  (window as unknown as { gtag: (...a: unknown[]) => void }).gtag = (...a: unknown[]) => {
    if (a[0] === "event") gtag.push([a[1] as string, a[2] as Record<string, unknown>]);
  };
  window.fbq = (...a: unknown[]) => fbq.push(a);
  (window as unknown as { oaiq: (...a: unknown[]) => void }).oaiq = (...a: unknown[]) => oaiq.push(a);
  registerPostHog({
    capture: (e, p) => {
      ph.push([e, p]);
    },
    startSessionRecording: () => {},
    stopSessionRecording: () => {},
    get_distinct_id: () => "d",
  });
});

function row(tier: string, amountPaise: number): PreorderRow {
  return {
    id: 1,
    order_ref: "KH-META-D114",
    tier,
    amount_paise: amountPaise,
    status: "paid",
    parent_name: "Test Parent",
    phone: "+919187546483",
    email: "parent@example.com",
    child_age: "4",
    wa_consent: true,
    terms_accepted_at: null,
    address: null,
    rzp_order_id: "order_x",
    rzp_payment_id: "pay_x",
    balance_status: tier === "full" ? "none" : "due",
    utm: null,
    fb_attrib: null,
    created_at: "2026-12-26T00:00:00.000Z",
    paid_at: "2026-12-26T10:00:00.000Z",
  } as PreorderRow;
}

const metaEvent = (name: string) => fbq.find((c) => c[1] === name) as [string, string, Record<string, unknown>, { eventID: string } | undefined];
const paramsOf = (calls: Call[], name: string) => calls.find((c) => c[0] === name)?.[1];
const oaiqData = (type: string) => (oaiq.find((c) => c[1] === type)?.[2] ?? {}) as { amount?: number };

describe("metaValuePaise: the toy's full price for the order, from the checkout's own constants", () => {
  it("is the launch price for a ₹499 reservation, the full price for a full-price order, and the launch price for an event reservation", () => {
    expect(metaValuePaise(TOKEN_AMOUNT_PAISE)).toBe(LAUNCH_AMOUNT_PAISE);
    expect(metaValuePaise(FULL_AMOUNT_PAISE)).toBe(FULL_AMOUNT_PAISE);
    expect(metaValuePaise(9_900)).toBe(LAUNCH_AMOUNT_PAISE);
    expect([LAUNCH_AMOUNT_PAISE / 100, FULL_AMOUNT_PAISE / 100]).toEqual([4999, 7999]);
  });
});

describe("one ₹499 launch reservation: Meta 4999, every other tool 499", () => {
  const ref = "KH-META-D114";

  it("checkout: Meta InitiateCheckout 4999; GA4 and PostHog begin_checkout 499; OpenAI checkout_started 49900 paise", () => {
    preorderAnalytics.beginCheckout(TOKEN_AMOUNT_PAISE, "launch");
    expect(metaEvent("InitiateCheckout")[2]).toEqual({ currency: "INR", value: 4999, content_category: "launch", ...metaProduct() });
    expect(metaEvent("InitiateCheckout")[3]).toBeUndefined();
    expect(paramsOf(gtag, "begin_checkout")).toEqual({ currency: "INR", value: 499, tier: "launch" });
    expect(paramsOf(ph, "begin_checkout")).toEqual({ currency: "INR", value: 499, tier: "launch" });
    expect(oaiqData("checkout_started").amount).toBe(49_900);
  });

  it("purchase: Meta Purchase 4999 with eventID purchase_<ref>; GA4 and PostHog purchase 499; OpenAI order_created 49900", () => {
    preorderAnalytics.purchase(ref, TOKEN_AMOUNT_PAISE, "launch");
    const [, , params, options] = metaEvent("Purchase");
    expect(params).toEqual({ currency: "INR", value: 4999, content_category: "launch", order_id: ref, ...metaProduct() });
    expect(options).toEqual({ eventID: purchaseEventId(ref) });
    expect(paramsOf(gtag, "purchase")).toEqual({ transaction_id: ref, currency: "INR", value: 499, tier: "launch" });
    expect(paramsOf(ph, "purchase")).toEqual({ transaction_id: ref, currency: "INR", value: 499, tier: "launch" });
    expect(oaiqData("order_created").amount).toBe(49_900);
  });

  it("server: the Conversions API Purchase sends the browser's value under the browser's event id; PostHog and OpenAI keep 499", () => {
    preorderAnalytics.purchase(ref, TOKEN_AMOUNT_PAISE, "launch");
    const browser = metaEvent("Purchase");
    const server = purchasePayload(row("launch", TOKEN_AMOUNT_PAISE), "TOKEN").data[0];
    expect(server.event_name).toBe("Purchase");
    expect(server.event_id).toBe(browser[3]!.eventID);
    expect((server.custom_data as Record<string, unknown>).value).toBe(browser[2].value);
    expect((server.custom_data as Record<string, unknown>).value).toBe(4999);
    expect(purchaseConfirmedEvent(row("launch", TOKEN_AMOUNT_PAISE)).properties.value).toBe(499);
    expect(openAiCapiPayload(row("launch", TOKEN_AMOUNT_PAISE)).events[0].data.amount).toBe(49_900);
  });
});

describe("the other tiers follow the same rule", () => {
  it.each([
    ["a full-price order", "full", FULL_AMOUNT_PAISE, 7999, 7999],
    ["an event reservation (₹99)", "expo-test", 9_900, 4999, 99],
  ] as const)("%s: Meta %s and the others the amount collected, browser and server alike", (_name, tier, paise, meta, collected) => {
    preorderAnalytics.beginCheckout(paise, tier);
    preorderAnalytics.purchase("KH-META-TIER", paise, tier);
    expect(metaEvent("InitiateCheckout")[2].value).toBe(meta);
    expect(metaEvent("Purchase")[2].value).toBe(meta);
    expect((purchasePayload(row(tier, paise), "TOKEN").data[0].custom_data as Record<string, unknown>).value).toBe(meta);
    expect(paramsOf(gtag, "purchase")?.value).toBe(collected);
    expect(paramsOf(ph, "purchase")?.value).toBe(collected);
    expect(purchaseConfirmedEvent(row(tier, paise)).properties.value).toBe(collected);
  });
});
