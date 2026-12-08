import { beforeEach, describe, expect, it, vi } from "vitest";
import { fakeClient, fakeEnv, firstArg, type RecordedCall } from "./helpers/fake-supabase";
import { TOKEN_AMOUNT_PAISE } from "@/config/site";
import { resetRateLimits } from "@/lib/store/rate-limit";
import { normaliseEmail } from "@/features/preorder/lib/validate";

/**
 * D078 (K-240): the route is NOT changed. The form now sends an address already cleaned (normaliseEmail), the route's own
 * `trim().toLowerCase()` leaves it as it is, and `validateContact`'s acceptance rule is the one it always was, so every
 * address the form lets through is a 200 and is stored exactly as sent. A value that did not come through the form (a
 * trailing dot, a space inside) is still refused, now with the same line the form would have shown. The real POST handler
 * with the fake database and a fake Razorpay, set up as src/app/api/preorder/create-order/route.test.ts does it, which
 * stays untouched. Every expectation is a literal written from output/2026-W47/engineering/K240-spec.md.
 */

let calls: RecordedCall[] = [];
let results: Record<string, { data?: unknown; error?: unknown; count?: number }> = {};

const storeEnv = vi.hoisted(() => vi.fn());
const createRazorpayOrder = vi.hoisted(() => vi.fn());

vi.mock("@/lib/store/env", () => ({ storeEnv, storeReady: () => Boolean(storeEnv()) }));
vi.mock("@/lib/store/razorpay", () => ({ createRazorpayOrder }));
vi.mock("@/lib/store/db", () => ({ db: () => fakeClient(results, calls) }));

const { POST } = await import("@/app/api/preorder/create-order/route");

const CHECK = "Please check your email address. It should look like name@gmail.com.";
const SPACE = "Please remove the space from your email address.";

const goodBody = {
  parentName: "Priya Menon",
  phone: "+91 91875 46483",
  childAge: "3",
  accepted: true,
};

function post(body: unknown, ip = "1.2.3.4") {
  return POST(
    new Request("https://store.kheelona.com/api/preorder/create-order", {
      method: "POST",
      headers: { "content-type": "application/json", "x-forwarded-for": ip },
      body: JSON.stringify(body),
    }),
  );
}

const inserted = () => firstArg(calls, "preorders", "insert");

/** What the form sends for what a parent typed (literals from the spec's table), and what must be stored. */
const NORMALISED: ReadonlyArray<readonly [string, string]> = [
  ["priya@example.com", "priya@example.com"],
  ["priya@example.co.in", "priya@example.co.in"],
  ["priya+khelu@mail.co.in", "priya+khelu@mail.co.in"],
  ["priya-menon_2@sub.my-domain.in", "priya-menon_2@sub.my-domain.in"],
];

/** Raw values the form is given by a phone, with the address the form sends for each. */
const TYPED: ReadonlyArray<readonly [string, string]> = [
  ["  priya@example.com ", "priya@example.com"],
  ["\u200Bpriya@example.com", "priya@example.com"],
  ["\u202Apriya@example.com\u202C", "priya@example.com"],
  ["\uFEFFpriya@example.com", "priya@example.com"],
  ["priya @example.com", "priya@example.com"],
  ["priya@ example.com", "priya@example.com"],
  ["priya@example. com", "priya@example.com"],
  ["priya@example .co.in", "priya@example.co.in"],
  ["priya@example.com.", "priya@example.com"],
  ["Priya@Example.COM", "priya@example.com"],
  ["priya+khelu@mail.co.in", "priya+khelu@mail.co.in"],
  ["priya-menon_2@sub.my-domain.in", "priya-menon_2@sub.my-domain.in"],
];

describe("POST /api/preorder/create-order, the email the form sends (D078)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    resetRateLimits();
    calls = [];
    results = {
      "preorders.insert": { data: { id: 1, order_ref: "KH-A2B3-C4D5" }, error: null },
      "preorders.update": { data: null, error: null },
    };
    storeEnv.mockReturnValue(fakeEnv);
    createRazorpayOrder.mockResolvedValue({ id: "order_abc", amount: TOKEN_AMOUNT_PAISE, currency: "INR", status: "created" });
  });

  it.each(NORMALISED)("takes %s: 200, stored as %s, and handed to Razorpay as the prefill", async (sent, stored) => {
    const response = await post({ ...goodBody, email: sent });
    expect(response.status).toBe(200);
    expect(inserted()).toMatchObject({ email: stored });
    expect(((await response.json()) as { prefill: { email: string } }).prefill.email).toBe(stored);
    expect(createRazorpayOrder).toHaveBeenCalledTimes(1);
  });

  it.each(TYPED)("%j, cleaned by the form: 200, and the stored email is %s", async (typed, expected) => {
    const sent = normaliseEmail(typed);
    expect(sent).toBe(expected);
    const response = await post({ ...goodBody, email: sent });
    expect(response.status).toBe(200);
    expect(inserted()).toMatchObject({ email: expected });
  });

  it("a request carries nothing but the cleaned address into the table: the same row as before for the same contact", async () => {
    await post({ ...goodBody, email: "priya@example.com" });
    expect(inserted()).toMatchObject({
      parent_name: "Priya Menon",
      phone: "9187546483",
      email: "priya@example.com",
      child_age: "3",
      tier: "launch",
      amount_paise: TOKEN_AMOUNT_PAISE,
    });
  });
});

describe("POST /api/preorder/create-order, a value that did not come through the form (the server is unchanged)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    resetRateLimits();
    calls = [];
    results = {
      "preorders.insert": { data: { id: 1, order_ref: "KH-A2B3-C4D5" }, error: null },
      "preorders.update": { data: null, error: null },
    };
    storeEnv.mockReturnValue(fakeEnv);
    createRazorpayOrder.mockResolvedValue({ id: "order_abc", amount: TOKEN_AMOUNT_PAISE, currency: "INR", status: "created" });
  });

  it.each(["priya@example.com.", "Priya@Example.com.", "priya@example.com ."])(
    "a RAW trailing dot (%j) posted straight to the route is still 422 on the email, and nothing is written",
    async (raw) => {
      const response = await post({ ...goodBody, email: raw });
      expect(response.status).toBe(422);
      const body = (await response.json()) as { error: string; errors: Record<string, string> };
      expect(body.error).toBe("invalid");
      expect(Object.keys(body.errors)).toEqual(["email"]);
      expect(calls.some((c) => c.method === "insert")).toBe(false);
      expect(createRazorpayOrder).not.toHaveBeenCalled();
    },
  );

  it("tells such a request the same thing it would tell the form: the check line for a trailing dot, the space line for a space inside", async () => {
    const dot = (await (await post({ ...goodBody, email: "priya@example.com." }, "2.2.2.2")).json()) as { errors: { email: string } };
    expect(dot.errors.email).toBe(CHECK);
    const space = (await (await post({ ...goodBody, email: "priya @example.com" }, "3.3.3.3")).json()) as { errors: { email: string } };
    expect(space.errors.email).toBe(SPACE);
  });

  it("an empty email is 422 with the unchanged line", async () => {
    const response = await post({ ...goodBody, email: "   " });
    expect(response.status).toBe(422);
    expect(((await response.json()) as { errors: { email: string } }).errors.email).toBe(
      "We need an email address, so we can send your confirmation.",
    );
  });

  it("still takes padding and capitals as it always did (its own trim and lower-case)", async () => {
    const response = await post({ ...goodBody, email: "  PRIYA@Example.com " });
    expect(response.status).toBe(200);
    expect(inserted()).toMatchObject({ email: "priya@example.com" });
  });
});
