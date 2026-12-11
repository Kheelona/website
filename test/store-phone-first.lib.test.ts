import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fakeEnv, type RecordedCall } from "./helpers/fake-supabase";
import type { StoreEnv } from "@/lib/store/env";
import type { PreorderRow } from "@/lib/store/db";

/**
 * PHONE FIRST (D077, founder, 2026-12-02): the store asks only the WhatsApp number before the payment, Razorpay's window
 * asks the email, and the name and the child's age come after paying, with the address.
 *
 * The money path is unchanged; what is new is where the email comes from. These pin that: the email is read back from
 * the payment and written only to an order that has none, the confirmation is never sent to an empty address, and a
 * confirmation skipped for want of an email is sent exactly once when the email arrives.
 *
 * K-272 (D081, the founder's 11 December flow) amends the first line: the store asks the number AND the live tick, and the
 * founder had Razorpay's "Collect email from customers" switched off, so the email is normally asked on /thanks; the code
 * stays tolerant of a payment that carries one, which is what the cases below prove.
 */

/* A fake Supabase whose answers are queued per `table.operation`, so a function that UPDATEs twice can be told two
   different things. A key holding one answer gives it every time. */
type Answer = { data?: unknown; error?: unknown };
let answers: Record<string, Answer | Answer[]> = {};
let calls: RecordedCall[] = [];
function client() {
  return {
    from(table: string) {
      let operation = "";
      const proxy: unknown = new Proxy(
        {},
        {
          get(_t, property: string) {
            if (property === "then") {
              const queued = answers[`${table}.${operation}`];
              const answer = Array.isArray(queued) ? (queued.shift() ?? { data: null, error: null }) : (queued ?? { data: null, error: null });
              const promise = Promise.resolve(answer);
              return promise.then.bind(promise);
            }
            return (...args: unknown[]) => {
              if (!operation && ["insert", "update", "select", "delete", "upsert"].includes(property)) operation = property;
              calls.push({ table, method: property, args });
              return proxy;
            };
          },
        },
      );
      return proxy;
    },
  };
}
/** The `.eq(column, value)` filters of the n-th UPDATE, in order. */
function updateFilters(n: number): [string, unknown][] {
  let seen = -1;
  const out: [string, unknown][] = [];
  for (const call of calls) {
    if (call.method === "update") seen += 1;
    else if (seen === n && call.method === "eq") out.push(call.args as [string, unknown]);
    else if (seen > n) break;
  }
  return out;
}
const updates = () => calls.filter((c) => c.method === "update").map((c) => c.args[0] as Record<string, unknown>);

const sendEmail = vi.hoisted(() => vi.fn(async () => ({ sent: true })));
const reportPurchaseToMeta = vi.hoisted(() => vi.fn(async () => undefined));
const reportPurchaseToPostHog = vi.hoisted(() => vi.fn(async () => undefined));
vi.mock("@/lib/store/db", () => ({ db: () => client() }));
vi.mock("@/lib/email/send", () => ({ sendEmail }));
vi.mock("@/lib/store/meta-capi", () => ({ reportPurchaseToMeta }));
vi.mock("@/lib/store/posthog-server", () => ({ reportPurchaseToPostHog, reportRefundToPostHog: vi.fn() }));

const { markPaid, notifyPaid, sendLateAck } = await import("@/lib/store/fulfil");
const { paymentEmail, fetchPaymentEmail } = await import("@/lib/store/razorpay");
const { preorderAckEmail, internalAlertEmail } = await import("@/lib/email/templates");
const { validatePhoneStart, validateDetails } = await import("@/features/preorder/lib/validate");

const env = fakeEnv as unknown as StoreEnv;
/** A paid phone-first order as the row is right after payment: no name, no age, maybe no email yet. */
function row(over: Partial<PreorderRow> = {}): PreorderRow {
  return {
    order_ref: "KH-A2B3-C4D5",
    tier: "launch",
    amount_paise: 49_900,
    status: "paid",
    parent_name: "",
    phone: "9187546483",
    email: "",
    child_age: "",
    address: null,
    utm: null,
    created_at: "2026-12-02T08:00:00+00:00",
    ...over,
  } as PreorderRow;
}

