import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DRAFT_KEY } from "@/features/preorder/components/form-draft";
import { PreorderForm } from "@/features/preorder/components/PreorderForm";
import { normalisePhone, validatePhoneStart, validateContact } from "@/features/preorder/lib/validate";
import { registerPostHog, resetPostHogForTests } from "@/lib/posthog";

/**
 * K-272 stage A (D081), the phone step before paying: the Indian WhatsApp number and the live tick, nothing else. The live
 * phone field (no maxlength, no truncating formatter, autocomplete "tel"), the live validator and its live line, the live
 * tick with its live refusal, the live submit labels, `preorder_form_rejected` without an `email_reason`, and a draft that
 * holds only the number. Every expectation is a literal written from output/2026-W47/engineering/K272-spec.md (section 5,
 * rows 20-25 and section 9), never computed by the code under test. The real form, a stubbed fetch, a fake Razorpay
 * (`startCheckout` stubbed), spies on window.gtag and the PostHog instance; no network, no payment.
 */

const startCheckout = vi.hoisted(() => vi.fn());
vi.mock("@/features/preorder/lib/checkout", () => ({ startCheckout }));

const PHONE_LINE = "We need a 10 digit Indian mobile number, the one you use on WhatsApp.";
const TICK_LINE = "Please tick the box to accept the pre-order terms.";

type Emission = { to: "ga4" | "posthog-browser"; name: string; params: Record<string, unknown> };
const win = window as unknown as { gtag?: (...a: unknown[]) => void; fbq?: (...a: unknown[]) => void };
let emitted: Emission[] = [];
let fbqCalls: unknown[][] = [];
let fetchMock: ReturnType<typeof vi.fn>;
let hadScrollIntoView = false;

