import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AddressForm } from "@/features/preorder/components/AddressForm";
import { CHILD_AGES } from "@/features/preorder/lib/validate";
import { registerPostHog, resetPostHogForTests } from "@/lib/posthog";
import { fakeClient, fakeEnv, type RecordedCall } from "./helpers/fake-supabase";

/**
 * K-272 (D081), the details step on /thanks: the name, the email (while the order has none), the child's age (six buttons,
 * round 3 of 12 December) and the address, with the live validators and messages (K-240 email lines, K-184 PIN and state, K-165/K-182 house number), the
 * email read-only once the order has one, nothing kept in the browser, and the page's head and reassurance by what the
 * order knows. Every expectation is a literal written from output/2026-W47/engineering/K272-spec.md (section 5, rows 51-62
 * and section 9), never computed by the code under test. The real form and the real page against a stubbed fetch and the
 * repo's fake Supabase; no network.
 */

const ref = "KH-A2B3-C4D5";
const PHONE = "9876543210";
const AGE_HINT = "Khelu is for children aged 3+.";
const EMAIL_HINT = "We email your confirmation here.";
const LIVE_REASSURANCE =
  "Your order is already safe. This can wait if you’re in the middle of something: the link in your email brings you straight back here.";
const NO_EMAIL_REASSURANCE = "Your order is already safe. This can wait if you’re in the middle of something: we’ll call you on +91 98765 43210 to take these details.";
const READ_ONLY_NOTE = "To change this email, message us on WhatsApp.";
const D072_LINE = "This PIN code belongs to a different state. Please check your PIN code and state.";
const AGE_LINE = "Please choose your child’s age.";

type Emission = { to: "ga4" | "posthog-browser"; name: string; params: Record<string, unknown> };
const win = window as unknown as { gtag?: (...a: unknown[]) => void };
let emitted: Emission[] = [];
let fetchMock: ReturnType<typeof vi.fn>;
let hadScrollIntoView = false;

beforeEach(() => {
  emitted = [];
  sessionStorage.clear();
  localStorage.clear();
  win.gtag = (...a: unknown[]) => {
    if (a[0] === "event") emitted.push({ to: "ga4", name: a[1] as string, params: (a[2] ?? {}) as Record<string, unknown> });
  };
  registerPostHog({
    capture: (name, params) => emitted.push({ to: "posthog-browser", name, params: params ?? {} }),
    startSessionRecording: () => {},
    stopSessionRecording: () => {},
    get_distinct_id: () => "0199-probe-device",
  });
  fetchMock = vi.fn(async () => new Response(JSON.stringify({ ok: true }), { status: 200 }));
  vi.stubGlobal("fetch", fetchMock);
  hadScrollIntoView = "scrollIntoView" in Element.prototype;
  Element.prototype.scrollIntoView = vi.fn() as unknown as typeof Element.prototype.scrollIntoView;
});

afterEach(() => {
  if (!hadScrollIntoView) delete (Element.prototype as { scrollIntoView?: unknown }).scrollIntoView;
  delete win.gtag;
  resetPostHogForTests();
  vi.unstubAllGlobals();
  cleanup();
});

type User = ReturnType<typeof userEvent.setup>;
type Details = { parentName: string; childAge: string; email: string };
const NONE: Details = { parentName: "", childAge: "", email: "" };
const SAVED_ADDRESS = { line1: "12 Test Road", line2: "Near the park", city: "Bengaluru", state: "Karnataka", pincode: "560076" };

