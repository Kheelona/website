import { beforeEach, describe, expect, it, vi } from "vitest";
import { fakeClient, fakeEnv, firstArg, type RecordedCall } from "./helpers/fake-supabase";
import { TOKEN_AMOUNT_PAISE } from "@/config/site";
import { resetRateLimits } from "@/lib/store/rate-limit";
import { signAddressToken } from "@/lib/store/signing";

/**
 * PHONE FIRST (D077, founder, 2026-12-02), at the three routes it touches: create-order takes the number alone, the
 * address route takes the name and the child's age (and a missing email) after paying, and the browser's confirm reads
 * the email back from the payment before marking the order paid.
 */

let calls: RecordedCall[] = [];
let results: Record<string, { data?: unknown; error?: unknown }> = {};

const storeEnv = vi.hoisted(() => vi.fn());
const createRazorpayOrder = vi.hoisted(() => vi.fn());
const fetchPaymentEmail = vi.hoisted(() => vi.fn());
const markPaid = vi.hoisted(() => vi.fn());
const notifyPaid = vi.hoisted(() => vi.fn());
const sendLateAck = vi.hoisted(() => vi.fn());

vi.mock("@/lib/store/env", () => ({ storeEnv, storeReady: () => Boolean(storeEnv()) }));
vi.mock("@/lib/store/db", () => ({ db: () => fakeClient(results, calls) }));
vi.mock("@/lib/store/razorpay", async (real) => ({
  ...(await real<typeof import("@/lib/store/razorpay")>()),
  createRazorpayOrder,
  fetchPaymentEmail,
  verifyCheckoutSignature: () => true,
  verifyWebhookSignature: () => true,
}));
vi.mock("@/lib/store/fulfil", () => ({ markPaid, notifyPaid, sendLateAck, markRefunded: vi.fn(), markFailed: vi.fn(), alertNotPayable: vi.fn() }));

const createOrder = (await import("@/app/api/preorder/create-order/route")).POST;
const saveAddress = (await import("@/app/api/preorder/address/route")).POST;
const confirm = (await import("@/app/api/preorder/confirm/route")).POST;
const webhook = (await import("@/app/api/razorpay/webhook/route")).POST;

const post = (handler: (r: Request) => Promise<Response>, path: string, body: unknown) =>
  handler(
    new Request(`https://store.kheelona.com${path}`, {
      method: "POST",
      headers: { "content-type": "application/json", "x-forwarded-for": "9.9.9.9" },
      body: JSON.stringify(body),
    }),
  );

beforeEach(() => {
  vi.clearAllMocks();
  resetRateLimits();
  calls = [];
  results = {
    "preorders.insert": { data: { id: 1, order_ref: "KH-A2B3-C4D5" }, error: null },
    "preorders.update": { data: { order_ref: "KH-A2B3-C4D5" }, error: null },
  };
  storeEnv.mockReturnValue(fakeEnv);
  createRazorpayOrder.mockResolvedValue({ id: "order_abc", amount: TOKEN_AMOUNT_PAISE, currency: "INR", status: "created" });
});

describe("create-order takes the WhatsApp number alone", () => {
  it("creates the order from the number, the other columns empty, terms recorded with their time", async () => {
    const response = await post(createOrder, "/api/preorder/create-order", { phone: "+91 91875 46483", tier: "launch" });
    expect(response.status).toBe(200);
    const row = firstArg(calls, "preorders", "insert")!;
    expect(row).toMatchObject({ phone: "9187546483", parent_name: "", email: "", child_age: "", wa_consent: true, amount_paise: TOKEN_AMOUNT_PAISE });
    expect(typeof row.terms_accepted_at).toBe("string");
  });

  it("prefills Razorpay with the number only, so its window asks the email", async () => {
    const body = (await (await post(createOrder, "/api/preorder/create-order", { phone: "9187546483", tier: "launch" })).json()) as {
      prefill: Record<string, unknown>;
    };
    expect(body.prefill).toEqual({ contact: "9187546483" });
  });

  it("refuses a bad number with the phone message, and creates nothing", async () => {
    const response = await post(createOrder, "/api/preorder/create-order", { phone: "12345", tier: "launch" });
    expect(response.status).toBe(422);
    expect(((await response.json()) as { errors: Record<string, string> }).errors).toEqual({
      phone: "We need a 10 digit Indian mobile number, the one you use on WhatsApp.",
    });
    expect(calls.some((c) => c.method === "insert")).toBe(false);
  });

  it("a half-filled old form (an email but no name) is checked as the old form and refused", async () => {
    const response = await post(createOrder, "/api/preorder/create-order", { phone: "9187546483", email: "p@example.com", tier: "launch" });
    expect(response.status).toBe(422);
  });
});

