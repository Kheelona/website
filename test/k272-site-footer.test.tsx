import { render } from "@testing-library/react";
import type { ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { MARKETING_ORIGIN } from "@/config/env";
import { StoreShell } from "@/layouts/StoreShell/StoreShell";
import { buildOffer } from "@/lib/offer/offer";
import { signAddressToken } from "@/lib/store/signing";
import { formatThanksSession } from "@/lib/store/thanks-session";
import { fakeClient, fakeEnv } from "./helpers/fake-supabase";
import { readRepoFile } from "./e2e/support/repo";

/**
 * K-272 (D081; spec section 5 rows 42 to 46, acceptance 9): the kheelona.com footer on the store's first page, WITHOUT "We make AI
 * toys that develop brains." (the founder, 11 December: removed on the store only). It is rendered by the PAGE, above the
 * payments line and the store footer, never by StoreShell (the store layout's contract pins exactly five policy links, and this
 * footer carries six more matching paths), and never on /thanks (its "Pre-order Khelu" would offer a second purchase to someone
 * who has paid). Its button scrolls to the checkout and every link is absolute to the marketing site of this build.
 */

const env = vi.hoisted(() => ({ value: null as unknown }));
let results: Record<string, { data?: unknown }> = {};
let cookieValue: string | undefined;
vi.mock("@/lib/store/env", () => ({ storeEnv: () => env.value }));
vi.mock("@/lib/store/mode", () => ({ preorderMode: async () => "token", FULL_TIER: "full" }));
vi.mock("@/lib/offer/get-offer", () => ({ getOffer: async () => buildOffer("token") }));
vi.mock("@/features/preorder/lib/checkout", () => ({ startCheckout: vi.fn() }));
vi.mock("@/lib/store/db", () => ({ db: () => fakeClient(results) }));
vi.mock("next/headers", () => ({ cookies: async () => ({ get: (name: string) => (cookieValue ? { name, value: cookieValue } : undefined) }) }));

beforeEach(() => {
  env.value = fakeEnv;
  results = {};
  cookieValue = undefined;
});

async function storeHtml(): Promise<Document> {
  const { default: StorePage } = await import("@/app/store/page");
  const html = renderToStaticMarkup((await StorePage()) as ReactElement);
  return new DOMParser().parseFromString(`<!doctype html><html><body><main id="main">${html}</main></body></html>`, "text/html");
}

describe("the store's first page carries the kheelona.com footer, without the brain line", () => {
  it("has one site footer, and no 'develop brains' line anywhere in the page", async () => {
    const doc = await storeHtml();
    expect(doc.querySelectorAll(".ks-rd-foot")).toHaveLength(1);
    expect(doc.body.textContent).not.toMatch(/develop brains|AI toys that/i);
    expect(doc.documentElement.outerHTML).not.toMatch(/develop brains/i);
  });

  it("its Pre-order Khelu button goes to the checkout card, which is there once and can take focus", async () => {
    const doc = await storeHtml();
    const cta = doc.querySelector<HTMLAnchorElement>(".ks-rd-foot .ks-rd-btn")!;
    expect(cta.textContent?.trim()).toMatch(/^Pre-order Khelu/);
    expect(cta.getAttribute("href")).toBe("#checkout");
    const target = doc.querySelectorAll("#checkout");
    expect(target).toHaveLength(1);
    expect(target[0].getAttribute("tabindex")).toBe("-1");
    expect(doc.querySelector(".ks-rd-reels__order")?.getAttribute("href")).toBe("#checkout"); // the viewer's button, the same place
  });

  it("every link in it is absolute: the marketing site's, WhatsApp's or a mailto", async () => {
    const doc = await storeHtml();
    const links = Array.from(doc.querySelectorAll<HTMLAnchorElement>(".ks-rd-foot a[href]")).filter((a) => !a.getAttribute("href")!.startsWith("#"));
    expect(links.length).toBe(11 + 3);
    for (const a of links) {
      const href = a.getAttribute("href")!;
      expect(href.startsWith(`${MARKETING_ORIGIN}/`) || href.startsWith("https://wa.me/") || href.startsWith("mailto:"), href).toBe(true);
    }
  });

  it("sits in <main> after the questions and the agreement card, before the payments line; the store footer comes after <main>", async () => {
    const doc = await storeHtml();
    const order = [".ks-faq", ".ks-agree", ".ks-rd-foot", ".ks-store-payments"].map((selector) => doc.querySelector(selector)!);
    for (let i = 1; i < order.length; i += 1) expect(order[i - 1].compareDocumentPosition(order[i]) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(doc.querySelector("main .ks-rd-foot")).not.toBeNull();
  });

  it("is page level: the store shell renders no site footer, and the page's source is the only one that imports it", () => {
    const { container } = render(
      <StoreShell>
        <p>page</p>
      </StoreShell>,
    );
    expect(container.querySelector(".ks-rd-foot")).toBeNull();
    expect(readRepoFile("src/layouts/StoreShell/StoreShell.tsx")).not.toContain("SiteFooter");
    expect(readRepoFile("src/app/store/page.tsx")).toContain("SiteFooter");
    expect(readRepoFile("src/app/store/thanks/page.tsx")).not.toContain("SiteFooter");
    expect(readRepoFile("src/app/store/_components/TierCheckout.tsx")).not.toContain("SiteFooter");
  });

  it("keeps the store's own five policy links in the store footer (the layout contract), apart from the site footer's", () => {
    const { container } = render(
      <StoreShell>
        <p>page</p>
      </StoreShell>,
    );
    const policy = Array.from(container.querySelectorAll("footer a")).map((a) => a.textContent ?? "");
    for (const label of ["Pre-order terms", "Refunds and cancellation", "Shipping and delivery", "Privacy", "Contact"]) {
      expect(policy.some((text) => text.startsWith(label)), label).toBe(true);
    }
  });
});

describe("/thanks has no site footer, in any state", () => {
  const REF = "KH-A2B3-C4D5";
  const live = () => formatThanksSession(REF, signAddressToken(fakeEnv.signingSecret, REF, Date.now() + 3_600_000))!;
  const order = (over: Record<string, unknown> = {}) => {
    results["preorders.select"] = {
      data: { order_ref: REF, tier: "launch", amount_paise: 49_900, status: "paid", phone: "9876543210", email: "", parent_name: "", child_age: "", address: null, created_at: "2026-12-12T10:00:00+00:00", ...over },
    };
  };

  it.each([
    ["details", () => order()],
    ["done", () => order({ email: "p@example.com", parent_name: "Priya", child_age: "4", address: { line1: "1 Road", line2: "", city: "Bengaluru", state: "Karnataka", pincode: "560076" } })],
    ["confirming", () => order({ status: "created" })],
    ["link needed", () => undefined],
  ])("%s", async (_name, arrange) => {
    cookieValue = _name === "link needed" ? undefined : live();
    arrange();
    const { default: ThanksPage } = await import("@/app/store/thanks/page");
    const { container } = render(await ThanksPage());
    expect(container.querySelector(".ks-rd-foot")).toBeNull();
    expect(container.textContent).not.toMatch(/develop brains|Pre-order Khelu/i);
  });
});