function renderForm(details: Details = NONE, existing: typeof SAVED_ADDRESS | null = null, tier = "launch") {
  return render(<AddressForm orderRef={ref} token="tok" tier={tier} phone={PHONE} existing={existing} details={details} />).container;
}
const field = (container: HTMLElement, name: string) => container.querySelector<HTMLInputElement>(`[name="${name}"]`)!;
const ageButtons = (container: HTMLElement) => [...container.querySelectorAll<HTMLInputElement>('input[name="childAge"]')];
const checkedAge = (container: HTMLElement) => ageButtons(container).find((r) => r.checked)?.value ?? null;
const chooseAge = (container: HTMLElement, user: User, age: string) => user.click(container.querySelector(`input[name="childAge"][value="${age}"]`)!);
async function type(container: HTMLElement, user: User, name: string, value: string) {
  await user.clear(field(container, name));
  if (value) await user.type(field(container, name), value);
}
async function fillAddress(container: HTMLElement, user: User, over: Partial<typeof SAVED_ADDRESS> = {}) {
  const a = { ...SAVED_ADDRESS, line2: "", ...over };
  await type(container, user, "line1", a.line1);
  await type(container, user, "pincode", a.pincode);
  await type(container, user, "city", a.city);
  await user.selectOptions(container.querySelector('[name="state"]')!, a.state);
}
async function fillAll(container: HTMLElement, user: User, over: { email?: string; name?: string; age?: string; address?: Partial<typeof SAVED_ADDRESS> } = {}) {
  if (field(container, "email")) await type(container, user, "email", over.email ?? "priya@example.com");
  await type(container, user, "parentName", over.name ?? "Priya Menon");
  await chooseAge(container, user, over.age ?? "4");
  await fillAddress(container, user, over.address);
}
const save = (container: HTMLElement) => container.querySelector('button[type="submit"]')!;
const saveCalls = () => fetchMock.mock.calls.filter(([url]) => url === "/api/preorder/address");
const saveBody = () => JSON.parse((saveCalls()[0][1] as RequestInit).body as string) as Record<string, unknown>;
const rejections = () => emitted.filter((e) => e.name === "preorder_form_rejected");
const message = (container: HTMLElement, name: string) => {
  if (name === "childAge") return container.querySelector(".ks-age__error")?.textContent ?? null;
  const input = field(container, name) ?? container.querySelector(`[name="${name}"]`)!;
  return input.getAttribute("aria-invalid") === "true" ? (document.getElementById(input.getAttribute("aria-describedby")!)?.textContent ?? null) : null;
};

describe("what the form asks, in order, and when", () => {
  it("an order with nothing yet: name, email, the child's age (six buttons), house and street, landmark, PIN code, city, state (the demo's order)", () => {
    const container = renderForm();
    expect([...new Set([...container.querySelectorAll("input[name], select[name]")].map((el) => el.getAttribute("name")))]).toEqual([
      "parentName", "email", "childAge", "line1", "line2", "pincode", "city", "state",
    ]);
    expect([...container.querySelectorAll("label")].map((l) => l.textContent)).toEqual([
      "Your name", "Email", "3", "4", "5", "6", "7", "7+", "Flat or house, and street", "Landmark or area (optional)", "PIN code", "City or town", "State",
    ]);
    expect(container.querySelector(".ks-age legend")!.textContent).toBe("Your child’s age");
    expect(field(container, "email")).toHaveAttribute("type", "email");
    expect(field(container, "email")).toHaveAttribute("autocomplete", "email");
    expect(field(container, "parentName")).toHaveAttribute("autocomplete", "name");
    // the name and the email share the demo's two-column row; the PIN code, city and state its three-column row
    expect(container.querySelector(".ks-rd-grid2 [name='parentName']")).not.toBeNull();
    expect(container.querySelector(".ks-rd-grid2 [name='email']")).not.toBeNull();
    expect(["pincode", "city", "state"].every((name) => container.querySelector(`.ks-rd-grid3 [name='${name}']`))).toBe(true);
  });

  it("the live hints: the email line, and under the age buttons the line with 3+ (never 3 to 7)", () => {
    const container = renderForm();
    expect(field(container, "email")).toHaveAccessibleDescription(EMAIL_HINT);
    expect(container.querySelector(".ks-age__hint")!.textContent).toBe(AGE_HINT);
    expect(container.querySelector(".ks-age")).toHaveAccessibleDescription(AGE_HINT);
    expect(container.textContent).not.toContain("3 to 7");
  });

  it("the child's age is six buttons in a fieldset, 3 4 5 6 7 7+, none chosen yet, no Other and none under three", () => {
    const container = renderForm();
    expect(container.querySelector("fieldset.ks-age")).not.toBeNull();
    expect(ageButtons(container).map((r) => [r.type, r.value])).toEqual(CHILD_AGES.map((age) => ["radio", age]));
    expect(CHILD_AGES).toEqual(["3", "4", "5", "6", "7", "7+"]);
    expect(checkedAge(container)).toBeNull();
    expect(container.textContent).not.toMatch(/Other|\b[012]\b/);
  });

  it("the PIN field takes 7 characters, so '560 041' fits", () => {
    expect(field(renderForm(), "pincode")).toHaveAttribute("maxlength", "7");
  });

  it.each([
    ["the email", { parentName: "Priya Menon", childAge: "4", email: "" }, SAVED_ADDRESS],
    ["the name", { parentName: "", childAge: "4", email: "priya@example.com" }, SAVED_ADDRESS],
    ["the child's age", { parentName: "Priya Menon", childAge: "", email: "priya@example.com" }, SAVED_ADDRESS],
    ["the address", { parentName: "Priya Menon", childAge: "4", email: "priya@example.com" }, null],
  ])("shows the form when %s is missing, with what the order has already filled in", (_what, details, existing) => {
    const container = renderForm(details, existing);
    expect(container.querySelector("form")).not.toBeNull();
    expect(container.querySelector('button[type="submit"]')).not.toBeNull();
    if (details.parentName) expect(field(container, "parentName").value).toBe("Priya Menon");
    if (details.childAge) expect(checkedAge(container)).toBe("4");
    if (existing) expect(field(container, "line1").value).toBe("12 Test Road");
  });

  it("opens on the saved card when the order has all four details and its address", () => {
    const container = renderForm({ parentName: "Priya Menon", childAge: "4", email: "priya@example.com" }, SAVED_ADDRESS);
    expect(container.querySelector("form")).toBeNull();
    expect(screen.getByText("We have your address.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Change it here instead" })).toBeInTheDocument();
  });
});

