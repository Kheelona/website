import { cleanup, render } from "@testing-library/react";
import type { ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import postcss from "postcss";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MARKETING_ORIGIN } from "@/config/env";
import { StoreShell } from "@/layouts/StoreShell/StoreShell";
import { buildOffer } from "@/lib/offer/offer";
import { fakeClient, fakeEnv, type RecordedCall } from "./helpers/fake-supabase";
import { readRepoFile } from "./e2e/support/repo";

/**
 * K-272 round 4 (the founder on a phone, 12 December 2026): (A) /thanks on phones at the store card's scale; (B) the kheelona.com footer on /thanks
 * without its Pre-order button and price lines; (C) the footer's phone links at 14 px, regular weight; (D) the store legal block not shown on `/`
 * and /thanks (CSS only, scoped to the redesigned pages: StoreShell and its five-link contract are untouched). jsdom applies no stylesheet, so the
 * look is held by reading the rules; the structure by rendering the pages.
 */

const ref = "KH-A2B3-C4D5";
let calls: RecordedCall[] = [];
let results: Record<string, { data?: unknown }> = {};
let cookieValue: string | undefined;
const env = vi.hoisted(() => ({ value: null as unknown }));
vi.mock("@/lib/store/db", () => ({ db: () => fakeClient(results, calls) }));
vi.mock("@/lib/store/env", () => ({ storeEnv: () => env.value }));
vi.mock("@/lib/store/mode", () => ({ preorderMode: async () => "token", FULL_TIER: "full" }));
vi.mock("@/lib/offer/get-offer", () => ({ getOffer: async () => buildOffer("token") }));
vi.mock("@/features/preorder/lib/checkout", () => ({ startCheckout: vi.fn() }));
vi.mock("next/headers", () => ({
  cookies: async () => ({ get: (name: string) => (cookieValue ? { name, value: cookieValue } : undefined) }),
}));
const { default: ThanksPage } = await import("@/app/store/thanks/page");
const { default: StorePage } = await import("@/app/store/page");
const { signAddressToken } = await import("@/lib/store/signing");
const { formatThanksSession } = await import("@/lib/store/thanks-session");

