import { beforeEach, describe, expect, it, vi } from "vitest";
import { fakeEnv } from "./helpers/fake-supabase";
import { resetRateLimits } from "@/lib/store/rate-limit";
import { signAddressToken } from "@/lib/store/signing";

/**
 * K-272 (D081): the parent's confirmation email goes EXACTLY ONCE per order, whichever path brings the email first, and
 * never before the order is paid. The paths that can write an email or confirm a payment are the browser's confirm, the
 * Razorpay webhook and the details save on /thanks; each is a real route here, running the real `markPaid`, `notifyPaid` and
 * `sendLateAck` against a small in-memory database that applies the SAME conditional updates the real one does (the paid-once
 * update guarded by the order's status, the email write guarded by `email = ''`), so "exactly one writer wins" is what is
 * tested and not what a mock was told to say. Razorpay is set not to ask the email (so no email is the normal case); an email
 * a payment does carry is still read, which two cases prove. The email sender is a recorder; the three purchase reporters
 * (Meta, PostHog, OpenAI) are stood in for by no-ops, because what they send is held in test/k272-no-child-data.test.ts.
 */

type Row = Record<string, unknown>;
const store = vi.hoisted(() => ({ rows: [] as Row[] }));
const sent = vi.hoisted(() => ({ emails: [] as { to: string; subject: string }[] }));
const payment = vi.hoisted(() => ({ email: null as string | null }));

/** A Supabase stand-in with real filter semantics for the calls the three paths make: update, select, insert, eq, in, lte,
 *  maybeSingle. An update changes every matching row and returns them only when `.select()` follows it. */
function memoryClient() {
  return {
    from(table: string) {
      const q = { op: "select" as "select" | "update" | "insert", payload: {} as Row, filters: [] as ((row: Row) => boolean)[], returning: false, one: false };
      const run = () => {
        if (table === "webhook_events") {
          const events = (store.rows as unknown as { webhook?: Set<string> }).webhook ?? new Set<string>();
          (store.rows as unknown as { webhook?: Set<string> }).webhook = events;
          const id = String(q.payload.id);
          if (events.has(id)) return { data: null, error: { code: "23505" } };
          events.add(id);
          return { data: null, error: null };
        }
        const matched = store.rows.filter((row) => q.filters.every((f) => f(row)));
        if (q.op === "update") for (const row of matched) Object.assign(row, q.payload);
        const view = q.op === "update" && !q.returning ? null : q.one ? (matched[0] ? { ...matched[0] } : null) : matched.map((r) => ({ ...r }));
        return { data: view, error: null };
      };
      const proxy: unknown = new Proxy(
        {},
        {
          get(_t, property: string) {
            if (property === "then") return (resolve: (v: unknown) => unknown, reject: (e: unknown) => unknown) => Promise.resolve(run()).then(resolve, reject);
            return (...args: unknown[]) => {
              if (property === "update" || property === "insert") {
                q.op = property;
                q.payload = args[0] as Row;
              }
              else if (property === "select") q.returning = true;
              else if (property === "eq") q.filters.push((row) => row[args[0] as string] === args[1]);
              else if (property === "in") q.filters.push((row) => (args[1] as unknown[]).includes(row[args[0] as string]));
              else if (property === "lte") q.filters.push((row) => Number(row[args[0] as string]) <= Number(args[1]));
              else if (property === "maybeSingle" || property === "single") q.one = true;
              return proxy;
            };
          },
        },
      );
      return proxy;
    },
  };
}

vi.mock("@/lib/store/env", () => ({ storeEnv: () => fakeEnv, storeReady: () => true }));
vi.mock("@/lib/store/db", () => ({ db: () => memoryClient() }));
vi.mock("@/lib/store/razorpay", async (real) => ({
  ...(await real<typeof import("@/lib/store/razorpay")>()),
  fetchPaymentEmail: async () => payment.email,
  verifyCheckoutSignature: () => true,
  verifyWebhookSignature: () => true,
}));
vi.mock("@/lib/email/send", () => ({
  sendEmail: async (_env: unknown, message: { to: string; subject: string }) => {
    sent.emails.push({ to: message.to, subject: message.subject });
    return { sent: true };
  },
}));
vi.mock("@/lib/store/meta-capi", () => ({ reportPurchaseToMeta: async () => undefined }));
vi.mock("@/lib/store/posthog-server", () => ({ reportPurchaseToPostHog: async () => undefined, reportRefundToPostHog: async () => undefined }));
vi.mock("@/lib/ads/openai-capi", async (real) => ({ ...(await real<typeof import("@/lib/ads/openai-capi")>()), reportOrderToOpenAi: async () => ({ outcome: "skipped" }) }));

const confirmRoute = (await import("@/app/api/preorder/confirm/route")).POST;
const webhookRoute = (await import("@/app/api/razorpay/webhook/route")).POST;
const addressRoute = (await import("@/app/api/preorder/address/route")).POST;

const REF = "KH-A2B3-C4D5";
const PARENT = "priya@example.com";
const token = signAddressToken(fakeEnv.signingSecret, REF, Date.now() + 3_600_000);
const row = () => store.rows[0];
/** What the parent's inbox got: the confirmation, and never the team's alert. */
const confirmations = () => sent.emails.filter((m) => m.to !== fakeEnv.alertEmail);
const alerts = () => sent.emails.filter((m) => m.to === fakeEnv.alertEmail);