beforeEach(() => {
  vi.clearAllMocks();
  answers = {};
  calls = [];
});

describe("validation, phone first (D077, D081)", () => {
  it("asks only for a mobile number and the tick before paying", () => {
    expect(validatePhoneStart({ phone: "+91 91875 46483", accepted: true })).toEqual({});
    expect(validatePhoneStart({ phone: "12345", accepted: true }).phone).toMatch(/10 digit Indian mobile number/);
  });

  it("asks the name and the age after paying, and the email only when told it is needed", () => {
    expect(validateDetails({ parentName: "Priya", childAge: "4", email: "" }, false)).toEqual({});
    const missing = validateDetails({ parentName: "", childAge: "", email: "" }, true);
    expect(Object.keys(missing).sort()).toEqual(["childAge", "email", "parentName"]);
    expect(validateDetails({ parentName: "Priya", childAge: "4", email: "not-an-email" }, false).email).toBeDefined();
  });
});

describe("the email from the payment", () => {
  it("cleans what Razorpay hands over, and refuses its placeholder", () => {
    expect(paymentEmail("  Priya@Example.COM ")).toBe("priya@example.com");
    expect(paymentEmail("void@razorpay.com")).toBeNull();
    expect(paymentEmail("")).toBeNull();
    expect(paymentEmail(undefined)).toBeNull();
    expect(paymentEmail("no-at-sign")).toBeNull();
  });

  describe("fetchPaymentEmail", () => {
    afterEach(() => vi.unstubAllGlobals());

    it("reads GET /payments/:id with the key, and returns the email", async () => {
      const fetchMock = vi.fn(async () => new Response(JSON.stringify({ id: "pay_ABC123xyz", email: "priya@example.com" })));
      vi.stubGlobal("fetch", fetchMock);
      expect(await fetchPaymentEmail(env, "pay_ABC123xyz")).toBe("priya@example.com");
      const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
      expect(url).toBe("https://api.razorpay.com/v1/payments/pay_ABC123xyz");
      expect((init.headers as Record<string, string>).authorization).toMatch(/^Basic /);
    });

    it("never asks about an id that is not a payment id", async () => {
      const fetchMock = vi.fn();
      vi.stubGlobal("fetch", fetchMock);
      expect(await fetchPaymentEmail(env, "../orders")).toBeNull();
      expect(fetchMock).not.toHaveBeenCalled();
    });

    it("answers null, never throws, when Razorpay fails or is unreachable", async () => {
      vi.stubGlobal("fetch", vi.fn(async () => new Response("nope", { status: 500 })));
      expect(await fetchPaymentEmail(env, "pay_ABC123xyz")).toBeNull();
      vi.stubGlobal("fetch", vi.fn(async () => { throw new TypeError("network"); }));
      expect(await fetchPaymentEmail(env, "pay_ABC123xyz")).toBeNull();
    });
  });
});