beforeEach(() => {
  emitted = [];
  fbqCalls = [];
  sessionStorage.clear();
  startCheckout.mockReset();
  startCheckout.mockResolvedValue(true);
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
  fetchMock = vi.fn(async () =>
    new Response(
      JSON.stringify({ orderRef: "KH-A2B3-C4D5", razorpayOrderId: "order_abc", keyId: "rzp_test_x", amountPaise: 49_900, addressToken: "tok", prefill: { contact: "9876543210" } }),
      { status: 200, headers: { "content-type": "application/json" } },
    ),
  );
  vi.stubGlobal("fetch", fetchMock);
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

const phoneField = () => screen.getByLabelText("Indian WhatsApp number") as HTMLInputElement;
const tick = () => screen.getByRole("checkbox") as HTMLInputElement;
const payButton = () => screen.getByRole("button", { name: /^Pay / });
const rejections = () => emitted.filter((e) => e.name === "preorder_form_rejected");
const createOrderBody = () => JSON.parse((fetchMock.mock.calls[0][1] as RequestInit).body as string) as Record<string, unknown>;

const NUMBERS = ["+91 98765 43210", "098765 43210", "+919876543210", "919876543210", "9876543210"];

describe("the phone field is the live one: nothing truncates, nothing reformats", () => {
  it("has no maxlength, no pattern, autocomplete tel, inputmode tel, type tel", () => {
    render(<PreorderForm tier="launch" amountLabel="₹499" />);
    const phone = phoneField();
    expect(phone).not.toHaveAttribute("maxlength");
    expect(phone).not.toHaveAttribute("pattern");
    expect(phone).toHaveAttribute("autocomplete", "tel");
    expect(phone).toHaveAttribute("inputmode", "tel");
    expect(phone).toHaveAttribute("type", "tel");
    expect(phone).toHaveAttribute("name", "phone");
  });

  it.each(NUMBERS)("%s typed stays exactly as typed (no formatter), and normalises to 9876543210", async (typed) => {
    const user = userEvent.setup();
    render(<PreorderForm tier="launch" amountLabel="₹499" />);
    await user.type(phoneField(), typed);
    expect(phoneField().value).toBe(typed);
    expect(normalisePhone(typed)).toBe("9876543210");
  });

  it.each(NUMBERS)("%s pasted stays exactly as pasted, however long", async (pasted) => {
    const user = userEvent.setup();
    render(<PreorderForm tier="launch" amountLabel="₹499" />);
    await user.click(phoneField());
    await user.paste(pasted);
    expect(phoneField().value).toBe(pasted);
  });

  it('"919876543210" is never turned into "91987 65432" (the demo\'s formatter would make a different valid number)', async () => {
    const user = userEvent.setup();
    render(<PreorderForm tier="launch" amountLabel="₹499" />);
    await user.type(phoneField(), "919876543210");
    expect(phoneField().value).toBe("919876543210");
    expect(phoneField().value).not.toBe("91987 65432");
    await user.click(tick());
    await user.click(payButton());
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
    expect(createOrderBody().phone).toBe("919876543210"); // the server normalises it, as it always did
  });

  it.each(NUMBERS)("%s is accepted by the live validator", (typed) => {
    expect(validatePhoneStart({ phone: typed, accepted: true })).toEqual({});
  });

  it.each([["987654321"], ["5876543210"], ["12345"], [""], ["98765 4321"]])("%j is refused with the live line", (typed) => {
    expect(validatePhoneStart({ phone: typed, accepted: true })).toEqual({ phone: PHONE_LINE });
  });

  it("shows the live line under the field for 9 digits, and for a leading 5, and sends nothing", async () => {
    const user = userEvent.setup();
    render(<PreorderForm tier="launch" amountLabel="₹499" />);
    await user.type(phoneField(), "987654321");
    await user.click(tick());
    await user.click(payButton());
    expect(screen.getByText(PHONE_LINE)).toBeInTheDocument();
    await user.clear(phoneField());
    await user.type(phoneField(), "5876543210");
    await user.click(payButton());
    expect(screen.getByText(PHONE_LINE)).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe("the live tick", () => {
  it("is one checkbox with the live words, unticked, and the two policy links", () => {
    const { container } = render(<PreorderForm tier="launch" amountLabel="₹499" />);
    expect(screen.getAllByRole("checkbox")).toHaveLength(1);
    expect(tick().checked).toBe(false);
    expect(tick()).toHaveAttribute("name", "accepted");
    expect(container.querySelector(".kh-check__text")!.textContent).toMatch(
      /^I accept the pre-order terms.* and the refund policy.*, and I am happy to hear about my own order on WhatsApp\.$/,
    );
    expect(screen.getByRole("link", { name: /pre-order terms/ })).toHaveAttribute("href", "https://kheelona.com/terms");
    expect(screen.getByRole("link", { name: /refund policy/ })).toHaveAttribute("href", "https://kheelona.com/refund");
  });

  it("an unticked box is refused with the live line, and nothing is sent", async () => {
    const user = userEvent.setup();
    render(<PreorderForm tier="launch" amountLabel="₹499" />);
    await user.type(phoneField(), "9876543210");
    await user.click(payButton());
    expect(screen.getByText(TICK_LINE)).toBeInTheDocument();
    expect(screen.queryByText(PHONE_LINE)).toBeNull();
    expect(fetchMock).not.toHaveBeenCalled();
    expect(startCheckout).not.toHaveBeenCalled();
  });

  it("the old full form's refusal line for the tick is the same one (validateContact)", () => {
    const refused = validateContact({ parentName: "Priya", phone: "9876543210", email: "p@example.com", childAge: "3", accepted: false });
    expect(refused.accepted).toBe(TICK_LINE);
    expect(validatePhoneStart({ phone: "9876543210", accepted: false }).accepted).toBe(TICK_LINE);
  });
});

describe("the step asks the number and the tick, and sends nothing else", () => {
  it("has no name, email, age or address field", () => {
    const { container } = render(<PreorderForm tier="launch" amountLabel="₹499" />);
    const names = [...container.querySelectorAll("input[name], select[name], textarea[name]")].map((el) => el.getAttribute("name"));
    expect(names).toEqual(["phone", "accepted"]);
  });

  it("sends exactly the number, the tick, the tier and the attribution, never a name, email or age", async () => {
    const user = userEvent.setup();
    render(<PreorderForm tier="launch" amountLabel="₹499" />);
    await user.type(phoneField(), "+91 98765 43210");
    await user.click(tick());
    await user.click(payButton());
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
    const body = createOrderBody();
    expect(Object.keys(body).sort()).toEqual(["accepted", "phDistinctId", "phone", "tier", "utm"]);
    expect(body).toMatchObject({ phone: "+91 98765 43210", accepted: true, tier: "launch" });
    expect(fetchMock.mock.calls[0][0]).toBe("/api/preorder/create-order");
  });

  it("hands Razorpay the number the server prefilled, and opens the window with the server's amount", async () => {
    const user = userEvent.setup();
    render(<PreorderForm tier="launch" amountLabel="₹499" />);
    await user.type(phoneField(), "919876543210");
    await user.click(tick());
    await user.click(payButton());
    await waitFor(() => expect(startCheckout).toHaveBeenCalledTimes(1));
    expect(startCheckout.mock.calls[0][0]).toMatchObject({ amountPaise: 49_900, orderRef: "KH-A2B3-C4D5", prefill: { contact: "9876543210" } });
  });

  it("keeps the live submit labels, word for word", async () => {
    let finish: (r: Response) => void = () => {};
    fetchMock.mockImplementation(() => new Promise<Response>((resolve) => (finish = resolve)));
    const user = userEvent.setup();
    render(<PreorderForm tier="launch" amountLabel="₹499" />);
    expect(screen.getByRole("button", { name: "Pay ₹499 and reserve" })).toBeInTheDocument();
    await user.type(phoneField(), "9876543210");
    await user.click(tick());
    await user.click(payButton());
    expect(screen.getByRole("button", { name: "Setting up your payment…" })).toBeDisabled();
    await act(async () =>
      finish(new Response(JSON.stringify({ orderRef: "KH-A2B3-C4D5", razorpayOrderId: "o", keyId: "k", amountPaise: 49_900, addressToken: "t" }), { status: 200 })),
    );
    await waitFor(() => expect(startCheckout).toHaveBeenCalled());
  });

  it("the full-mode label is the live one", () => {
    render(<PreorderForm tier="full" amountLabel="₹7,999" mode="full" />);
    expect(screen.getByRole("button", { name: "Pay ₹7,999 and pre-order" })).toBeInTheDocument();
  });

  it("an event page (TierCheckout) gets the same phone-first form with its tier and signature", async () => {
    const user = userEvent.setup();
    const { container } = render(<PreorderForm tier="blr-aug" signature="sig" amountLabel="₹99" balanceLabel="₹4,900" />);
    expect([...container.querySelectorAll("input[name]")].map((el) => el.getAttribute("name"))).toEqual(["phone", "accepted"]);
    await user.type(phoneField(), "9876543210");
    await user.click(tick());
    await user.click(payButton());
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
    expect(createOrderBody()).toMatchObject({ tier: "blr-aug", signature: "sig", phone: "9876543210", accepted: true });
  });
});

describe("preorder_form_rejected on the phone step: { tier, fields }, never an email_reason", () => {
  it("an empty submit names the number and the tick, in that order, to GA4 and PostHog", async () => {
    const user = userEvent.setup();
    render(<PreorderForm tier="launch" amountLabel="₹499" />);
    await user.click(payButton());
    expect(rejections().map((e) => [e.to, e.params])).toEqual([
      ["ga4", { tier: "launch", fields: "phone,accepted" }],
      ["posthog-browser", { tier: "launch", fields: "phone,accepted" }],
    ]);
    for (const e of rejections()) expect(Object.keys(e.params)).toEqual(["tier", "fields"]);
    expect(JSON.stringify(emitted)).not.toContain("email_reason");
    expect(fbqCalls).toEqual([]); // never Meta
  });

  it("a bad number alone is named alone, and what was typed never leaves", async () => {
    const user = userEvent.setup();
    render(<PreorderForm tier="launch" amountLabel="₹499" />);
    await user.type(phoneField(), "12345");
    await user.click(tick());
    await user.click(payButton());
    expect(rejections().map((e) => e.params)).toEqual([
      { tier: "launch", fields: "phone" },
      { tier: "launch", fields: "phone" },
    ]);
    expect(JSON.stringify(emitted)).not.toContain("12345");
  });

  it("an unticked box alone is named alone", async () => {
    const user = userEvent.setup();
    render(<PreorderForm tier="launch" amountLabel="₹499" />);
    await user.type(phoneField(), "9876543210");
    await user.click(payButton());
    expect(rejections().map((e) => e.params)).toEqual([
      { tier: "launch", fields: "accepted" },
      { tier: "launch", fields: "accepted" },
    ]);
  });
});

describe("what the phone step keeps in the browser: the number, and nothing else", () => {
  it("the draft holds only the phone (name and email slots empty), never the tick", async () => {
    const user = userEvent.setup();
    render(<PreorderForm tier="launch" amountLabel="₹499" />);
    await user.type(phoneField(), "+91 98765 43210");
    await user.click(tick());
    const draft = JSON.parse(sessionStorage.getItem(DRAFT_KEY)!) as Record<string, unknown>;
    expect(Object.keys(draft).sort()).toEqual(["email", "parentName", "phone", "savedAt", "v"]);
    expect(draft).toMatchObject({ v: 1, parentName: "", phone: "+91 98765 43210", email: "" });
    expect(JSON.stringify(draft)).not.toMatch(/accepted|childAge|true/);
    expect(sessionStorage.length).toBe(1);
    expect(localStorage.length).toBe(0);
    expect(document.cookie).toBe("");
  });
});
