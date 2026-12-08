import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PENDING_KEY } from "@/features/preorder/components/pending-payment";
import { PreorderForm } from "@/features/preorder/components/PreorderForm";
import { registerPostHog, resetPostHogForTests } from "@/lib/posthog";

/**
 * D078 (K-240), seen from the parent's side: the real PreorderForm cleans the email a phone leaves behind (a space the
 * keyboard put next to the @, a full stop at the end, an invisible character from a paste) before it validates, sends,
 * stores and hands it to Razorpay, and when it must refuse it says what to fix, under the field, by field name only to
 * GA4 and PostHog. The real form against a fake Razorpay and a stubbed fetch, like test/preorder-confirm-keepalive.test.tsx;
 * no network, no payment. The frozen PreorderForm.test.tsx and checkout tests take literal-only patches, so these
 * assertions live in a new file. Every expectation is a literal written from output/2026-W47/engineering/K240-spec.md.
 */

const CREATED = {
  orderRef: "KH-A2B3-C4D5",
  razorpayOrderId: "order_PROBE0001",
  keyId: "rzp_test_probe",
  amountPaise: 49_900,
  addressToken: "1.probe-token",
  prefill: {},
};
const PENDING = { v: 1, orderRef: "KH-A2B3-C4D5", rzpOrderId: "order_PROBE000000001", tier: "launch", createdAt: Date.now() };

const EMPTY = "We need an email address, so we can send your confirmation.";
const SPACE = "Please remove the space from your email address.";
const ONE_AT = "An email address has one @ in it, like name@gmail.com.";
const CHECK = "Please check your email address. It should look like name@gmail.com.";

type Emission = { to: "ga4" | "posthog-browser"; name: string; params: Record<string, unknown> };

/** A payment window that opens and stays open: this file is about what is sent, not about paying. */
class FakeRazorpay {
  static instances: FakeRazorpay[] = [];
  constructor(readonly options: { prefill: Record<string, unknown> }) {
    FakeRazorpay.instances.push(this);
  }
  on() {}
  open() {}
}

const win = window as unknown as { Razorpay?: unknown; gtag?: (...a: unknown[]) => void };
let fetchMock: ReturnType<typeof vi.fn>;
let emitted: Emission[] = [];
let hadScrollIntoView = false;
let statusAnswer: unknown;

function stubFetch() {
  fetchMock = vi.fn(async (url: string) => {
    if (url === "/api/preorder/create-order") {
      return new Response(JSON.stringify(CREATED), { status: 200, headers: { "content-type": "application/json" } });
    }
    if (url === "/pay/status") return new Response(JSON.stringify(statusAnswer), { status: 200 });
    throw new Error(`unexpected request to ${url}`);
  });
  vi.stubGlobal("fetch", fetchMock);
}

beforeEach(() => {
  FakeRazorpay.instances = [];
  emitted = [];
  statusAnswer = { status: "closed" };
  win.Razorpay = FakeRazorpay;
  win.gtag = (...a: unknown[]) => {
    if (a[0] === "event") emitted.push({ to: "ga4", name: a[1] as string, params: (a[2] ?? {}) as Record<string, unknown> });
  };
  registerPostHog({
    capture: (name, params) => emitted.push({ to: "posthog-browser", name, params: params ?? {} }),
    startSessionRecording: () => {},
    stopSessionRecording: () => {},
    get_distinct_id: () => "0199-probe-device",
  });
  stubFetch();
  /* jsdom has no scrollIntoView, and a refused submit scrolls to the first invalid field (the second refusal of a form, once
     the first has marked one): stubbed here, put back below. */
  hadScrollIntoView = "scrollIntoView" in Element.prototype;
  Element.prototype.scrollIntoView = vi.fn() as unknown as typeof Element.prototype.scrollIntoView;
});

afterEach(() => {
  if (!hadScrollIntoView) delete (Element.prototype as { scrollIntoView?: unknown }).scrollIntoView;
  delete win.Razorpay;
  delete win.gtag;
  resetPostHogForTests();
  vi.unstubAllGlobals();
});

type User = ReturnType<typeof userEvent.setup>;

async function fillAround(container: HTMLElement, user: User, email: string) {
  const type = (name: string, value: string) => user.type(container.querySelector(`[name="${name}"]`)!, value);
  await type("parentName", "Priya Menon");
  await type("phone", "9187546483");
  if (email) await type("email", email);
  await type("childAge", "3");
  await user.click(container.querySelector('[name="accepted"]')!);
}

