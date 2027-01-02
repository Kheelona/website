import { render } from "@testing-library/react";
import { createElement } from "react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { AddToCartTracker } from "@/components/tracking/AddToCartTracker";
import { ViewContentTracker } from "@/components/tracking/ViewContentTracker";
import { LAUNCH_AMOUNT_PAISE, TOKEN_AMOUNT_PAISE } from "@/config/site";
import { preorderAnalytics } from "@/features/preorder/lib/analytics";
import { META_PRODUCT_ID, metaProduct } from "@/lib/ads/meta-product";
import { openAiCapiPayload } from "@/lib/ads/openai-capi";
import { purchaseEventId } from "@/lib/fbq";
import { registerPostHog, resetPostHogForTests } from "@/lib/posthog";
import { trackViewContent } from "@/lib/site-pages/tracking-shell";
import type { PreorderRow } from "@/lib/store/db";
import { purchasePayload } from "@/lib/store/meta-capi";
import { purchaseConfirmedEvent } from "@/lib/store/posthog-server";

/* D118 (the founder, 2026-12-29): every Meta event about the product carries its ID, so a catalogue can match it. One
 * source (src/lib/ads/meta-product.ts) feeds the new AddToCart and the two keys added after the existing ones on the
 * browser InitiateCheckout, the browser Purchase and the Conversions API Purchase's custom_data. Nothing that was already
 * sent moves: same keys, same values, same order, and GA4, PostHog and OpenAI Ads are as they were. ViewContent keeps its
 * own two copies (the tracker and the marketing bundle's trackViewContent); this file ties both to its ID. */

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
  window.sessionStorage.clear();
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

afterEach(() => {
  delete window.fbq;
  window.sessionStorage.clear();
  resetPostHogForTests();
});

const REF = "KH-META-D118";

function row(): PreorderRow {
  return {
    id: 1,
    order_ref: REF,
    tier: "launch",
    amount_paise: TOKEN_AMOUNT_PAISE,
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
    balance_status: "due",
    utm: null,
    fb_attrib: { fbp: "fb.1.123.456", fbc: "fb.1.123.CLICK", ip: "203.0.113.9", ua: "Mozilla/5.0" },
    ph_distinct_id: "device-test",
    created_at: "2026-12-29T00:00:00.000Z",
    paid_at: "2026-12-29T10:00:00.000Z",
  } as PreorderRow;
}

const metaCall = (name: string) => fbq.find((c) => c[1] === name) as [string, string, Record<string, unknown>, { eventID: string } | undefined];

describe("the one source", () => {
  /* The ID is Meta's data, kept as the tag sent it (inventory §4: "keep it as is for parity"). This is the one place it is
     spelled out, so changing it turns this red until the change is a decision. */
  it("is the ID Meta has always had for Kheelu, with the product content type, in that key order", () => {
    expect(META_PRODUCT_ID).toBe("lumi");
    expect(metaProduct()).toEqual({ content_ids: [META_PRODUCT_ID], content_type: "product" });
    expect(Object.keys(metaProduct())).toEqual(["content_ids", "content_type"]);
  });

  it("hands out a new object with a new array every call, and none of it is frozen (Meta's script may edit what it is given)", () => {
    const first = metaProduct();
    const second = metaProduct();
    expect(second).toEqual(first);
    expect(second).not.toBe(first);
    expect(second.content_ids).not.toBe(first.content_ids);
    expect(Object.isFrozen(first)).toBe(false);
    expect(Object.isFrozen(first.content_ids)).toBe(false);
  });

  it("one payload's array can be edited without reaching the next event", () => {
    preorderAnalytics.beginCheckout(TOKEN_AMOUNT_PAISE, "launch");
    (metaCall("InitiateCheckout")[2].content_ids as string[]).push("other");
    preorderAnalytics.purchase(REF, TOKEN_AMOUNT_PAISE, "launch");
    expect(metaCall("Purchase")[2].content_ids).toEqual([META_PRODUCT_ID]);
    expect(purchasePayload(row(), "TOKEN").data[0].custom_data).toMatchObject({ content_ids: [META_PRODUCT_ID] });
    expect(metaProduct().content_ids).toEqual([META_PRODUCT_ID]);
  });
});

describe("ViewContent's two copies carry the same ID and type", () => {
  it("ViewContentTracker (Home and the product page)", () => {
    render(createElement(ViewContentTracker, { valuePaise: LAUNCH_AMOUNT_PAISE }));
    const params = metaCall("ViewContent")[2];
    expect(params.content_ids).toEqual(metaProduct().content_ids);
    expect(params.content_type).toBe(metaProduct().content_type);
  });

  it("trackViewContent (the marketing pages' bundle)", () => {
    trackViewContent(LAUNCH_AMOUNT_PAISE);
    const params = metaCall("ViewContent")[2];
    expect(params.content_ids).toEqual(metaProduct().content_ids);
    expect(params.content_type).toBe(metaProduct().content_type);
  });

  it("AddToCart, from the tracker, carries them too: the same product in all three", () => {
    Object.defineProperty(document, "referrer", { configurable: true, get: () => "https://kheelona.com/" }); // a Pre-order link (D119)
    render(createElement(AddToCartTracker, { valuePaise: LAUNCH_AMOUNT_PAISE }));
    delete (document as unknown as { referrer?: string }).referrer;
    const params = metaCall("AddToCart")[2];
    expect(params.content_ids).toEqual(metaProduct().content_ids);
    expect(params.content_type).toBe(metaProduct().content_type);
  });
});

