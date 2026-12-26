import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fakeClient, fakeEnv } from "./helpers/fake-supabase";
import type { PreorderRow } from "@/lib/store/db";
import type { StoreEnv } from "@/lib/store/env";

/**
 * `meta_capi` on `purchase_confirmed` (D116): the server's PostHog event says what Meta's Conversions API answered for the
 * same sale, and nobody who waits for `notifyPaid` waits for either of the two.
 *
 * The real `notifyPaid` and the real `posthog-server.ts` run; posthog-node is a recorder, the emails and the OpenAI report
 * are stood in for, and Meta's report is a mock except where a case runs the real one with `fetch` stubbed. Next's `after`
 * is a mock too: inside a request it keeps the callback for the test to run, outside one it is Next's own, which throws.
 * Nothing here can reach a real project.
 */

type Captured = { distinctId: string; event: string; properties: Record<string, unknown> };

const captured = vi.hoisted(() => [] as { distinctId: string; event: string; properties: Record<string, unknown> }[]);
const posthog = vi.hoisted(() => ({ broken: false, flush: undefined as Promise<void> | undefined }));
const sendEmail = vi.hoisted(() => vi.fn());
const reportPurchaseToMeta = vi.hoisted(() => vi.fn());
const reportOrderToOpenAi = vi.hoisted(() => vi.fn());
const after = vi.hoisted(() => vi.fn());

vi.mock("next/server", async (real) => ({ ...(await real<typeof import("next/server")>()), after }));
vi.mock("@/lib/store/db", () => ({ db: () => fakeClient({}, []) }));
vi.mock("@/lib/email/send", () => ({ sendEmail }));
vi.mock("@/lib/store/meta-capi", async (real) => ({
  ...(await real<typeof import("@/lib/store/meta-capi")>()),
  reportPurchaseToMeta,
}));
vi.mock("@/lib/ads/openai-capi", async (real) => ({
  ...(await real<typeof import("@/lib/ads/openai-capi")>()),
  reportOrderToOpenAi,
}));
vi.mock("posthog-node", () => ({
  PostHog: class {
    constructor() {
      if (posthog.broken) throw new Error("no PostHog client");
    }
    capture(message: (typeof captured)[number]) {
      captured.push(message);
    }
    async flush() {
      await posthog.flush;
    }
  },
}));

const { notifyPaid } = await import("@/lib/store/fulfil");
const { purchaseConfirmedEvent, purchaseRefundedEvent } = await import("@/lib/store/posthog-server");
const realMeta = await vi.importActual<typeof import("@/lib/store/meta-capi")>("@/lib/store/meta-capi");
const realNext = await vi.importActual<typeof import("next/server")>("next/server");

const env = fakeEnv as StoreEnv;

const paidOrder = (over: Partial<PreorderRow> = {}): PreorderRow =>
  ({
    id: 1,
    order_ref: "KH-A2B3-C4D5",
    tier: "launch",
    amount_paise: 49_900,
    status: "paid",
    parent_name: "Priya Menon",
    phone: "+919000000001",
    email: "parent@example.com",
    child_age: "3",
    wa_consent: true,
    terms_accepted_at: "2026-12-26T09:59:00.000Z",
    address: null,
    rzp_order_id: "order_abc",
    rzp_payment_id: "pay_xyz",
    balance_status: "due",
    utm: { utm_source: "meta", utm_campaign: "2026-12-launch" },
    fb_attrib: null,
    ph_distinct_id: "0199a2f1-1111-7222-8333-444455556666",
    ph_session_id: "0199a2f1-7c3e-7b4a-9c10-0123456789ab",
    created_at: "2026-12-26T09:59:00.000Z",
    paid_at: "2026-12-26T10:00:00.000Z",
    ...over,
  }) as PreorderRow;

/** What `after` was handed, inside a request. */
let held: (() => unknown)[] = [];
const insideARequest = () => after.mockImplementation((task: () => unknown) => void held.push(task));
const outsideARequest = () => after.mockImplementation(realNext.after);
/** Run what `after` was handed, as Next does once the response is finished, and wait for it, as the platform does. */
const runAfter = () => Promise.all(held.map((task) => task()));

/** Let everything already queued run. */
const tick = () => new Promise<void>((resolve) => setTimeout(resolve, 0));
/** "resolved" if the promise resolves soon, so a wait that should not be there fails the case instead of hanging it. */
const soon = (promise: Promise<unknown>) =>
  Promise.race([promise.then(() => "resolved"), new Promise((resolve) => setTimeout(() => resolve("still waiting"), 250))]);
/** A promise the case resolves by hand. */
function byHand<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((r) => {
    resolve = r;
  });
  return { promise, resolve };
}

const outcomes = () => captured.map((e) => [e.event, e.properties.meta_capi]);
/** What finished, in the emails and the OpenAI report: each takes a turn of the event loop, as a request would. */
let finished: string[] = [];