const ADDRESS = { line1: "12 Test Road", line2: "", city: "Bengaluru", state: "Karnataka", pincode: "560076" };
function arrange(over: Record<string, unknown> | null) {
  env.value = fakeEnv;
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

const css = postcss.parse(readRepoFile("src/components/sections/store/StoreRedesign/store-redesign.css"));
/** Declarations of the rules with exactly this selector, at the top level or inside `media` (an at-rule's params). */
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

const STATES: ReadonlyArray<readonly [string, Record<string, unknown> | null]> = [
  ["the details state", {}],
  ["the email read-only", { email: "priya@example.com" }],
  ["the done state", { email: "priya@example.com", parent_name: "Priya Menon", child_age: "4", address: ADDRESS }],
  ["the confirming state", { status: "created" }],
  ["an order that cannot be opened", null],
];
const POLICIES = ["/contact", "/shipping", "/refund", "/terms", "/privacy"];

describe("B: /thanks carries the kheelona.com footer without its Pre-order button and price lines", () => {
  it.each(STATES)("%s: logo, wave, the three columns and the word; no button, no price; before the payments line", async (_name, over) => {
    arrange(over);
    const { container } = render(await ThanksPage());
    const footer = container.querySelector("footer.ks-rd-foot")!;
    expect(footer).not.toBeNull();
    expect(container.querySelectorAll("footer.ks-rd-foot")).toHaveLength(1);
    expect(footer.querySelector(".ks-rd-foot__logo")).not.toBeNull();
    expect(footer.querySelector("svg.ks-rd-foot__wave")).not.toBeNull();
    expect(footer.querySelectorAll(".ks-rd-foot__cols a")).toHaveLength(11);
    expect(footer.querySelector(".ks-rd-foot__word")).not.toBeNull();
    expect(footer.querySelector(".ks-rd-btn, .ks-rd-foot__cta, .ks-rd-foot__price")).toBeNull();
    expect(footer.textContent).not.toMatch(/Pre-order Khelu|today, refundable|in total/);
    expect(footer.classList.contains("ph-no-capture")).toBe(true); // /thanks keeps zero autocapture events
    const payments = container.querySelector(".ks-store-payments")!;
    expect(footer.compareDocumentPosition(payments) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(footer.closest(".ph-mask")).toBeNull(); // no order data in it, so it sits outside the privacy container
  });

  it("the link-needed state has it too", async () => {
    cookieValue = undefined;
    results = {};
    const { container } = render(await ThanksPage());
    expect(container.querySelector("footer.ks-rd-foot")).not.toBeNull();
    expect(container.querySelector("footer.ks-rd-foot .ks-rd-btn")).toBeNull();
  });
});

describe("D: the store legal block is not shown on `/` and /thanks; the policies stay reachable through the site footer's Help column", () => {
  it("hides the layout's footer only where a redesigned page is (`body:has(.ks-rd) .kh-footer`), and leaves the payments line", () => {
    expect(declared("body:has(.ks-rd) .kh-footer")).toEqual({ display: "none" });
    expect(declared("body:has(.ks-rd) .ks-store-payments")["padding-bottom"]).toContain("env(safe-area-inset-bottom)");
    expect(Object.keys(declared(".ks-store-payments"))).not.toContain("display");
  });

  it("the layout and its contract are untouched: StoreShell still renders the five policy links, and names nothing of the redesign", () => {
    const { container } = render(
      <StoreShell>
        <p>page</p>
      </StoreShell>,
    );
    const links = Array.from(container.querySelectorAll("footer a")).map((a) => a.textContent ?? "");
    for (const label of ["Pre-order terms", "Refunds and cancellation", "Shipping and delivery", "Privacy", "Contact"]) {
      expect(links.some((text) => text.startsWith(label)), label).toBe(true);
    }
    expect(readRepoFile("src/layouts/StoreShell/StoreShell.tsx")).not.toMatch(/ks-rd|SiteFooter/);
  });

  it("the event pages carry no `.ks-rd`, so the rule never matches them and they keep the block", () => {
    expect(readRepoFile("src/app/store/e/[event]/page.tsx")).not.toContain("ks-rd");
    expect(readRepoFile("src/app/store/_components/TierCheckout.tsx")).not.toContain("ks-rd");
    expect(readRepoFile("src/app/store/_components/NotFoundPanel.tsx")).not.toContain("ks-rd-co"); // not the redesign's root
  });

  it("the five policy URLs are reachable from `/` and from /thanks through the site footer's Help column, the same URLs", async () => {
    arrange({});
    const thanks = document.createElement("div");
    thanks.innerHTML = render(await ThanksPage()).container.innerHTML;
    cleanup();
    const store = document.createElement("div");
    store.innerHTML = renderToStaticMarkup((await StorePage()) as ReactElement);
    for (const root of [thanks, store]) {
      const help = Array.from(root.querySelectorAll(".ks-rd-foot__cols > div")).find((col) => col.querySelector(".ks-rd-foot__label")!.textContent === "Help")!;
      expect(Array.from(help.querySelectorAll("a")).map((a) => a.getAttribute("href"))).toEqual(POLICIES.map((path) => `${MARKETING_ORIGIN}${path}`));
    }
  });
});

describe("A: /thanks below 900 px is at the store card's scale (the stylesheet)", () => {
  it("the order box's heading element is the one the rules name: h2.kh-card__title inside section.kh-card.ks-order", async () => {
    arrange({ status: "created" });
    const { container } = render(await ThanksPage());
    const title = container.querySelector("section.kh-card.ks-order h2")!;
    expect(title.classList.contains("kh-card__title")).toBe(true);
  });

  const phone = "(max-width: 899px)";
  it("What happens next: a heading of at most 20 px, a 28 px circle beside a 15 px semibold title, 13 px text under it", () => {
    expect(declared('.ks-rd .ks-thanks__col > section[aria-labelledby="next-title"] .ks-h2', phone).font).toBe("650 1.125rem/1.25 var(--font-display)");
    expect(declared(".ks-rd .ks-thanks__steps .kh-step__num", phone)).toMatchObject({ width: "1.75rem", height: "1.75rem", "font-size": "1.125rem" });
    expect(declared(".ks-rd .ks-thanks__steps .kh-step__title", phone).font).toBe("600 0.9375rem/1.3 var(--font-body)");
    expect(declared(".ks-rd .ks-thanks__steps .kh-step__body", phone)).toMatchObject({ "font-size": "0.8125rem", "line-height": "1.4" });
    expect(declared(".ks-rd .ks-thanks__steps .kh-step", phone)["grid-template-columns"]).toBe("1.75rem minmax(0, 1fr)");
    expect(declared(".ks-rd .ks-thanks__steps", phone).gap).toBe("0.75rem");
  });

  it("Your order: small padding, a heading of at most 18 px, 14 px label and value rows with thin separators", () => {
    expect(declared(".ks-rd .ks-thanks .ks-order", phone).padding).toBe("0.75rem 0.875rem");
    // The heading is the DS card's `h2.kh-card__title` (24 px in the DS), so the rule names it as well as `.kh-title`.
    expect(declared(".ks-rd .ks-thanks .ks-order :is(.kh-title, .kh-card__title)", phone).font).toBe("650 1.125rem/1.25 var(--font-display)");
    expect(declared(".ks-rd .ks-order :is(.kh-title, .kh-card__title)").font).toBe("600 1rem/1.3 var(--font-display)");
    expect(declared(".ks-rd .ks-thanks .ks-order__rows > div", phone)).toMatchObject({ display: "grid", "grid-template-columns": "5.5rem minmax(0, 1fr)", gap: "0.5rem", "font-size": "0.875rem" }); // the done table's label column (round 5b)
    expect(declared(".ks-rd .ks-thanks .ks-order__rows dd", phone)).toMatchObject({ "font-size": "0.875rem", "font-weight": "600" });
  });

  it("everything around the card is 15 px, and the link-needed and cannot-open heads are at most 20 px with a 15 px lede; the card is not in the rule", () => {
    expect(declared(".ks-rd .ks-thanks__col > :not(.ks-rd-co)", phone)["font-size"]).toBe("0.9375rem");
    expect(declared(".ks-rd .ks-thanks__col > section .kh-heading__title, .ks-rd .kh-section:not(.ks-thanks) .kh-heading__title", phone).font).toBe("650 1.25rem/1.25 var(--font-display)");
    expect(declared(".ks-rd .ks-thanks__col > section .ks-thanks__lede, .ks-rd .kh-section:not(.ks-thanks) .kh-heading__lead", phone)["font-size"]).toBe("0.9375rem");
  });

  it("the store host switches the phone's text inflation off", () => {
    expect(declared("html")).toMatchObject({ "-webkit-text-size-adjust": "100%", "text-size-adjust": "100%" });
  });
});

describe("C: the footer's phone links are 14 px, regular weight, with a tap target of at least 28 px", () => {
  it("below 900 px: font 400 14px/20px, 4 px of padding above and below, no 38 px minimum", () => {
    const links = declared(".ks-rd-foot__cols a", "(max-width: 899px)");
    expect(links).toMatchObject({ "min-height": "0", "padding-block": "0.25rem", font: "400 0.875rem/1.25rem var(--font-body)" });
    // 20 px of line + 2 x 4 px of padding = 28 px, over WCAG 2.5.8's 24; the text lines sit 8 px apart
    expect(20 + 2 * 4).toBeGreaterThanOrEqual(24);
  });
  it("the column labels stay 12 px small capitals", () => {
    expect(declared(".ks-rd-foot__label")).toMatchObject({ "text-transform": "uppercase" });
    expect(declared(".ks-rd-foot__label").font).toContain("0.75rem");
  });
});
