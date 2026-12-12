import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import postcss from "postcss";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AddressForm } from "@/features/preorder/components/AddressForm";
import { PreorderForm } from "@/features/preorder/components/PreorderForm";
import { fakeClient, fakeEnv, type RecordedCall } from "./helpers/fake-supabase";
import { readRepoFile } from "./e2e/support/repo";

/**
 * K-272 (D081, round 3 of 12 December, the CMO's review): (1) /thanks shows the store's product card beside the order card from 900 px,
 * hidden and lazy below that, with no order data in it; (2) the details step's heading is the demo's, "Where should we send it?", in the
 * confirming state too; (3) "Your payment is still open." is one row, the icon beside the title, with the two buttons under it; (4) a
 * refused submit takes the reader to the first refused field AFTER the errors are drawn, on the first refusal as on every later one
 * (the handler used to look for the field before React had rendered its error, so the first refusal scrolled nowhere).
 */

const ref = "KH-A2B3-C4D5";
const PHONE = "9876543210";
const css = postcss.parse(readRepoFile("src/components/sections/store/StoreRedesign/store-redesign.css"));
function declared(selector: string, media?: string): Record<string, string> {
  const out: Record<string, string> = {};
  css.walkRules((rule) => {
    const parent = rule.parent;
    const where = parent?.type === "atrule" ? (parent as postcss.AtRule).params : undefined;
    if (rule.selector !== selector || where !== media) return;
    rule.walkDecls((decl) => {
      out[decl.prop] = decl.value;
    });
  });
  return out;
}

/* ── The page ─────────────────────────────────────────────────────────────────────────────── */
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

function arrange(over: Record<string, unknown>) {
  calls = [];
  cookieValue = formatThanksSession(ref, signAddressToken(fakeEnv.signingSecret, ref, Date.now() + 3_600_000))!;
  results = {
    "preorders.select": {
      data: { order_ref: ref, tier: "launch", amount_paise: 49_900, status: "paid", phone: PHONE, email: "", parent_name: "", child_age: "", address: null, created_at: "2026-12-12T10:00:00+00:00", ...over },
    },
  };
}
const FULL = { email: "priya@example.com", parent_name: "Priya Menon", child_age: "4", address: { line1: "12 Test Road", line2: "", city: "Bengaluru", state: "Karnataka", pincode: "560076" } };

afterEach(() => cleanup());

describe("/thanks beside the order card: the store's product card from 900 px", () => {
  it.each([
    ["the details state", {}],
    ["the done state", FULL],
    ["the confirming state", { status: "created" }],
  ])("%s has the card once, as an aside with an h2, and the page keeps its one h1", async (_name, over) => {
    arrange(over);
    const { container } = render(await ThanksPage());
    const aside = container.querySelectorAll("aside.ks-rd-prod.ks-rd-prod--aside");
    expect(aside).toHaveLength(1);
    expect(aside[0].querySelector("h2.ks-rd-prod__title")!.textContent).toBe("Bring Khelu home.");
    expect(container.querySelectorAll("h1")).toHaveLength(1);
    expect(aside[0].textContent).toContain("Khelu by Kheelona · Ages 3+");
  });

  it("holds no order data, and its picture is lazy and never the high-priority one, so a phone does not fetch it", async () => {
    arrange(FULL);
    const { container } = render(await ThanksPage());
    const aside = container.querySelector("aside.ks-rd-prod")!;
    expect(aside.textContent).not.toMatch(new RegExp(`${ref}|Priya|priya@example|Bengaluru|560076|${PHONE}`));
    const img = aside.querySelector("img")!;
    expect(img.getAttribute("loading")).toBe("lazy");
    expect(img.getAttribute("fetchpriority")).not.toBe("high");
  });

  it("is hidden below 900 px and sits in the two-column grid from 900 px (the stylesheet)", () => {
    expect(declared(".ks-rd-prod--aside")).toEqual({ display: "none" });
    expect(declared(".ks-rd .ks-thanks", "(min-width: 900px)")).toMatchObject({ display: "grid" });
    expect(declared(".ks-rd .ks-thanks .ks-rd-prod--aside", "(min-width: 900px)")).toEqual({ display: "grid" });
    expect(declared(".ks-rd .ks-thanks .ks-thanks__col", "(min-width: 900px)")).toMatchObject({ "max-width": "none" });
  });

  it("is not on the states that carry no order: a link that is needed, an order that cannot be opened", async () => {
    cookieValue = undefined;
    results = {};
    expect(render(await ThanksPage()).container.querySelector("aside.ks-rd-prod")).toBeNull();
    cleanup();
    arrange({});
    results["preorders.select"] = { data: null };
    expect(render(await ThanksPage()).container.querySelector("aside.ks-rd-prod")).toBeNull();
  });
});

