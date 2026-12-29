import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { metaProduct } from "@/lib/ads/meta-product";
import type { PreorderRow } from "@/lib/store/db";
import { purchasePayload } from "@/lib/store/meta-capi";

/* D115 (the founder, 2026-12-26): Meta matches a phone only with its country code in front. An order stores an Indian
 * mobile as ten local digits (`normalisePhone`), so the server's Conversions API Purchase puts 91 in front before the
 * one-way code is made. Anything that is not an Indian mobile is coded from its digits, as before. */

const sha = (value: string) => createHash("sha256").update(value).digest("hex");

function row(phone: string | null | undefined): PreorderRow {
  return {
    id: 1,
    order_ref: "KH-META-D115",
    tier: "launch",
    amount_paise: 49_900,
    status: "paid",
    parent_name: "Test Parent",
    phone: phone as string, // the column is text; the no-phone cases pass less than that on purpose
    email: "parent@example.com",
    child_age: "4",
    wa_consent: true,
    terms_accepted_at: null,
    address: null,
    rzp_order_id: "order_x",
    rzp_payment_id: "pay_x",
    balance_status: "due",
    utm: null,
    ph_distinct_id: null,
    fb_attrib: { fbp: "fb.1.123.456", fbc: "fb.1.123.CLICK", ip: "203.0.113.9", ua: "Mozilla/5.0" },
    created_at: "2026-12-26T00:00:00.000Z",
    paid_at: "2026-12-26T10:00:00.000Z",
  } as PreorderRow;
}

const userData = (phone: string | null | undefined) =>
  purchasePayload(row(phone), "TOKEN").data[0].user_data as Record<string, string>;

/** [as the row holds it or a parent typed it, the ten local digits] */
const INDIAN = [
  ["9187546483", "9187546483"], // the stored shape, and a local number that itself starts with 91
  ["919187546483", "9187546483"],
  ["+919187546483", "9187546483"],
  ["+91 91875 46483", "9187546483"],
  ["09187546483", "9187546483"],
  ["9000000001", "9000000001"],
  ["919000000001", "9000000001"],
  ["+919000000001", "9000000001"],
] as const;

describe("the Conversions API Purchase codes an Indian mobile with 91 in front, once (D115)", () => {
  it.each(INDIAN)("%s", (written, local) => {
    expect(userData(written).ph).toBe(sha(`91${local}`));
  });

  it.each(INDIAN)("%s: the raw number is nowhere in the body, with or without 91", (written, local) => {
    const body = JSON.stringify(purchasePayload(row(written), "TOKEN"));
    expect(body).not.toContain(written);
    expect(body).not.toContain(local); // also covers 91 + local, which contains it
  });
});

describe("anything that is not an Indian mobile is coded as before", () => {
  it.each([
    ["+14155550123", "14155550123"],
    ["+1 (415) 555-0123", "14155550123"],
    ["1234567890", "1234567890"], // ten digits, but no Indian mobile starts with 1
  ])("%s: its own digits, nothing added", (written, digits) => {
    expect(userData(written).ph).toBe(sha(digits));
  });

  it.each([null, undefined, "", "   ", "not given", "+-() "])("%j: no ph at all", (written) => {
    expect(userData(written)).not.toHaveProperty("ph");
  });
});

describe("nothing else in the payload moves", () => {
  it("is exactly this for a stored ten-digit number", () => {
    expect(purchasePayload(row("9187546483"), "TOKEN")).toStrictEqual({
      data: [
        {
          event_name: "Purchase",
          event_time: Date.parse("2026-12-26T10:00:00.000Z") / 1000,
          event_id: "purchase_KH-META-D115",
          action_source: "website",
          event_source_url: "https://store.kheelona.com",
          user_data: {
            em: sha("parent@example.com"),
            ph: sha("919187546483"),
            fn: sha("test"),
            fbp: "fb.1.123.456",
            fbc: "fb.1.123.CLICK",
            client_ip_address: "203.0.113.9",
            client_user_agent: "Mozilla/5.0",
          },
          custom_data: { currency: "INR", value: 4999, order_id: "KH-META-D115", content_category: "launch", ...metaProduct() },
        },
      ],
      access_token: "TOKEN",
    });
  });
});