describe("the address route takes the details after paying", () => {
  const token = signAddressToken(fakeEnv.signingSecret, "KH-A2B3-C4D5", Date.now() + 60_000);
  const address = { line1: "12 Test Road", line2: "", city: "Bengaluru", state: "Karnataka", pincode: "560076" };

  it("saves the name and the child's age with the address", async () => {
    const response = await post(saveAddress, "/api/preorder/address", {
      orderRef: "KH-A2B3-C4D5", token, parentName: " Priya Menon ", childAge: "4", ...address,
    });
    expect(response.status).toBe(200);
    expect(firstArg(calls, "preorders", "update")).toMatchObject({ parent_name: "Priya Menon", child_age: "4", address });
  });

  it("refuses details without a name or an age, with the field messages", async () => {
    const response = await post(saveAddress, "/api/preorder/address", { orderRef: "KH-A2B3-C4D5", token, parentName: "", childAge: "", ...address });
    expect(response.status).toBe(422);
    const { errors } = (await response.json()) as { errors: Record<string, string> };
    expect(Object.keys(errors).sort()).toEqual(["childAge", "parentName"]);
  });

  it("an address alone (a page from before D077) is saved exactly as before", async () => {
    const response = await post(saveAddress, "/api/preorder/address", { orderRef: "KH-A2B3-C4D5", token, ...address });
    expect(response.status).toBe(200);
    expect(firstArg(calls, "preorders", "update")).toEqual({ address });
  });

  it("writes an email only to an order that has none, and sends the confirmation it never had", async () => {
    results["preorders.update"] = { data: { order_ref: "KH-A2B3-C4D5", status: "paid", email: "priya@example.com" }, error: null };
    await post(saveAddress, "/api/preorder/address", {
      orderRef: "KH-A2B3-C4D5", token, parentName: "Priya", childAge: "4", email: "Priya@Example.com", ...address,
    });
    const emailUpdate = calls.findIndex((c) => c.method === "update" && (c.args[0] as Record<string, unknown>).email);
    expect(calls[emailUpdate].args[0]).toEqual({ email: "priya@example.com" });
    expect(calls.slice(emailUpdate + 1, emailUpdate + 3).map((c) => c.args)).toEqual([["order_ref", "KH-A2B3-C4D5"], ["email", ""]]);
    expect(sendLateAck).toHaveBeenCalledTimes(1);
  });
});

describe("the browser's confirm reads the email from the payment", () => {
  const paid = { razorpayOrderId: "order_abc", razorpayPaymentId: "pay_ABC123xyz", razorpaySignature: "a".repeat(64) };

  it("passes the payment's email to markPaid, then notifies", async () => {
    fetchPaymentEmail.mockResolvedValue("priya@example.com");
    markPaid.mockResolvedValue({ outcome: "paid", order: { order_ref: "KH-A2B3-C4D5" } });
    expect((await post(confirm, "/api/preorder/confirm", paid)).status).toBe(200);
    expect(fetchPaymentEmail).toHaveBeenCalledWith(fakeEnv, "pay_ABC123xyz");
    expect(markPaid).toHaveBeenCalledWith(fakeEnv, { rzpOrderId: "order_abc", paymentId: "pay_ABC123xyz", email: "priya@example.com" });
    expect(notifyPaid).toHaveBeenCalledTimes(1);
  });

  it("sends the late confirmation when the webhook won without an email", async () => {
    fetchPaymentEmail.mockResolvedValue("priya@example.com");
    markPaid.mockResolvedValue({ outcome: "already", late: { order_ref: "KH-A2B3-C4D5", email: "priya@example.com" } });
    await post(confirm, "/api/preorder/confirm", paid);
    expect(sendLateAck).toHaveBeenCalledTimes(1);
    expect(notifyPaid).not.toHaveBeenCalled();
  });
});

describe("the webhook carries the email Razorpay took", () => {
  const event = (id: string) =>
    new Request("https://store.kheelona.com/api/razorpay/webhook", {
      method: "POST",
      headers: { "x-razorpay-signature": "sig", "x-razorpay-event-id": id },
      body: JSON.stringify({
        event: "payment.captured",
        payload: { payment: { entity: { id: "pay_ABC123xyz", order_id: "order_abc", amount: 49_900, email: "priya@example.com" } } },
      }),
    });

  it("hands the payment entity's email to markPaid", async () => {
    markPaid.mockResolvedValue({ outcome: "paid", order: { order_ref: "KH-A2B3-C4D5" } });
    expect((await webhook(event("evt_1"))).status).toBe(200);
    expect(markPaid.mock.calls[0][1]).toMatchObject({ rzpOrderId: "order_abc", email: "priya@example.com" });
    expect(notifyPaid).toHaveBeenCalledTimes(1);
  });

  it("sends the late confirmation when the browser path won without an email", async () => {
    markPaid.mockResolvedValue({ outcome: "already", late: { order_ref: "KH-A2B3-C4D5", email: "priya@example.com" } });
    expect((await webhook(event("evt_2"))).status).toBe(200);
    expect(sendLateAck).toHaveBeenCalledTimes(1);
    expect(notifyPaid).not.toHaveBeenCalled();
  });
});
