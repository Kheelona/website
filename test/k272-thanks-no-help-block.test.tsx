import { existsSync } from "node:fs";
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { confirmation } from "@/content/en-IN/store/confirmation";
import { fakeClient, fakeEnv, type RecordedCall } from "./helpers/fake-supabase";
import { ROOT, readRepoFile } from "./e2e/support/repo";
import { join } from "node:path";

/**
 * K-272 (D081, the founder, 12 December 2026 15:41 IST): the "Need anything?" block is gone from /thanks, in every state: its heading,
 * the WhatsApp and email line, the "Changed your mind? Until we dispatch…" paragraph and the "Refunds and returns" link. It is deleted, not
 * hidden: the HelpBlock component and `confirmation.help` no longer exist. What stays: "What happens next", the WhatsApp bubble, the
 * payments line (and, in the store layout, the header's help link and the legal block), the /refund page, and the confirmation email.
 */

const ref = "KH-A2B3-C4D5";
let calls: RecordedCall[] = [];
let results: Record<string, { data?: unknown }> = {};
let cookieValue: string | undefined;
vi.mock("@/lib/store/db", () => ({ db: () => fakeClient(results, calls) }));
vi.mock("@/lib/store/env", () => ({ storeEnv: () => fakeEnv }));
vi.mock("next/headers", () => ({
  cookies: async () => ({ get: (name: string) => (cookieValue ? { name, value: cookieValue } : undefined) }),
}));
const { default: ThanksPage } = await import("@/app/store/thanks/page");
const { signAddressToken } = await import("@/lib/store/signing");
const { formatThanksSession } = await import("@/lib/store/thanks-session");

const ADDRESS = { line1: "12 Test Road", line2: "", city: "Bengaluru", state: "Karnataka", pincode: "560076" };
function arrange(over: Record<string, unknown> | null) {
  calls = [];
  cookieValue = formatThanksSession(ref, signAddressToken(fakeEnv.signingSecret, ref, Date.now() + 3_600_000))!;
  results = {
    "preorders.select": {
      data:
        over === null
          ? null
          : { order_ref: ref, tier: "launch", amount_paise: 49_900, status: "paid", phone: "9876543210", email: "", parent_name: "", child_age: "", address: null, created_at: "2026-12-12T10:00:00+00:00", ...over },
    },
  };
}

afterEach(() => cleanup());

const STATES: ReadonlyArray<readonly [string, Record<string, unknown> | null]> = [
  ["the details state (no email yet)", {}],
  ["the details state with the email read-only", { email: "priya@example.com" }],
  ["the done state", { email: "priya@example.com", parent_name: "Priya Menon", child_age: "4", address: ADDRESS }],
  ["a full-payment order, done", { tier: "full", amount_paise: 799_900, email: "priya@example.com", parent_name: "Priya Menon", child_age: "4", address: ADDRESS }],
  ["the confirming state", { status: "created" }],
  ["an order that cannot be opened", null],
];

describe("/thanks has no 'Need anything?' block, in any state", () => {
  it.each(STATES)("%s", async (_name, over) => {
    arrange(over);
    const { container } = render(await ThanksPage());
    expect(container.textContent).not.toMatch(/Need anything\?|Changed your mind\?|Refunds and returns|Until we dispatch your Khelu, message us/);
    // the kheelona.com footer's Help column (round 4) links the refund page by its own name, "Refunds"; the block's link is not in the order's container
    expect(container.querySelector('.ph-no-capture.ph-mask a[href$="/refund"]')).toBeNull();
    expect(container.querySelector(".ks-help-block, [aria-labelledby='help-title'], #help-title")).toBeNull();
  });

  it("the link-needed state (no cookie) has none either", async () => {
    cookieValue = undefined;
    results = {};
    const { container } = render(await ThanksPage());
    expect(container.textContent).not.toMatch(/Need anything\?|Changed your mind\?|Refunds and returns/);
  });

  it.each(STATES.filter(([, over]) => over !== null))("%s still has 'What happens next' and the WhatsApp bubble", async (_name, over) => {
    arrange(over);
    const { container } = render(await ThanksPage());
    expect(container.textContent).toContain("What happens next");
    expect(container.querySelector("a.ks-wa")).not.toBeNull();
  });

  it("is deleted, not hidden: no HelpBlock component, no `confirmation.help`, no import of it", () => {
    expect(existsSync(join(ROOT, "src/components/sections/store/HelpBlock"))).toBe(false);
    expect("help" in confirmation).toBe(false);
    expect(readRepoFile("src/app/store/thanks/page.tsx")).not.toMatch(/HelpBlock|confirmation\.help/);
    expect(readRepoFile("src/content/en-IN/store/confirmation.ts")).not.toMatch(/Need anything\?|HelpBlock/);
  });

  it("leaves the /refund page itself alone", () => {
    expect(readRepoFile("redesign/pages/refund.html")).toContain("refund");
  });
});
