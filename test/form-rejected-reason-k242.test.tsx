import { act, render } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AddressForm } from "@/features/preorder/components/AddressForm";
import { emailRefusal, normaliseEmail, validateContact, validateDetails, type ContactInput } from "@/features/preorder/lib/validate";
import { registerPostHog, resetPostHogForTests } from "@/lib/posthog";

/**
 * D079 (K-242): when the store form refuses the email address, `preorder_form_rejected` also says WHY, as one of four
 * fixed codes in a new `email_reason` property, so the pulse can tell a typo from a phone quirk. The code, never the
 * typed value or any part of it. Same two destinations as before (GA4 and PostHog through the dispatcher), never Meta.
 * Since D081 (K-272, Q6) the email is typed on /thanks, so the form that can refuse it, and report the code, is the
 * details step (AddressForm), with `tier` = the order's tier; the phone step (PreorderForm) has no email field and never
 * sends an `email_reason` (test/k272-phone-step.test.tsx).
 *
 * Two halves. Pure: `emailRefusal` returns the code, and the message the parent reads for that code is still the line
 * D078 approved, from `validateContact` (the old full form, still accepted by the route) and `validateDetails` (the
 * details step). Real: the real AddressForm against spies on window.gtag, window.fbq and the PostHog instance, the
 * instruments of test/checkout-events.test.tsx; no network. The frozen AddressForm.test.tsx takes a reviewed patch, so
 * these assertions live in a new file. Every expectation is a literal written from
 * output/2026-W47/engineering/K242-spec.md ("Codes (exact)"), never computed by the code under test. All data is made up
 * (example.com addresses, "Priya").
 */

const EMPTY = "We need an email address, so we can send your confirmation.";
const SPACE = "Please remove the space from your email address.";
const ONE_AT = "An email address has one @ in it, like name@gmail.com.";
const CHECK = "Please check your email address. It should look like name@gmail.com.";

const CODES = ["email_empty", "email_space", "email_at", "email_format"] as const;
type Code = (typeof CODES)[number];

const LINE: Record<Code, string> = { email_empty: EMPTY, email_space: SPACE, email_at: ONE_AT, email_format: CHECK };

const GOOD: ContactInput = { parentName: "Priya Menon", phone: "9187546483", email: "priya@example.com", childAge: "3", accepted: true };
const withEmail = (email: string): ContactInput => ({ ...GOOD, email });
const detailsWith = (email: string) => ({ parentName: "Priya Menon", childAge: "3", email });

/* ── Pure: the code, and the unchanged line behind it ─────────────────────────────────────── */

/** [what validateContact sees, the code]. Invisible-only values are cleaned first, as the form does. */
const REFUSED: ReadonlyArray<readonly [string, Code]> = [
  ["", "email_empty"],
  ["   ", "email_empty"],
  [normaliseEmail("\u200B\u200B"), "email_empty"],
  [normaliseEmail(" \u2060 \uFEFF "), "email_empty"],
  ["priya menon@example.com", "email_space"],
  ["priya menon@@example.com", "email_space"], // the space is the first reason, ahead of the two @
  ["priya.example.com", "email_at"],
  ["priya@@example.com", "email_at"],
  ["priya@a@example.com", "email_at"],
  ["priya@example", "email_format"],
  ["priya@example..com", "email_format"],
  ["@example.com", "email_format"],
  ["priya@.com", "email_format"],
];

const ACCEPTED = ["priya@example.com", "priya+khelu@mail.co.in", "a@b.co", "Priya@Example.COM", "  priya@example.com  "];

describe("emailRefusal: why an address is refused, as a fixed code (D079)", () => {
  it.each(REFUSED)("%j is refused as %s", (value, code) => {
    expect(emailRefusal(value)).toBe(code);
  });

  it.each(ACCEPTED)("%j is accepted (null)", (value) => {
    expect(emailRefusal(value)).toBeNull();
  });

  it("an empty value is checked before a space, a space before the @ count, the @ count before the shape", () => {
    expect(emailRefusal("")).toBe("email_empty");
    expect(emailRefusal(" ")).toBe("email_empty");
    expect(emailRefusal("a b@@c")).toBe("email_space");
    expect(emailRefusal("a@@c")).toBe("email_at");
    expect(emailRefusal("a@c")).toBe("email_format");
  });

  it.each(REFUSED)("validateContact shows the approved line for %j, unchanged: %s", (value, code) => {
    expect(validateContact(withEmail(value)).email).toBe(LINE[code]);
  });

  it.each(ACCEPTED)("validateContact has no email error for %j", (value) => {
    expect(validateContact(withEmail(value)).email).toBeUndefined();
  });

  it.each(REFUSED)("validateDetails (needEmail) shows the same approved line for %j: %s (D081)", (value, code) => {
    expect(validateDetails(detailsWith(value), true).email).toBe(LINE[code]);
  });

  it.each(ACCEPTED)("validateDetails has no email error for %j", (value) => {
    expect(validateDetails(detailsWith(value), true).email).toBeUndefined();
  });

  it("validateDetails does not ask for the email once the order has one, and still refuses a bad one that was sent", () => {
    expect(validateDetails(detailsWith(""), false).email).toBeUndefined();
    expect(validateDetails(detailsWith("priya@example"), false).email).toBe(CHECK);
  });

  it("the four lines are the four D078 lines, word for word", () => {
    expect(Object.values(LINE)).toEqual([
      "We need an email address, so we can send your confirmation.",
      "Please remove the space from your email address.",
      "An email address has one @ in it, like name@gmail.com.",
      "Please check your email address. It should look like name@gmail.com.",
    ]);
  });
});