function post(handler: (r: Request) => Promise<Response>, path: string, body: unknown, headers: Record<string, string> = {}) {
  return handler(
    new Request(`https://store.kheelona.com${path}`, {
      method: "POST",
      headers: { "content-type": "application/json", "x-forwarded-for": "9.9.9.9", ...headers },
      body: JSON.stringify(body),
    }),
  );
}
const confirm = () => post(confirmRoute, "/api/preorder/confirm", { razorpayOrderId: "order_x", razorpayPaymentId: "pay_x", razorpaySignature: "a".repeat(64) });
let eventNumber = 0;
const webhook = (email?: string) =>
  post(
    webhookRoute,
    "/api/razorpay/webhook",
    { event: "payment.captured", payload: { payment: { entity: { id: "pay_x", order_id: "order_x", amount: 49_900, ...(email ? { email } : {}) } } } },
    { "x-razorpay-signature": "sig", "x-razorpay-event-id": `evt_${(eventNumber += 1)}` },
  );
const saveDetails = (email?: string) =>
  post(addressRoute, "/api/preorder/address", {
    orderRef: REF,
    token,
    parentName: "Priya Menon",
    childAge: "4",
    ...(email ? { email } : {}),
    line1: "12 Test Road",
    line2: "",
    city: "Bengaluru",
    state: "Karnataka",
    pincode: "560076",
  });

beforeEach(() => {
  vi.clearAllMocks();
  resetRateLimits();
  sent.emails.length = 0;
  payment.email = null;
  store.rows.length = 0;
  (store.rows as unknown as { webhook?: Set<string> }).webhook = undefined;
  store.rows.push({
    order_ref: REF,
    tier: "launch",
    amount_paise: 49_900,
    status: "created",
    parent_name: "",
    phone: "9876543210",
    email: "",
    child_age: "",
    address: null,
    rzp_order_id: "order_x",
    rzp_payment_id: null,
    utm: null,
    fb_attrib: null,
    created_at: "2026-12-12T10:00:00+00:00",
  });
});

describe("the memory database applies the real guards (so the cases below mean something)", () => {
  it("lets exactly one of two paid-once updates win", async () => {
    expect((await confirm()).status).toBe(200);
    expect(row().status).toBe("paid");
    const paidAt = row().paid_at;
    await webhook();
    expect(row().paid_at).toBe(paidAt); // the second path found the order already paid and left it alone
    expect(alerts()).toHaveLength(1); // the team alert went once, at the payment
  });
});

describe("the confirmation goes exactly once, with no email at payment (the normal case: Razorpay does not ask it)", () => {
  it("confirm first, then the webhook, then the details: one confirmation, at the save", async () => {
    await confirm();
    await webhook();
    expect(confirmations()).toHaveLength(0); // nobody to send it to yet
    expect((await saveDetails(PARENT)).status).toBe(200);
    expect(confirmations().map((m) => m.to)).toEqual([PARENT]);
    expect(row().email).toBe(PARENT);
    await saveDetails(PARENT); // the parent saves again
    await webhook();
    await confirm();
    expect(confirmations()).toHaveLength(1);
  });

  it("webhook first, then the confirm, then the details: one confirmation", async () => {
    await webhook();
    await confirm();
    expect(confirmations()).toHaveLength(0);
    await saveDetails(PARENT);
    await saveDetails(PARENT);
    expect(confirmations().map((m) => m.to)).toEqual([PARENT]);
  });

  it("details first (the order not yet paid), then confirm, then the webhook: none until paid, then one", async () => {
    expect((await saveDetails(PARENT)).status).toBe(200);
    expect(row().email).toBe(PARENT);
    expect(row().status).toBe("created");
    expect(confirmations()).toHaveLength(0); // an unpaid order sends no confirmation
    await confirm();
    expect(confirmations().map((m) => m.to)).toEqual([PARENT]); // at the payment, by notifyPaid
    await webhook();
    await saveDetails(PARENT);
    expect(confirmations()).toHaveLength(1);
  });

  it("an unpaid order sends nothing at all, however many times the details are saved, and the team alert has not gone", async () => {
    await saveDetails(PARENT);
    await saveDetails("another@example.com");
    expect(sent.emails).toEqual([]);
    expect(row().email).toBe(PARENT); // the second address did not replace the first
  });

  it("an order that is paid and never gets an email sends no confirmation, and the team alert went once", async () => {
    await confirm();
    await webhook();
    await confirm();
    expect(confirmations()).toHaveLength(0);
    expect(alerts()).toHaveLength(1);
  });
});

describe("an email a payment carries is still read (Razorpay's setting may change), and still gets one confirmation", () => {
  it("the browser read it: confirmed at payment, the webhook and the details add nothing", async () => {
    payment.email = PARENT;
    await confirm();
    expect(confirmations().map((m) => m.to)).toEqual([PARENT]);
    await webhook(PARENT);
    await saveDetails(); // the details form shows the email read-only and does not send it
    await saveDetails("someone.else@example.com"); // a forwarded link cannot move it
    expect(row().email).toBe(PARENT);
    expect(confirmations()).toHaveLength(1);
  });

  it("the browser read timed out, the webhook carries it: the late confirmation goes once", async () => {
    await confirm(); // no email yet
    expect(confirmations()).toHaveLength(0);
    await webhook(PARENT);
    expect(row().email).toBe(PARENT);
    expect(confirmations().map((m) => m.to)).toEqual([PARENT]);
    await webhook(PARENT); // Razorpay retries
    await saveDetails();
    expect(confirmations()).toHaveLength(1);
  });

  it("the parent typed an email first and Razorpay's arrives later: the typed one stays, nothing more is sent", async () => {
    await confirm();
    await saveDetails(PARENT); // late confirmation, once
    await webhook("razorpay.copy@example.com");
    expect(row().email).toBe(PARENT);
    expect(confirmations()).toHaveLength(1);
  });
});