describe("the details step's heading, in every state", () => {
  it("confirming (the payment is not confirmed yet): the demo's heading, with the call-back line in the form", async () => {
    arrange({ status: "created" });
    const { container } = render(await ThanksPage());
    expect(screen.getByRole("heading", { level: 2, name: "Where should we send it?" })).toBeInTheDocument();
    expect(container.textContent).not.toContain("Where should it go?");
    expect(container.textContent).toContain("we’ll call you on +91 98765 43210 to take these details.");
  });
});

describe("the payment still open: one row, the icon beside the title, the buttons under it (the stylesheet)", () => {
  it("is a two-column grid whose content dissolves into it, so the title shares the icon's row and the actions span both", () => {
    expect(declared(".ks-pay-open")).toMatchObject({ "grid-template-columns": "auto minmax(0, 1fr)", "text-align": "left" });
    expect(declared(".ks-pay-open .kh-alert__content")).toEqual({ display: "contents" });
    expect(declared(".ks-pay-open .ks-inapp__action")).toMatchObject({ "grid-column": "1 / -1", "justify-content": "flex-start" });
  });
});

/* ── The first refusal reaches the field ──────────────────────────────────────────────────── */
describe("a refusal takes the reader to the first refused field after the errors are drawn", () => {
  const seen: Element[] = [];
  let hadScroll = false;
  let original: typeof Element.prototype.scrollIntoView;
  beforeEach(() => {
    seen.length = 0;
    hadScroll = "scrollIntoView" in Element.prototype;
    original = Element.prototype.scrollIntoView;
    Element.prototype.scrollIntoView = vi.fn(function (this: Element) {
      // the error is already in the DOM when this runs
      seen.push(this);
    }) as unknown as typeof Element.prototype.scrollIntoView;
    vi.stubGlobal("fetch", vi.fn());
  });
  afterEach(() => {
    if (hadScroll) Element.prototype.scrollIntoView = original;
    else delete (Element.prototype as { scrollIntoView?: unknown }).scrollIntoView;
    vi.unstubAllGlobals();
  });

  it("the details step: the first empty save focuses and scrolls to the name, and the second does it again", async () => {
    const user = userEvent.setup();
    const { container } = render(<AddressForm orderRef={ref} token="t" tier="launch" phone={PHONE} details={{ parentName: "", childAge: "", email: "" }} />);
    await user.click(container.querySelector('button[type="submit"]')!);
    const name = container.querySelector<HTMLInputElement>('[name="parentName"]')!;
    expect(name).toHaveAttribute("aria-invalid", "true");
    expect(seen).toEqual([name]);
    expect(document.activeElement).toBe(name);
    await user.click(container.querySelector('button[type="submit"]')!);
    expect(seen).toEqual([name, name]);
  });

  it("the phone step: the first empty submit focuses and scrolls to the number", async () => {
    const user = userEvent.setup();
    const { container } = render(<PreorderForm tier="launch" amountLabel="₹499" />);
    await user.click(container.querySelector('button[type="submit"]')!);
    const phone = container.querySelector<HTMLInputElement>('[name="phone"]')!;
    expect(phone).toHaveAttribute("aria-invalid", "true");
    expect(seen).toEqual([phone]);
    expect(document.activeElement).toBe(phone);
  });

  it("a refusal in the age buttons alone goes to the first button", async () => {
    const user = userEvent.setup();
    const { container } = render(<AddressForm orderRef={ref} token="t" tier="launch" phone={PHONE} existing={FULL.address} details={{ parentName: "Priya Menon", childAge: "", email: "p@example.com" }} />);
    await user.click(container.querySelector('button[type="submit"]')!);
    const first = container.querySelector<HTMLInputElement>('input[name="childAge"]')!;
    expect(seen).toEqual([first]);
    expect(document.activeElement).toBe(first);
  });
});