/* ── Real: the details form's own emissions ───────────────────────────────────────────────── */

type Emission = { to: "ga4" | "posthog-browser"; name: string; params: Record<string, unknown> };

const win = window as unknown as {
  gtag?: (...a: unknown[]) => void;
  fbq?: (...a: unknown[]) => void;
};
let emitted: Emission[] = [];
let fbqCalls: unknown[][] = [];
let fetchMock: ReturnType<typeof vi.fn>;
let hadScrollIntoView = false;

beforeEach(() => {
  emitted = [];
  fbqCalls = [];
  win.gtag = (...a: unknown[]) => {
    if (a[0] === "event") emitted.push({ to: "ga4", name: a[1] as string, params: (a[2] ?? {}) as Record<string, unknown> });
  };
  win.fbq = (...a: unknown[]) => {
    fbqCalls.push(a);
  };
  registerPostHog({
    capture: (name, params) => emitted.push({ to: "posthog-browser", name, params: params ?? {} }),
    startSessionRecording: () => {},
    stopSessionRecording: () => {},
    get_distinct_id: () => "0199-probe-device",
  });
  fetchMock = vi.fn(async () => {
    throw new Error("a refused form must not call the network");
  });
  vi.stubGlobal("fetch", fetchMock);
  /* jsdom has no scrollIntoView, and a refused submit scrolls to the first invalid field: stubbed here, put back below. */
  hadScrollIntoView = "scrollIntoView" in Element.prototype;
  Element.prototype.scrollIntoView = vi.fn() as unknown as typeof Element.prototype.scrollIntoView;
});

afterEach(() => {
  if (!hadScrollIntoView) delete (Element.prototype as { scrollIntoView?: unknown }).scrollIntoView;
  delete win.gtag;
  delete win.fbq;
  resetPostHogForTests();
  vi.unstubAllGlobals();
});

type User = ReturnType<typeof userEvent.setup>;

/** Fill the details step as a parent would; `address: false` leaves the address empty, `name: ""` the name. */
async function fill(container: HTMLElement, user: User, values: { email?: string; name?: string; address?: boolean }) {
  const type = (name: string, value: string) => user.type(container.querySelector(`[name="${name}"]`)!, value);
  if (values.email) await type("email", values.email);
  if (values.name !== "") await type("parentName", values.name ?? "Priya Menon");
  await type("childAge", "3");
  if (values.address !== false) {
    await type("line1", "12 Test Road");
    await type("pincode", "560076");
    await type("city", "Bengaluru");
    await user.selectOptions(container.querySelector('[name="state"]')!, "Karnataka");
  }
}

const submitButton = (container: HTMLElement) => container.querySelector('button[type="submit"]')!;
const rejections = () => emitted.filter((e) => e.name === "preorder_form_rejected");
const renderForm = (tier = "launch") =>
  render(
    <AddressForm orderRef="KH-A2B3-C4D5" token="tok" tier={tier} phone="9876543210" existing={null} details={{ parentName: "", childAge: "", email: "" }} />,
  ).container;

/** A typed value as a test title, with anything that is not plain ASCII written out, so an invisible character is legible. */
const show = (typed: string) => JSON.stringify(typed).replace(/[^\x20-\x7E]/g, (c) => "\\u" + c.charCodeAt(0).toString(16).toUpperCase().padStart(4, "0"));

/** What phones produce, typed as typed: [the code the form must report, what the parent typed]. */
const TYPED: ReadonlyArray<readonly [Code, string]> = [
  ["email_empty", ""],
  ["email_empty", "\u200B"], // a paste that left only an invisible character
  ["email_space", "Priya Menon@Example.com"],
  ["email_at", "priya.example.com"],
  ["email_at", "priya@@example.com"],
  ["email_format", "priya@example"],
  ["email_format", "priya@example..com"],
];