describe("the email an order already has is shown, never asked or sent again", () => {
  const KNOWN: Details = { parentName: "", childAge: "", email: "priya@example.com" };

  it("is not an input: the address is text, with the new line and the WhatsApp link", () => {
    const container = renderForm(KNOWN);
    expect(container.querySelector('[name="email"]')).toBeNull();
    expect(screen.getByText("priya@example.com")).toBeInTheDocument();
    const note = screen.getByText(/To change this email,/);
    expect(note.textContent).toBe(READ_ONLY_NOTE);
    expect(note.querySelector("a")!.textContent).toBe("message us on WhatsApp");
    expect(note.querySelector("a")!.getAttribute("href")).toMatch(/^https:\/\/wa\.me\//);
  });

  it("is not re-sent with the save", async () => {
    const user = userEvent.setup();
    const container = renderForm(KNOWN);
    await fillAll(container, user);
    await user.click(save(container));
    await waitFor(() => expect(saveCalls()).toHaveLength(1));
    expect(saveBody().email).toBe("");
    expect(saveBody()).toMatchObject({ orderRef: ref, token: "tok", parentName: "Priya Menon", childAge: "4" });
  });

  it("uses the live reassurance (the link in the email), not the founder's call", () => {
    const container = renderForm(KNOWN);
    expect(container.textContent).toContain(LIVE_REASSURANCE);
    expect(container.textContent).not.toContain("we’ll call you");
  });

  it("an order with no email yet reassures that the founder calls the WhatsApp number", () => {
    const container = renderForm();
    expect(container.textContent).toContain(NO_EMAIL_REASSURANCE);
    expect(container.textContent).not.toContain("the link in your email");
  });

  it("after a save that gave the email, it is read-only when the parent reopens the form", async () => {
    const user = userEvent.setup();
    const container = renderForm();
    await fillAll(container, user);
    await user.click(save(container));
    await user.click(await screen.findByRole("button", { name: "Change it here instead" }));
    expect(container.querySelector('[name="email"]')).toBeNull();
    expect(screen.getByText("priya@example.com")).toBeInTheDocument();
    expect(container.textContent).toContain(LIVE_REASSURANCE);
  });
});

describe("the live validators and their messages (K-240, K-184, K-165, K-182)", () => {
  it('"Asha @ Gmail.com" is sent as asha@gmail.com', async () => {
    const user = userEvent.setup();
    const container = renderForm();
    await fillAll(container, user, { email: "Asha @ Gmail.com" });
    await user.click(save(container));
    await waitFor(() => expect(saveCalls()).toHaveLength(1));
    expect(saveBody().email).toBe("asha@gmail.com");
  });

  it("a trailing full stop and an invisible character are removed before the check and the request", async () => {
    const user = userEvent.setup();
    const container = renderForm();
    await fillAll(container, user, { email: "\u200BAsha@Gmail.com." });
    await user.click(save(container));
    await waitFor(() => expect(saveCalls()).toHaveLength(1));
    expect(saveBody().email).toBe("asha@gmail.com");
  });

  it.each([
    ["", "We need an email address, so we can send your confirmation."],
    ["asha menon@gmail.com", "Please remove the space from your email address."],
    ["asha.gmail.com", "An email address has one @ in it, like name@gmail.com."],
    ["asha@gmail", "Please check your email address. It should look like name@gmail.com."],
  ])("email %j: %s", async (typed, line) => {
    const user = userEvent.setup();
    const container = renderForm();
    await fillAll(container, user, { email: typed });
    await user.click(save(container));
    expect(message(container, "email")).toBe(line);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('a house called "10" is accepted (K-165, K-182)', async () => {
    const user = userEvent.setup();
    const container = renderForm();
    await fillAll(container, user, { address: { line1: "10" } });
    await user.click(save(container));
    await waitFor(() => expect(saveCalls()).toHaveLength(1));
    expect(saveBody().line1).toBe("10");
  });

  it('a PIN code written "560 041" is accepted and sent as 560041', async () => {
    const user = userEvent.setup();
    const container = renderForm();
    await fillAll(container, user, { address: { pincode: "560 041" } });
    expect(field(container, "pincode").value).toBe("560 041");
    await user.click(save(container));
    await waitFor(() => expect(saveCalls()).toHaveLength(1));
    expect(saveBody().pincode).toBe("560041");
  });

  it("560041 with Maharashtra is refused with the D072 line, nothing sent", async () => {
    const user = userEvent.setup();
    const container = renderForm();
    await fillAll(container, user, { address: { pincode: "560041", state: "Maharashtra" } });
    await user.click(save(container));
    expect(message(container, "pincode")).toBe(D072_LINE);
    expect(fetchMock).not.toHaveBeenCalled();
    expect(rejections().map((e) => e.params.fields)).toEqual(["pincode", "pincode"]);
  });

  it("560041 with Karnataka is accepted", async () => {
    const user = userEvent.setup();
    const container = renderForm();
    await fillAll(container, user, { address: { pincode: "560041", state: "Karnataka" } });
    await user.click(save(container));
    await waitFor(() => expect(saveCalls()).toHaveLength(1));
  });

  it.each(["3", "4", "5", "6", "7", "7+"])("age %s is chosen, sent as that text, and never anything else", async (age) => {
    const user = userEvent.setup();
    const container = renderForm();
    await fillAll(container, user, { age });
    expect(checkedAge(container)).toBe(age);
    await user.click(save(container));
    await waitFor(() => expect(saveCalls()).toHaveLength(1));
    expect(saveBody().childAge).toBe(age);
  });

  it("no choice is refused with the demo's line, under the buttons, nothing sent; choosing one clears it", async () => {
    const user = userEvent.setup();
    const container = renderForm();
    await fillAll(container, user);
    ageButtons(container).forEach((r) => (r.checked = false));
    await user.click(save(container));
    expect(message(container, "childAge")).toBe(AGE_LINE);
    expect(container.querySelector(".ks-age--error")).not.toBeNull();
    expect(fetchMock).not.toHaveBeenCalled();
    expect(rejections().map((e) => e.params.fields)).toEqual(["childAge", "childAge"]);
    await chooseAge(container, user, "5");
    expect(message(container, "childAge")).toBeNull();
  });

  it("an age the order already has is checked only if it is one of the six", () => {
    expect(checkedAge(renderForm({ parentName: "Priya Menon", childAge: "7+", email: "p@example.com" }))).toBe("7+");
    cleanup();
    expect(checkedAge(renderForm({ parentName: "Priya Menon", childAge: "2 and a half", email: "p@example.com" }))).toBeNull();
  });

  it("an empty save names every field with the live lines, and moves nothing to the server", async () => {
    const user = userEvent.setup();
    const container = renderForm();
    await user.click(save(container));
    expect(message(container, "parentName")).toBe("We need a name to put on the order.");
    expect(message(container, "childAge")).toBe(AGE_LINE);
    expect(message(container, "line1")).toBe("We need the flat or house and the street.");
    expect(message(container, "city")).toBe("Which city or town?");
    expect(message(container, "state")).toBe("Pick your state from the list.");
    expect(message(container, "pincode")).toBe("A PIN code is six digits, and never starts with a zero.");
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe("preorder_form_rejected from the details step: email_reason only where there is an email field", () => {
  it("an order that already has its email never sends an email_reason, whatever else is refused", async () => {
    const user = userEvent.setup();
    const container = renderForm({ parentName: "", childAge: "", email: "priya@example.com" });
    await user.click(save(container));
    expect(rejections().map((e) => [e.to, Object.keys(e.params)])).toEqual([
      ["ga4", ["tier", "fields"]],
      ["posthog-browser", ["tier", "fields"]],
    ]);
    expect(rejections()[0].params.fields).toBe("parentName,childAge,line1,city,state,pincode");
    expect(JSON.stringify(emitted)).not.toContain("email_reason");
  });

  it("an order with no email, a refused email: the reason code and the order's tier, GA4 and PostHog only", async () => {
    const user = userEvent.setup();
    const container = renderForm(NONE, null, "full");
    await fillAll(container, user, { email: "asha@gmail" });
    await user.click(save(container));
    expect(rejections().map((e) => [e.to, e.params])).toEqual([
      ["ga4", { tier: "full", fields: "email", email_reason: "email_format" }],
      ["posthog-browser", { tier: "full", fields: "email", email_reason: "email_format" }],
    ]);
    expect(JSON.stringify(emitted)).not.toMatch(/asha|gmail/i);
  });

  it("a refused save is the only thing that fires it: a good save fires preorder_address_saved once to each, and no rejection", async () => {
    const user = userEvent.setup();
    const container = renderForm();
    await fillAll(container, user);
    await user.click(save(container));
    await screen.findByText("We have your address.");
    expect(rejections()).toEqual([]);
    expect(emitted.filter((e) => e.name === "preorder_address_saved").map((e) => [e.to, e.params])).toEqual([
      ["ga4", { transaction_id: ref }],
      ["posthog-browser", { transaction_id: ref }],
    ]);
  });
});

describe("what the details step keeps in the browser and sends to trackers: none of it", () => {
  it("stores nothing in sessionStorage, localStorage or cookies, typed or saved", async () => {
    const user = userEvent.setup();
    const container = renderForm();
    await fillAll(container, user, { email: "priya@example.com", name: "Priya Menon", age: "6", address: { line1: "ADDR_SENTINEL_k2m" } });
    expect(sessionStorage.length).toBe(0);
    expect(localStorage.length).toBe(0);
    await user.click(save(container));
    await screen.findByText("We have your address.");
    expect(sessionStorage.length).toBe(0);
    expect(localStorage.length).toBe(0);
    expect(document.cookie).toBe("");
  });

  it("no tracker call carries the child's age, the address, the name or the email", async () => {
    const user = userEvent.setup();
    const container = renderForm();
    await fillAll(container, user, { email: "priya@example.com", name: "Priya Menon", age: "6", address: { line1: "ADDR_SENTINEL_k2m" } });
    await user.click(save(container));
    await screen.findByText("We have your address.");
    const everything = JSON.stringify(emitted);
    expect(everything).not.toMatch(/ADDR_SENTINEL_k2m|Priya|priya@example\.com|Bengaluru|560076|childAge|child_age/);
  });

  it("the details form does not draft: typing a name and choosing an age writes no key", async () => {
    const user = userEvent.setup();
    const container = renderForm();
    await user.type(field(container, "parentName"), "Priya");
    await chooseAge(container, user, "4");
    expect(sessionStorage.getItem("kh_preorder_draft")).toBeNull();
  });
});

/* ── The page: head and reassurance by what the order knows ─────────────────────────────────── */

let calls: RecordedCall[] = [];
let results: Record<string, { data?: unknown; error?: unknown }> = {};
let cookieValue: string | undefined;
vi.mock("@/lib/store/db", () => ({ db: () => fakeClient(results, calls) }));
vi.mock("@/lib/store/env", () => ({ storeEnv: () => fakeEnv }));
vi.mock("next/headers", () => ({
  cookies: async () => ({ get: (name: string) => (cookieValue ? { name, value: cookieValue } : undefined) }),
}));

const { default: ThanksPage } = await import("@/app/store/thanks/page");
const { signAddressToken } = await import("@/lib/store/signing");
const { formatThanksSession } = await import("@/lib/store/thanks-session");

function arrange(over: Record<string, unknown>) {
  calls = [];
  cookieValue = formatThanksSession(ref, signAddressToken(fakeEnv.signingSecret, ref, Date.now() + 3_600_000))!;
  results = {
    "preorders.select": {
      data: {
        order_ref: ref, tier: "launch", amount_paise: 49_900, status: "paid", phone: PHONE, email: "", parent_name: "", child_age: "", address: null,
        created_at: "2026-12-12T10:00:00+00:00", ...over,
      },
    },
  };
}

describe("/thanks by what the order knows", () => {
  it("paid, no email yet: the banner is the demo's and names no email, and the form asks for the email", async () => {
    arrange({});
    const { container } = render(await ThanksPage());
    expect(container.querySelector(".ks-rd-paid b")!.textContent).toBe("₹499 paid. Your Khelu is reserved.");
    expect(container.querySelector(".ks-thanks__lede")).toBeNull();
    expect(container.textContent).not.toContain("on its way to");
    expect(container.querySelector('[name="email"]')).not.toBeNull();
    expect(container.textContent).toContain(NO_EMAIL_REASSURANCE);
    expect(container.querySelector(".ph-no-capture.ph-mask form")).not.toBeNull(); // the details sit inside the privacy container
  });

  it("paid, email known, nothing else: the same banner, the email shown read-only, the live reassurance", async () => {
    arrange({ email: "priya@example.com" });
    const { container } = render(await ThanksPage());
    expect(container.querySelector(".ks-rd-paid b")!.textContent).toBe("₹499 paid. Your Khelu is reserved.");
    expect(container.querySelector('[name="email"]')).toBeNull();
    expect(container.textContent).toContain(READ_ONLY_NOTE);
    expect(container.textContent).toContain(LIVE_REASSURANCE);
  });

  it("created (the webhook is not in yet): the confirming head and the same details form", async () => {
    arrange({ status: "created" });
    const { container } = render(await ThanksPage());
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Thank you. We are confirming it now.");
    expect(container.querySelector('[name="email"]')).not.toBeNull();
    expect(container.querySelector('button[type="submit"]')).not.toBeNull();
  });

  it("an order with everything but the email still shows the form (email is one of the four)", async () => {
    arrange({ parent_name: "Priya Menon", child_age: "4", address: SAVED_ADDRESS });
    const { container } = render(await ThanksPage());
    expect(container.querySelector("form")).not.toBeNull();
    expect(screen.getByRole("heading", { level: 1, name: "Where should we send it?" })).toBeInTheDocument();
  });

  it("an order with all four and its address is the done state: All set, the lede, the summary rows and the two buttons, no form", async () => {
    arrange({ email: "priya@example.com", parent_name: "Priya Menon", child_age: "4", address: SAVED_ADDRESS });
    const { container } = render(await ThanksPage());
    expect(container.querySelector("form")).toBeNull();
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("All set, Priya.");
    expect(container.querySelector(".ks-rd-done .ks-rd-pane__lead")!.textContent).toBe("Khelu is reserved for you. Your confirmation is on its way to priya@example.com.");
    expect(container.textContent).not.toMatch(/WhatsApp and email|sent the details to WhatsApp/);
    expect(Array.from(container.querySelectorAll(".ks-rd-sum > div")).map((row) => [row.querySelector("dt")!.textContent, row.querySelector("dd")!.textContent])).toEqual([
      ["Order", ref],
      ["Paid today", "₹499refundable until dispatch"],
      ["Before delivery", "₹4,500by a payment link on WhatsApp and by email"],
      ["Delivering to", "12 Test Road, Near the park, Bengaluru, Karnataka 560076"],
      ["When", "Lot 1 arrives before 21 February 2027"], // the store's live delivery line for this order's date
    ]);
    expect(Array.from(container.querySelectorAll(".ks-rd-done__row > *")).map((el) => el.textContent)).toEqual(["Change details", "Back to kheelona.com →"]);
    expect(container.querySelector(".ks-rd-done__row a")!.getAttribute("href")).toBe("https://kheelona.com");
    expect(container.querySelectorAll(".ks-rd-steps li.is-done")).toHaveLength(3);
  });

  it("a full-payment order's balance row says so in the live words, with no note", async () => {
    arrange({ tier: "full", amount_paise: 799_900, email: "priya@example.com", parent_name: "Priya Menon", child_age: "4", address: SAVED_ADDRESS });
    const { container } = render(await ThanksPage());
    const balance = Array.from(container.querySelectorAll(".ks-rd-sum > div")).find((row) => row.querySelector("dt")!.textContent === "Before delivery")!;
    expect(balance.querySelector("dd")!.textContent).toBe("Nothing. You have paid in full");
    expect(balance.querySelector("small")).toBeNull();
  });

  it("'Change details' opens the form again, prefilled, under the details heading; saving shows the done screen again", async () => {
    arrange({ email: "priya@example.com", parent_name: "Priya Menon", child_age: "7+", address: SAVED_ADDRESS });
    const user = userEvent.setup();
    const { container } = render(await ThanksPage());
    await user.click(screen.getByRole("button", { name: "Change details" }));
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Where should we send it?");
    expect(field(container, "parentName").value).toBe("Priya Menon");
    expect(checkedAge(container)).toBe("7+");
    expect(field(container, "line1").value).toBe("12 Test Road");
    expect(container.querySelector('[name="email"]')).toBeNull(); // the email is read-only once the order has one
    expect(container.textContent).toContain(LIVE_REASSURANCE);
  });

  it("the details state prints ONE lead under its heading: the reassurance, not the step's old intro", async () => {
    arrange({});
    const { container } = render(await ThanksPage());
    const section = container.querySelector("section#address")!;
    expect(section.querySelector("h1")!.textContent).toBe("Where should we send it?");
    expect(Array.from(section.querySelectorAll("p.ks-thanks__intro")).map((p) => p.textContent)).toEqual([NO_EMAIL_REASSURANCE]);
    expect(container.textContent).not.toContain("One last thing, and it takes under a minute");
  });

  it("the banner names the order and the WhatsApp number as the parent reads it, grouped; the step bar is at 3", async () => {
    arrange({});
    const { container } = render(await ThanksPage());
    expect(container.querySelector(".ks-rd-paid__meta")!.textContent).toBe("Order KH-A2B3-C4D5 · +91 98765 43210");
    expect(Array.from(container.querySelectorAll(".ks-rd-steps li")).map((li) => li.className)).toEqual(["is-done", "is-done", "is-now"]);
    expect(container.querySelector(".ks-rd-steps li.is-now")!.textContent).toBe("3Delivery");
  });

  it("an unconfirmed order keeps the live confirming head, its order card inside the card, and the step bar at 2", async () => {
    arrange({ status: "created" });
    const { container } = render(await ThanksPage());
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Thank you. We are confirming it now.");
    expect(container.querySelector(".ks-rd-co section.ks-order")).not.toBeNull();
    expect(container.querySelector(".ks-rd-steps li.is-now")!.textContent).toBe("2Pay ₹499");
  });
});