const submitButton = (container: HTMLElement) => container.querySelector('button[type="submit"]')!;
const emailInput = (container: HTMLElement) => container.querySelector<HTMLInputElement>('[name="email"]')!;
const rejections = () => emitted.filter((e) => e.name === "preorder_form_rejected");
const createOrderCalls = () => fetchMock.mock.calls.filter(([url]) => url === "/api/preorder/create-order");

/** The line shown for the email field: the element its `aria-describedby` points at, when the field is marked invalid. */
function emailMessage(container: HTMLElement): string | null {
  const input = emailInput(container);
  if (input.getAttribute("aria-invalid") !== "true") return null;
  return document.getElementById(input.getAttribute("aria-describedby")!)?.textContent ?? null;
}

describe("PreorderForm sends the email cleaned, once", () => {
  it.each([
    ["a full stop at the end, and capitals (Priya@Example.com.)", "Priya@Example.com."],
    ["a space before the @", "priya @example.com"],
    ["a space after the @", "priya@ example.com"],
    ["a space after a dot", "priya@example. com"],
    ["an invisible character from a paste (zero-width space)", "\u200Bpriya@example.com"],
    ["a byte order mark in front and a full stop behind", "\uFEFFpriya@example.com."],
  ])("%s: one create-order request, with email priya@example.com", async (_label, typed) => {
    const user = userEvent.setup();
    const { container } = render(<PreorderForm tier="launch" amountLabel="₹499" />);
    await fillAround(container, user, typed);
    await user.click(submitButton(container));

    await waitFor(() => expect(createOrderCalls()).toHaveLength(1));
    await waitFor(() => expect(FakeRazorpay.instances).toHaveLength(1));
    expect(createOrderCalls()).toHaveLength(1);

    const [, init] = createOrderCalls()[0] as [string, RequestInit];
    const body = JSON.parse(init.body as string) as Record<string, unknown>;
    expect(body.email).toBe("priya@example.com");
    // Nothing else about the request moved: the same method and headers, the same keys, the same other values.
    expect(init.method).toBe("POST");
    expect(init.headers).toEqual({ "content-type": "application/json" });
    expect(Object.keys(body).sort()).toEqual(["accepted", "childAge", "email", "parentName", "phDistinctId", "phone", "tier", "utm"]);
    expect(body).toMatchObject({ parentName: "Priya Menon", phone: "9187546483", childAge: "3", accepted: true, tier: "launch" });
    // No refusal on the way: nothing was reported as rejected, and nothing scrolled.
    expect(rejections()).toEqual([]);
    expect(emailMessage(container)).toBeNull();
  });

  it("an address that needs no cleaning is sent as it is (lower case already)", async () => {
    const user = userEvent.setup();
    const { container } = render(<PreorderForm tier="launch" amountLabel="₹499" />);
    await fillAround(container, user, "priya+khelu@mail.co.in");
    await user.click(submitButton(container));
    await waitFor(() => expect(createOrderCalls()).toHaveLength(1));
    const [, init] = createOrderCalls()[0] as [string, RequestInit];
    expect((JSON.parse(init.body as string) as { email: string }).email).toBe("priya+khelu@mail.co.in");
  });
});