describe("AddressForm reports the reason an email was refused, and only the reason (Q6)", () => {
  it.each(TYPED.map(([code, typed]) => ({ code, typed, shown: show(typed) })))("$code for $shown: GA4 and PostHog get exactly { tier, fields, email_reason }", async ({ code, typed }) => {
    const user = userEvent.setup();
    const container = renderForm();
    await fill(container, user, { email: typed });
    await user.click(submitButton(container));

    expect(rejections().map((e) => [e.to, e.name, e.params])).toEqual([
      ["ga4", "preorder_form_rejected", { tier: "launch", fields: "email", email_reason: code }],
      ["posthog-browser", "preorder_form_rejected", { tier: "launch", fields: "email", email_reason: code }],
    ]);
    // The key order is the registry's, so the two tools see the same payload.
    for (const e of rejections()) expect(Object.keys(e.params)).toEqual(["tier", "fields", "email_reason"]);
    // Meta receives nothing, and nothing was sent to a server.
    expect(fbqCalls).toEqual([]);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("the tier is the order's, not the page's", async () => {
    const user = userEvent.setup();
    const container = renderForm("blr-aug");
    await fill(container, user, { email: "priya@example" });
    await user.click(submitButton(container));
    expect(rejections().map((e) => e.params.tier)).toEqual(["blr-aug", "blr-aug"]);
  });

  it("an empty save names every field the form asks, in the validators' order, plus email_reason email_empty", async () => {
    const container = renderForm();
    await act(async () => {
      container.querySelector("form")!.requestSubmit();
    });
    const fields = "parentName,childAge,email,line1,city,state,pincode";
    expect(emitted.map((e) => [e.to, e.name, e.params])).toEqual([
      ["ga4", "preorder_form_rejected", { tier: "launch", fields, email_reason: "email_empty" }],
      ["posthog-browser", "preorder_form_rejected", { tier: "launch", fields, email_reason: "email_empty" }],
    ]);
    expect(fbqCalls).toEqual([]);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("the email and another field refused together: fields lists both, with the reason", async () => {
    const user = userEvent.setup();
    const container = renderForm();
    await fill(container, user, { email: "priya@example", name: "" });
    await user.click(submitButton(container));
    expect(rejections().map((e) => [e.to, e.params])).toEqual([
      ["ga4", { tier: "launch", fields: "parentName,email", email_reason: "email_format" }],
      ["posthog-browser", { tier: "launch", fields: "parentName,email", email_reason: "email_format" }],
    ]);
  });

  it("no email_reason when the email is fine: a refused name sends exactly the keys tier and fields", async () => {
    const user = userEvent.setup();
    const container = renderForm();
    await fill(container, user, { email: "priya@example.com", name: "" });
    await user.click(submitButton(container));
    expect(rejections().map((e) => [e.to, e.name, e.params])).toEqual([
      ["ga4", "preorder_form_rejected", { tier: "launch", fields: "parentName" }],
      ["posthog-browser", "preorder_form_rejected", { tier: "launch", fields: "parentName" }],
    ]);
    for (const e of rejections()) expect(Object.keys(e.params)).toEqual(["tier", "fields"]);
    expect(JSON.stringify(emitted)).not.toContain("email_reason");
    expect(fbqCalls).toEqual([]);
  });

  it("a valid save reports no rejection", async () => {
    fetchMock.mockImplementation(async (url: string) => {
      if (url === "/api/preorder/address") return new Response(JSON.stringify({ message: "stop here" }), { status: 400 });
      throw new Error(`unexpected request to ${url}`);
    });
    const user = userEvent.setup();
    const container = renderForm();
    await fill(container, user, { email: "Priya@Example.com." });
    await user.click(submitButton(container));
    expect(emitted.map((e) => e.name)).not.toContain("preorder_form_rejected");
    expect(JSON.stringify(emitted)).not.toContain("email_reason");
  });
});

describe("AddressForm never sends the typed email, or any part of it, in a rejection", () => {
  const parts = (typed: string) => typed.split(/[@.\s]+/).filter((p) => p.length >= 3);

  const visible = TYPED.filter(([, typed]) => typed.replace(/\u200B/g, "") !== "").map(([code, typed]) => ({ code, typed, shown: show(typed) }));
  it.each(visible)("$code for $shown: the typed value and its parts are nowhere in what is emitted", async ({ code, typed }) => {
    const user = userEvent.setup();
    const container = renderForm();
    await fill(container, user, { email: typed });
    await user.click(submitButton(container));

    expect(rejections()).toHaveLength(2);
    const everything = JSON.stringify(emitted).toLowerCase();
    expect(everything).not.toContain(typed.toLowerCase());
    expect(everything).not.toContain(typed.toLowerCase().replace(/\s+/g, ""));
    for (const part of parts(typed)) expect(everything, `the part ${JSON.stringify(part)} leaked`).not.toContain(part.toLowerCase());
    // Names, the address and the child's age of the made-up parent do not leave either.
    expect(everything).not.toMatch(/priya|menon|test road|560076|bengaluru/);
    // The only new value is one of the four codes.
    for (const e of rejections()) expect(CODES).toContain(e.params.email_reason);
    expect(rejections().every((e) => e.params.email_reason === code)).toBe(true);
  });

  it("every value of email_reason across all typed cases is in the closed set of four codes", async () => {
    const seen = new Set<unknown>();
    for (const [, typed] of TYPED) {
      emitted = [];
      const user = userEvent.setup();
      const { container, unmount } = render(
        <AddressForm orderRef="KH-A2B3-C4D5" token="tok" tier="launch" phone="9876543210" existing={null} details={{ parentName: "", childAge: "", email: "" }} />,
      );
      await fill(container, user, { email: typed });
      await user.click(submitButton(container));
      for (const e of rejections()) seen.add(e.params.email_reason);
      unmount();
    }
    expect([...seen].sort()).toEqual([...CODES].sort());
  });
});