/* D119 (the founder, 2027-01-02): Meta's reports name the toy as the site does, "Khelu", in every event that names it. */
describe("every Meta event that names the toy says Khelu", () => {
  it("ViewContent's two copies and AddToCart", () => {
    render(createElement(ViewContentTracker, { valuePaise: LAUNCH_AMOUNT_PAISE }));
    trackViewContent(LAUNCH_AMOUNT_PAISE);
    Object.defineProperty(document, "referrer", { configurable: true, get: () => "https://kheelona.com/" });
    render(createElement(AddToCartTracker, { valuePaise: LAUNCH_AMOUNT_PAISE }));
    delete (document as unknown as { referrer?: string }).referrer;
    const named = fbq.filter((call) => "content_name" in ((call[2] ?? {}) as object));
    expect(named.map((call) => [call[1], (call[2] as Record<string, unknown>).content_name])).toEqual([
      ["ViewContent", "Khelu"],
      ["ViewContent", "Khelu"],
      ["AddToCart", "Khelu"],
    ]);
  });
});

describe("InitiateCheckout, Purchase and the Conversions API Purchase: today's payload plus the two keys, after the existing ones", () => {
  it("browser InitiateCheckout", () => {
    preorderAnalytics.beginCheckout(TOKEN_AMOUNT_PAISE, "launch");
    const [track, name, params, options] = metaCall("InitiateCheckout");
    expect([track, name, options]).toEqual(["track", "InitiateCheckout", undefined]);
    expect(params).toEqual({
      currency: "INR",
      value: 4999,
      content_category: "launch",
      content_ids: [META_PRODUCT_ID],
      content_type: "product",
    });
    expect(Object.keys(params)).toEqual(["currency", "value", "content_category", "content_ids", "content_type"]);
  });

  it("browser Purchase, with the same event id as before", () => {
    preorderAnalytics.purchase(REF, TOKEN_AMOUNT_PAISE, "launch");
    const [, , params, options] = metaCall("Purchase");
    expect(params).toEqual({
      currency: "INR",
      value: 4999,
      content_category: "launch",
      order_id: REF,
      content_ids: [META_PRODUCT_ID],
      content_type: "product",
    });
    expect(Object.keys(params)).toEqual(["currency", "value", "content_category", "order_id", "content_ids", "content_type"]);
    expect(options).toEqual({ eventID: purchaseEventId(REF) });
  });

  it("Conversions API Purchase: custom_data is today's plus the two keys; everything else in the event is as it was", () => {
    const payload = purchasePayload(row(), "TOKEN");
    const [event] = payload.data;
    expect(event.custom_data).toEqual({
      currency: "INR",
      value: 4999,
      order_id: REF,
      content_category: "launch",
      content_ids: [META_PRODUCT_ID],
      content_type: "product",
    });
    expect(Object.keys(event.custom_data as object)).toEqual(["currency", "value", "order_id", "content_category", "content_ids", "content_type"]);
    expect(Object.keys(event)).toEqual(["event_name", "event_time", "event_id", "action_source", "event_source_url", "user_data", "custom_data"]);
    expect(event.event_name).toBe("Purchase");
    expect(event.event_id).toBe(purchaseEventId(REF));
    expect(event.action_source).toBe("website");
    expect(event.event_source_url).toBe("https://store.kheelona.com");
    expect(Object.keys(event.user_data as object)).toEqual(["em", "ph", "fn", "fbp", "fbc", "client_ip_address", "client_user_agent"]);
    expect(payload.access_token).toBe("TOKEN");
  });

  it("browser and server say the same product under the same event id", () => {
    preorderAnalytics.purchase(REF, TOKEN_AMOUNT_PAISE, "launch");
    const browser = metaCall("Purchase");
    const [server] = purchasePayload(row(), "TOKEN").data;
    expect(server.event_id).toBe(browser[3]!.eventID);
    const custom = server.custom_data as Record<string, unknown>;
    expect(custom.content_ids).toEqual(browser[2].content_ids);
    expect(custom.content_type).toBe(browser[2].content_type);
    expect(custom.value).toBe(browser[2].value);
  });
});

describe("GA4, PostHog and OpenAI Ads are as they were", () => {
  it("the browser funnel: GA4, PostHog and OpenAI send what they sent, with no product keys", () => {
    preorderAnalytics.beginCheckout(TOKEN_AMOUNT_PAISE, "launch");
    preorderAnalytics.purchase(REF, TOKEN_AMOUNT_PAISE, "launch");
    expect(gtag).toEqual([
      ["begin_checkout", { currency: "INR", value: 499, tier: "launch" }],
      ["purchase", { transaction_id: REF, currency: "INR", value: 499, tier: "launch" }],
    ]);
    expect(ph).toEqual([
      ["begin_checkout", { currency: "INR", value: 499, tier: "launch" }],
      ["purchase", { transaction_id: REF, currency: "INR", value: 499, tier: "launch" }],
    ]);
    expect(oaiq.map((c) => [c[0], c[1]])).toEqual([
      ["measure", "checkout_started"],
      ["measure", "order_created"],
    ]);
    for (const [, , data] of oaiq) {
      expect(Object.keys(data as object)).toEqual(["type", "amount", "currency", "contents"]);
      expect(data).not.toHaveProperty("content_ids");
    }
    expect(oaiq[1][3]).toEqual({ event_id: REF });
  });

  it("the server's other reports: PostHog's purchase_confirmed and OpenAI's order_created carry no product keys", () => {
    const confirmed = purchaseConfirmedEvent(row()).properties;
    expect(confirmed).not.toHaveProperty("content_ids");
    expect(confirmed).not.toHaveProperty("content_type");
    const openAi = openAiCapiPayload(row()).events[0];
    expect(JSON.stringify(openAi)).not.toContain("content_ids");
    expect(JSON.stringify(openAi)).not.toContain("content_type");
  });
});