describe("PreorderForm says what to fix, and sends nothing, when the email is still wrong", () => {
  it("priya@example (no dot): the check line under the field, only the email reported, no request", async () => {
    const user = userEvent.setup();
    const { container } = render(<PreorderForm tier="launch" amountLabel="₹499" />);
    await fillAround(container, user, "priya@example");
    await user.click(submitButton(container));

    expect(emailMessage(container)).toBe(CHECK);
    expect(screen.getByText(CHECK)).toBeInTheDocument();
    // It replaces the hint, as every field error does, and it is announced.
    expect(screen.getByText(CHECK).closest("[role='alert']")).not.toBeNull();
    // Only the email is refused: the other four fields carry no error.
    expect(container.querySelectorAll("[aria-invalid='true']")).toHaveLength(1);
    expect(createOrderCalls()).toHaveLength(0);
    expect(fetchMock).not.toHaveBeenCalled();
    expect(FakeRazorpay.instances).toHaveLength(0);
    // Reported by field name only, to GA4 and PostHog, with the payload it had plus the fixed reason code (D079, K-242).
    expect(rejections().map((e) => [e.to, e.name, e.params])).toEqual([
      ["ga4", "preorder_form_rejected", { tier: "launch", fields: "email", email_reason: "email_format" }],
      ["posthog-browser", "preorder_form_rejected", { tier: "launch", fields: "email", email_reason: "email_format" }],
    ]);
    expect(JSON.stringify(emitted)).not.toMatch(/priya|example/i);
  });

  it.each([
    ["priya.example.com", ONE_AT, "email_at"],
    ["priya@@example.com", ONE_AT, "email_at"],
    ["priya menon@example.com", SPACE, "email_space"],
    ["priya@example..com", CHECK, "email_format"],
    ["@example.com", CHECK, "email_format"],
  ])("%s: %j", async (typed, line, reason) => {
    const user = userEvent.setup();
    const { container } = render(<PreorderForm tier="launch" amountLabel="₹499" />);
    await fillAround(container, user, typed);
    await user.click(submitButton(container));

    expect(emailMessage(container)).toBe(line);
    expect(fetchMock).not.toHaveBeenCalled();
    expect(rejections().filter((e) => e.to === "ga4").map((e) => e.params)).toEqual([{ tier: "launch", fields: "email", email_reason: reason }]);
  });

  it("an empty email keeps its own, unchanged line", async () => {
    const user = userEvent.setup();
    const { container } = render(<PreorderForm tier="launch" amountLabel="₹499" />);
    await fillAround(container, user, "");
    await user.click(submitButton(container));
    expect(emailMessage(container)).toBe(EMPTY);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("fixing the typo and submitting again goes through: the line is gone and the request carries the fixed address", async () => {
    const user = userEvent.setup();
    const { container } = render(<PreorderForm tier="launch" amountLabel="₹499" />);
    await fillAround(container, user, "priya@example");
    await user.click(submitButton(container));
    expect(emailMessage(container)).toBe(CHECK);

    await user.type(emailInput(container), ".com.");
    await user.click(submitButton(container));

    await waitFor(() => expect(createOrderCalls()).toHaveLength(1));
    const [, init] = createOrderCalls()[0] as [string, RequestInit];
    expect((JSON.parse(init.body as string) as { email: string }).email).toBe("priya@example.com");
    expect(emailMessage(container)).toBeNull();
    // The refusal was reported once, the second submit was not refused.
    expect(rejections().filter((e) => e.to === "ga4")).toHaveLength(1);
  });
});

describe("Continue paying hands Razorpay the same cleaned address", () => {
  it("prefills priya@example.com for what the parent typed (Priya@Example.com.)", async () => {
    sessionStorage.setItem(PENDING_KEY, JSON.stringify(PENDING));
    statusAnswer = { status: "open", keyId: "rzp_test_probe", amountPaise: 49_900 };
    const user = userEvent.setup();
    const { container } = render(<PreorderForm tier="launch" amountLabel="₹499" />);
    await screen.findByText("Your payment is still open.");
    await user.type(container.querySelector('[name="parentName"]')!, "Priya Menon");
    await user.type(container.querySelector('[name="phone"]')!, "9187546483");
    await user.type(emailInput(container), "Priya@Example.com.");
    await act(async () => {});
    await user.click(screen.getByRole("button", { name: "Continue paying" }));

    await waitFor(() => expect(FakeRazorpay.instances).toHaveLength(1));
    expect(FakeRazorpay.instances[0].options.prefill).toEqual({
      name: "Priya Menon",
      email: "priya@example.com",
      contact: "9187546483",
    });
    expect(createOrderCalls()).toHaveLength(0);
  });

  it("prefills no email at all when the field is empty (not an empty string)", async () => {
    sessionStorage.setItem(PENDING_KEY, JSON.stringify(PENDING));
    statusAnswer = { status: "open", keyId: "rzp_test_probe", amountPaise: 49_900 };
    const user = userEvent.setup();
    render(<PreorderForm tier="launch" amountLabel="₹499" />);
    await screen.findByText("Your payment is still open.");
    await user.click(screen.getByRole("button", { name: "Continue paying" }));
    await waitFor(() => expect(FakeRazorpay.instances).toHaveLength(1));
    expect(FakeRazorpay.instances[0].options.prefill.email).toBeUndefined();
  });
});