beforeEach(() => {
  vi.clearAllMocks();
  captured.length = 0;
  held = [];
  finished = [];
  posthog.broken = false;
  posthog.flush = undefined;
  sendEmail.mockImplementation(async () => {
    await tick();
    finished.push("email");
  });
  reportOrderToOpenAi.mockImplementation(async () => {
    await tick();
    finished.push("openai");
    return "sent";
  });
  reportPurchaseToMeta.mockResolvedValue("sent");
  insideARequest();
  for (const level of ["info", "warn", "error"] as const) vi.spyOn(console, level).mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("purchaseConfirmedEvent and the meta_capi property", () => {
  it.each(["sent", "failed", "skipped"] as const)("carries meta_capi '%s' when given it", (outcome) => {
    expect(purchaseConfirmedEvent(paidOrder(), outcome).properties.meta_capi).toBe(outcome);
  });

  it("has no meta_capi key at all without an outcome: absent, never empty", () => {
    expect(Object.keys(purchaseConfirmedEvent(paidOrder()).properties)).not.toContain("meta_capi");
    expect(Object.keys(purchaseConfirmedEvent(paidOrder(), undefined).properties)).not.toContain("meta_capi");
  });
});

/* Acceptance 1 and 5. */
describe.each([
  ["inside a request", insideARequest],
  ["outside a request", outsideARequest],
])("Meta's answer reaches purchase_confirmed, %s", (_where, place) => {
  it.each<[string, () => unknown, string]>([
    ["Meta takes the sale", () => reportPurchaseToMeta.mockResolvedValue("sent"), "sent"],
    ["Meta does not take it", () => reportPurchaseToMeta.mockResolvedValue("failed"), "failed"],
    ["no token is configured", () => reportPurchaseToMeta.mockResolvedValue("skipped"), "skipped"],
    ["the report rejects", () => reportPurchaseToMeta.mockRejectedValue(new Error("graph.facebook.com unreachable")), "failed"],
    [
      "the report throws before it returns a promise",
      () =>
        reportPurchaseToMeta.mockImplementation(() => {
          throw new Error("sync failure");
        }),
      "failed",
    ],
  ])("%s: the event is sent once, with meta_capi", async (_case, meta, outcome) => {
    place();
    meta();
    await expect(notifyPaid(env, paidOrder())).resolves.toBeUndefined();
    await runAfter();
    expect(outcomes()).toEqual([["purchase_confirmed", outcome]]);
    expect(reportPurchaseToMeta).toHaveBeenCalledTimes(1);
    expect(reportPurchaseToMeta).toHaveBeenCalledWith(env, paidOrder());
  });

  /* Several older tests mock a reporter that returns nothing at all, not even a promise. */
  it("does not throw when a reporter returns nothing, and sends the event without the key", async () => {
    place();
    reportPurchaseToMeta.mockReturnValue(undefined);
    await expect(notifyPaid(env, paidOrder())).resolves.toBeUndefined();
    await runAfter();
    expect(captured).toHaveLength(1);
    expect(Object.keys(captured[0].properties)).not.toContain("meta_capi");
  });
});

/* Acceptance 2. */
describe("inside a request, notifyPaid waits for neither Meta nor PostHog", () => {
  it("resolves while Meta has not answered, with the emails and the OpenAI report done; PostHog follows Meta's answer", async () => {
    const meta = byHand<"sent">();
    reportPurchaseToMeta.mockReturnValue(meta.promise);

    expect(await soon(notifyPaid(env, paidOrder()))).toBe("resolved");
    expect(finished.sort()).toEqual(["email", "email", "openai"]);
    expect(reportPurchaseToMeta).toHaveBeenCalledTimes(1);
    expect(captured).toEqual([]);

    /* `after` holds the function open until PostHog has been told: its callback hands back the report still in flight. */
    expect(after).toHaveBeenCalledTimes(1);
    let done = false;
    const kept = runAfter().then(() => {
      done = true;
    });
    await tick();
    expect(done).toBe(false);

    meta.resolve("sent");
    await kept;
    expect(outcomes()).toEqual([["purchase_confirmed", "sent"]]);
  });

  it("resolves while PostHog has not finished either, and `after` holds that too", async () => {
    const flush = byHand<void>();
    posthog.flush = flush.promise;

    expect(await soon(notifyPaid(env, paidOrder()))).toBe("resolved");
    let done = false;
    const kept = runAfter().then(() => {
      done = true;
    });
    await tick();
    expect(done).toBe(false);
    flush.resolve();
    await kept;
    expect(done).toBe(true);
  });

  it("still hands the report to `after` when a neighbour throws before it returns a promise", async () => {
    reportOrderToOpenAi.mockImplementation(() => {
      throw new Error("sync failure");
    });
    await expect(notifyPaid(env, paidOrder())).resolves.toBeUndefined();
    await runAfter();
    expect(outcomes()).toEqual([["purchase_confirmed", "sent"]]);
  });

  it("gives `after` a report that never rejects, even when PostHog itself cannot be built", async () => {
    posthog.broken = true;
    await expect(notifyPaid(env, paidOrder())).resolves.toBeUndefined();
    await expect(runAfter()).resolves.toBeDefined();
    expect(console.error).toHaveBeenCalled();
  });
});

/* Acceptance 3. */
describe("outside a request, where `after` throws, notifyPaid waits for both, as before", () => {
  it("is what Next's own `after` does there", () => {
    expect(() => realNext.after(() => {})).toThrow(/outside a request scope/);
  });

  it("does not resolve until Meta has answered and PostHog has flushed", async () => {
    outsideARequest();
    const meta = byHand<"sent">();
    const flush = byHand<void>();
    reportPurchaseToMeta.mockReturnValue(meta.promise);
    posthog.flush = flush.promise;

    const run = notifyPaid(env, paidOrder());
    expect(await soon(run)).toBe("still waiting");
    /* The emails never sit behind Meta. */
    expect(finished.sort()).toEqual(["email", "email", "openai"]);
    meta.resolve("sent");
    expect(await soon(run)).toBe("still waiting");
    expect(outcomes()).toEqual([["purchase_confirmed", "sent"]]);
    flush.resolve();
    expect(await soon(run)).toBe("resolved");
  });

  it("never throws when Meta, PostHog and the emails all fail", async () => {
    outsideARequest();
    reportPurchaseToMeta.mockRejectedValue(new Error("meta down"));
    posthog.broken = true;
    sendEmail.mockRejectedValue(new Error("resend down"));
    await expect(notifyPaid(env, paidOrder())).resolves.toBeUndefined();
    expect(sendEmail).toHaveBeenCalledTimes(2);
    expect(reportPurchaseToMeta).toHaveBeenCalledTimes(1);
  });
});

/* Acceptance 4, with the real Meta reporter in front of a stubbed network. */
describe("what the event carries", () => {
  const TODAY = [
    "$process_person_profile",
    "$session_id",
    "currency",
    "source",
    "tier",
    "transaction_id",
    "utm_campaign",
    "utm_source",
    "value",
  ];
  const keys = (event: Captured) => Object.keys(event.properties).filter((k) => k !== "env").sort();
  const answer = (status: number, body: string) => vi.fn(async () => new Response(body, { status }));

  it.each<[string, string | null, () => ReturnType<typeof vi.fn>, string]>([
    ["accepted", "TOKEN-SECRET", () => answer(200, '{"events_received":1,"fbtrace_id":"TRACE123"}'), "sent"],
    ["rejected", "TOKEN-SECRET", () => answer(400, '{"error":{"message":"META-SAID-THIS","fbtrace_id":"TRACE123"}}'), "failed"],
    ["unconfirmed", "TOKEN-SECRET", () => answer(200, "<html>META-SAID-THIS</html>"), "failed"],
    [
      "unreachable",
      "TOKEN-SECRET",
      () =>
        vi.fn(async () => {
          throw new Error("META-SAID-THIS");
        }),
      "failed",
    ],
    ["not configured", null, () => answer(200, '{"events_received":1}'), "skipped"],
  ])("Meta %s: today's keys plus meta_capi, and nothing personal, secret or from Meta", async (_case, token, network, outcome) => {
    const fetchStub = network();
    vi.stubGlobal("fetch", fetchStub);
    reportPurchaseToMeta.mockImplementation(realMeta.reportPurchaseToMeta);

    await notifyPaid({ ...env, metaCapiToken: token } as StoreEnv, paidOrder());
    await runAfter();

    expect(fetchStub).toHaveBeenCalledTimes(token ? 1 : 0);
    expect(captured).toHaveLength(1);
    expect(keys(captured[0])).toEqual([...TODAY, "meta_capi"].sort());
    expect(captured[0].properties.meta_capi).toBe(outcome);
    const sent = JSON.stringify(captured[0]);
    for (const never of ["9000000001", "parent@example.com", "Priya", "Menon", "TOKEN-SECRET", "META-SAID-THIS", "TRACE123", "400"]) {
      expect(sent).not.toContain(never);
    }
  });

  it("today's keys are the builder's without an outcome", () => {
    expect(keys(purchaseConfirmedEvent(paidOrder()))).toEqual(TODAY);
  });

  /* Acceptance 5. */
  it("purchase_refunded has no meta_capi", () => {
    const { properties } = purchaseRefundedEvent(paidOrder(), { refundedPaise: 49_900, partial: false });
    expect(Object.keys(properties)).not.toContain("meta_capi");
  });
});