describe("markPaid writes the payment's email to an order that has none", () => {
  it("gives a just-paid order with no email the payment's email, guarded by the empty email", async () => {
    answers = { "preorders.update": [{ data: row() }, { data: null, error: null }] };
    const result = await markPaid(env, { rzpOrderId: "order_abc", paymentId: "pay_1", email: "Priya@Example.com" });
    expect(result).toMatchObject({ outcome: "paid", order: { email: "priya@example.com" } });
    expect(updates()[1]).toEqual({ email: "priya@example.com" });
    expect(updateFilters(1)).toEqual([["order_ref", "KH-A2B3-C4D5"], ["email", ""]]);
  });

  it("never overwrites an email the order already has (an order from the old form)", async () => {
    answers = { "preorders.update": { data: row({ email: "typed@example.com" }) } };
    const result = await markPaid(env, { rzpOrderId: "order_abc", paymentId: "pay_1", email: "other@example.com" });
    expect(result).toMatchObject({ outcome: "paid", order: { email: "typed@example.com" } });
    expect(updates()).toHaveLength(1);
  });

  it("keeps the order paid even when saving the email fails", async () => {
    answers = { "preorders.update": [{ data: row() }, { data: null, error: { message: "boom" } }] };
    const spy = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const result = await markPaid(env, { rzpOrderId: "order_abc", paymentId: "pay_1", email: "priya@example.com" });
    expect(result).toMatchObject({ outcome: "paid", order: { email: "" } });
    spy.mockRestore();
  });

  it("on an already-paid order with no email, fills it once and hands the row back as `late`", async () => {
    answers = {
      "preorders.update": [{ data: null }, { data: row({ email: "priya@example.com" }) }],
      "preorders.select": { data: { status: "paid", amount_paise: 49_900 } },
    };
    const result = await markPaid(env, { rzpOrderId: "order_abc", paymentId: "pay_1", email: "priya@example.com" });
    expect(result).toEqual({ outcome: "already", late: expect.objectContaining({ email: "priya@example.com" }) });
    expect(updateFilters(1)).toEqual([["rzp_order_id", "order_abc"], ["status", "paid"], ["email", ""]]);
  });

  it("an already-paid order that has its email is plain `already`: no second confirmation", async () => {
    answers = {
      "preorders.update": [{ data: null }, { data: null }],
      "preorders.select": { data: { status: "paid", amount_paise: 49_900 } },
    };
    expect(await markPaid(env, { rzpOrderId: "order_abc", paymentId: "pay_1", email: "priya@example.com" })).toEqual({ outcome: "already" });
    expect(await markPaid(env, { rzpOrderId: "order_abc", paymentId: "pay_1" })).toEqual({ outcome: "already" });
  });
});

describe("the confirmation email", () => {
  it("is not sent to an empty address; the team alert and the purchase reports still go", async () => {
    await notifyPaid(env, row());
    expect(sendEmail).toHaveBeenCalledTimes(1);
    expect((sendEmail.mock.calls[0] as unknown as [unknown, { to: string }])[1].to).toBe(fakeEnv.alertEmail);
    expect(reportPurchaseToMeta).toHaveBeenCalledTimes(1);
    expect(reportPurchaseToPostHog).toHaveBeenCalledTimes(1);
  });

  it("goes late, alone, once the email is known: no second alert, no second purchase report", async () => {
    await sendLateAck(env, row({ email: "priya@example.com" }));
    expect(sendEmail).toHaveBeenCalledTimes(1);
    expect((sendEmail.mock.calls[0] as unknown as [unknown, { to: string; html: string }])[1].to).toBe("priya@example.com");
    expect(reportPurchaseToMeta).not.toHaveBeenCalled();
    expect(reportPurchaseToPostHog).not.toHaveBeenCalled();
  });

  it("sendLateAck without an email does nothing", async () => {
    await sendLateAck(env, row());
    expect(sendEmail).not.toHaveBeenCalled();
  });

  it("greets a parent whose name is not asked yet without an empty name", () => {
    const ack = preorderAckEmail({ order: row(), addressUrl: "https://store.kheelona.com/thanks?ref=x&t=y" });
    expect(ack.text).toContain("Thank you. We have your ₹499");
    expect(ack.text).not.toContain("Thank you, .");
    expect(preorderAckEmail({ order: row({ parent_name: "priya menon" }) }).text).toContain("Thank you, Priya.");
  });

  it("names the team alert by the WhatsApp number and says what is not given yet", () => {
    const alert = internalAlertEmail(row());
    expect(alert.subject).toBe("New pre-order KH-A2B3-C4D5: 9187546483, ₹499");
    expect(alert.text).toContain("Parent: not given yet");
    expect(alert.text).toContain("Child's age: not given yet");
    expect(alert.text).toContain("Email: not given yet");
    expect(internalAlertEmail(row({ parent_name: "Priya Menon" })).subject).toBe("New pre-order KH-A2B3-C4D5: Priya Menon, ₹499");
  });
});
