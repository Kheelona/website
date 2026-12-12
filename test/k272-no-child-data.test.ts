import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { openAiCapiPayload } from "@/lib/ads/openai-capi";
import type { PreorderRow } from "@/lib/store/db";
import { purchasePayload } from "@/lib/store/meta-capi";
import { purchaseConfirmedEvent } from "@/lib/store/posthog-server";
import { isTestOrStory, listFiles, readRepoFile } from "./e2e/support/repo";

/**
 * K-272 (D081; spec section 6, acceptance 8): the child's age and the delivery address never reach an ad platform or an
 * analytics tool. The details step asks for both on /thanks, after the payment, and nothing that leaves the building may carry
 * them. Two proofs, neither computed by the code under test.
 *
 * 1. The server payloads, built from an order whose child's age and address hold sentinels: Meta's Conversions API body,
 *    OpenAI's Conversions API body and PostHog's `purchase_confirmed` event, for a complete order and for a phone-first
 *    one (no email, no name yet). A sentinel in any serialised payload fails.
 * 2. The source: nothing under src/lib/tracking, src/lib/ads (shipped code), meta-capi.ts, posthog-server.ts or the funnel's
 *    analytics.ts so much as names the age (`child_age`, `childAge`), so no later edit can add it to a payload unseen.
 * The browser side (what the phone step and the details step send through track(), the Pixel and PostHog) is held in
 * test/k272-phone-step.test.tsx and test/k272-details-step.test.tsx, with the same kind of sentinel.
 */

const AGE = "AGE_SENTINEL_q7x";
const ADDRESS = "ADDR_SENTINEL_k2m";
const sha = (value: string) => createHash("sha256").update(value).digest("hex");

function order(over: Partial<PreorderRow> = {}): PreorderRow {
  return {
    id: 1,
    order_ref: "KH-A2B3-C4D5",
    tier: "launch",
    amount_paise: 49_900,
    status: "paid",
    parent_name: "Priya Menon",
    phone: "9876543210",
    email: "priya@example.com",
    child_age: AGE,
    wa_consent: true,
    terms_accepted_at: "2026-12-12T10:00:00.000Z",
    address: { line1: `${ADDRESS} line one`, line2: `${ADDRESS} landmark`, city: `${ADDRESS} city`, state: "Karnataka", pincode: "560076" },
    rzp_order_id: "order_x",
    rzp_payment_id: "pay_x",
    balance_status: "due",
    utm: null,
    fb_attrib: { fbp: "fb.1.123.456", ip: "203.0.113.9", ua: "Mozilla/5.0" },
    ph_distinct_id: "0199-device",
    created_at: "2026-12-12T09:00:00.000Z",
    paid_at: "2026-12-12T10:00:00.000Z",
    ...over,
  } as PreorderRow;
}

const phoneFirst = () => order({ parent_name: "", email: "" });

describe("no payload leaving the server carries the child's age or the address", () => {
  const payloads: [string, () => unknown][] = [
    ["Meta Conversions API, a complete order", () => purchasePayload(order(), "TOKEN")],
    ["Meta Conversions API, a phone-first order", () => purchasePayload(phoneFirst(), "TOKEN")],
    ["OpenAI Conversions API, a complete order", () => openAiCapiPayload(order())],
    ["OpenAI Conversions API, a phone-first order", () => openAiCapiPayload(phoneFirst())],
    ["PostHog purchase_confirmed, a complete order", () => purchaseConfirmedEvent(order())],
    ["PostHog purchase_confirmed, a phone-first order", () => purchaseConfirmedEvent(phoneFirst())],
  ];

  it.each(payloads)("%s", (_name, build) => {
    const body = JSON.stringify(build());
    expect(body).not.toContain(AGE);
    expect(body).not.toContain(ADDRESS);
    expect(body).not.toMatch(/Karnataka|560076|line one|landmark/);
    expect(body).not.toMatch(/child_age|childAge|"address"/);
  });

  it("a phone-first order still reports: the phone is hashed and sent, the email and the first name (not given yet) are simply absent", () => {
    const meta = purchasePayload(phoneFirst(), "TOKEN").data[0].user_data as Record<string, unknown>;
    expect(Object.keys(meta)).toEqual(expect.arrayContaining(["ph", "fbp"]));
    expect(meta).not.toHaveProperty("em");
    expect(meta).not.toHaveProperty("fn");
    const openai = openAiCapiPayload(phoneFirst());
    const user = JSON.stringify(openai);
    expect(user).toContain(sha("9876543210")); // as stored, as it always was
    expect(user).not.toContain(sha("priya@example.com"));
  });

  it("a complete order sends the hashed email and first name as before, and nothing from the details step besides", () => {
    const meta = purchasePayload(order(), "TOKEN").data[0].user_data as Record<string, unknown>;
    expect(meta.em).toBe(sha("priya@example.com"));
    expect(meta.fn).toBe(sha("priya"));
    expect(Object.keys(meta).sort()).toEqual(["client_ip_address", "client_user_agent", "em", "fbp", "fn", "ph"].filter((key) => key in meta).sort());
  });
});

describe("no tracking source so much as names the child's age", () => {
  const FILES = [
    ...listFiles(["src/lib/tracking", "src/lib/ads"]).filter((path) => /\.(ts|tsx)$/.test(path) && !isTestOrStory(path)),
    "src/lib/store/meta-capi.ts",
    "src/lib/store/posthog-server.ts",
    "src/features/preorder/lib/analytics.ts",
  ];

  it("reads at least the tracking modules it names", () => {
    expect(FILES.length).toBeGreaterThan(10);
    expect(FILES).toContain("src/lib/tracking/track.ts");
    expect(FILES).toContain("src/lib/ads/openai-capi.ts");
  });

  it.each(FILES)("%s never names child_age or childAge", (path) => {
    expect(readRepoFile(path)).not.toMatch(/child_?[aA]ge/);
  });
});
