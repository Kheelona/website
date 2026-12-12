import { render } from "@testing-library/react";
import type { ReactElement } from "react";
import postcss from "postcss";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { SiteFooter } from "@/components/sections/store/SiteFooter/SiteFooter";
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
    expect(links.length).toBe(11); // the three columns; the legal row's three links are not here (Option 1)
    for (const a of links) {
      const href = a.getAttribute("href")!;
      expect(href.startsWith(`${MARKETING_ORIGIN}/`) || href.startsWith("https://wa.me/") || href.startsWith("mailto:"), href).toBe(true);
    }
  });

  /* The founder's Option 1 (12 December): the site footer's last row (the © line, the address, WhatsApp, the email and the grievance
     officer) is not repeated on the store, whose own footer, below, carries those facts once. The kheelona.com footer is untouched. */
  it("has no © line, no address and no WhatsApp, email or grievance row, while kheelona.com's footer keeps its legal row", async () => {
    const doc = await storeHtml();
    const footer = doc.querySelector(".ks-rd-foot")!;
    expect(footer.querySelector(".ks-rd-foot__legal")).toBeNull();
    expect(footer.textContent).not.toMatch(/©|Made in India|Kokarya|Jayanagar|Grievance officer|WhatsApp|hello@kheelona\.com/);
    expect(footer.querySelector('a[href^="mailto:"], a[href^="https://wa.me/"], a[href*="#grievance"]')).toBeNull();
    // The site's own footer partial still has the row, with the three items, and is not what this build changed.
    const site = readRepoFile("redesign/pages/_shell/footer.html");
    expect(site).toContain("footer__legal");
    expect(site).toContain("© 2026 Kheelona Robotics Private Limited");
    expect(site).toContain("Kokarya Business Synergy Center");
    expect(site).toContain('href="https://wa.me/919187546483"');
    expect(site).toContain('href="mailto:hello@kheelona.com"');
    expect(site).toContain('href="/contact#grievance"');
  });

  it("is followed, unchanged, by the store's payments line, and the page's store footer keeps its five policy links", async () => {
    const doc = await storeHtml();
    const payments = doc.querySelector(".ks-rd-foot + .ks-store-payments")!;
    expect(payments).not.toBeNull();
    expect(payments.textContent).toBe("Payments by Razorpay."); // D084: the short line, no chargeback link
    const css = readRepoFile("src/components/sections/store/StoreRedesign/store-redesign.css");
    expect(css).toContain(".ks-rd-foot ~ .ks-store-payments { background: #f7f3ee; }");
    // The store legal block under it is not shown on this page (round 4); the payments line, the card's last colour and its clearance stay.
    expect(css).toContain("body:has(.ks-rd) .kh-footer { display: none; }");
  });

  it("sits in <main> after the questions, before the payments line; the store footer comes after <main>", async () => {
    const doc = await storeHtml();
    const order = [".ks-faq", ".ks-rd-foot", ".ks-store-payments"].map((selector) => doc.querySelector(selector)!);
    for (let i = 1; i < order.length; i += 1) expect(order[i - 1].compareDocumentPosition(order[i]) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(doc.querySelector("main .ks-rd-foot")).not.toBeNull();
  });

it("is page level: the store shell renders no site footer, and only the two pages import it (/thanks without its button, round 4)", () => {
    const { container } = render(
      <StoreShell>
        <p>page</p>
      </StoreShell>,
    );
    expect(container.querySelector(".ks-rd-foot")).toBeNull();
    expect(readRepoFile("src/layouts/StoreShell/StoreShell.tsx")).not.toContain("SiteFooter");
    expect(readRepoFile("src/app/store/page.tsx")).toContain("SiteFooter");
    expect(readRepoFile("src/app/store/thanks/page.tsx")).toContain("<SiteFooter cta={false}");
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

/** The site's footer at rest (K-272, betastore step 1: the first port was simplified): the wave, the bubbles, the eight-letter
 *  word and the two-line price line are the site's (redesign/pages/_shell/footer.html, redesign/assets/css/site.css "16 · Footer"). */
describe("the footer is the site's, at rest", () => {
  it("draws the wave as six stroked paths, each with its own path data, in the site's six colours and its viewBox", async () => {
    const doc = await storeHtml();
    const wave = doc.querySelector(".ks-rd-foot svg.ks-rd-foot__wave")!;
    expect(wave.getAttribute("viewBox")).toBe("0 0 1440 60");
    expect(wave.getAttribute("preserveAspectRatio")).toBe("none");
    expect(wave.getAttribute("aria-hidden")).toBe("true");
    const paths = Array.from(wave.querySelectorAll("path"));
    expect(paths).toHaveLength(6);
    // The six colours are the stylesheet's (a colour literal is not allowed in a component): the site's, in order.
    const strokes: string[] = [];
    postcss.parse(readRepoFile("src/components/sections/store/StoreRedesign/store-redesign.css")).walkRules(/ks-rd-foot__wave path:nth-child/, (rule) => {
      rule.walkDecls("stroke", (decl) => {
        strokes.push(decl.value);
      });
    });
    expect(strokes).toEqual(["#f59ab8", "#f7b98b", "#f2cf72", "#8fd3c1", "#8ec5f0", "#b9a6f5"]);
    for (const path of paths) {
      const d = path.getAttribute("d")!;
      expect(d.length).toBeGreaterThan(0);
      expect(d.startsWith("M0 ")).toBe(true);
      expect(d.split(" L")).toHaveLength(37); // x = 0 to 1440 in steps of 40
      expect(d).toMatch(/^M0 \d+\.\d( L\d+ \d+\.\d)+$/);
    }
    expect(new Set(paths.map((path) => path.getAttribute("d"))).size).toBe(6);
    // main.js at t = 0 for the first path: y = 14 + sin(0) * 5 + sin(0) * 1.5 = 14 at x = 0, and 14 + sin(40 / 170) * 5 + sin(40 / 61) * 1.5 at x = 40.
    expect(paths[0].getAttribute("d")!.startsWith("M0 14.0 L40 ")).toBe(true);
    expect(paths[0].getAttribute("d")!.split(" L")[1]).toBe(`40 ${(14 + Math.sin(40 / 170) * 5 + Math.sin(40 / 61) * 1.5).toFixed(1)}`);
  });

  it("has the five soft bubbles and the word in eight letters, both decoration", async () => {
    const doc = await storeHtml();
    const bubbles = doc.querySelector(".ks-rd-foot__bubbles")!;
    expect(bubbles.getAttribute("aria-hidden")).toBe("true");
    expect(bubbles.querySelectorAll("i")).toHaveLength(5);
    const word = doc.querySelector(".ks-rd-foot__word")!;
    expect(word.getAttribute("aria-hidden")).toBe("true");
    expect(Array.from(word.querySelectorAll("span")).map((letter) => letter.textContent)).toEqual(["k", "h", "e", "e", "l", "o", "n", "a"]);
    expect(word.textContent).toBe("kheelona");
  });

  it("prints the price in two lines in token mode, as the site does, and the full price's sentence in one", async () => {
    const doc = await storeHtml();
    const price = doc.querySelector(".ks-rd-foot__price")!;
    expect(price.querySelectorAll("br")).toHaveLength(1);
    const lines = price.innerHTML.split(/<br\s*\/?>/).map((line) => line.replace(/<[^>]+>/g, "").trim());
    expect(lines).toEqual(["₹499 today, refundable.", "₹4,999 in total."]);
    const { container } = render(<SiteFooter offer={buildOffer("full")} />);
    expect(container.querySelector(".ks-rd-foot__price br")).toBeNull();
    expect(container.querySelector(".ks-rd-foot__price")!.textContent).toBe("₹7,999 in total, paid in full when you order.");
  });

  it("the button's arrow is the site's text arrow", async () => {
    const doc = await storeHtml();
    const arrow = doc.querySelector(".ks-rd-foot .ks-rd-btn .ks-rd-foot__arrow")!;
    expect(arrow.textContent).toBe("→");
    expect(arrow.getAttribute("aria-hidden")).toBe("true");
  });

  /* The gate's lesson: a CSS filter on a first-screen element delayed the first frame (LCP), and a looping animation breaks the
     motion guard. The footer is still: no `filter` (the bubbles use a mask, as the site's own touch rule does) and no `animation`. */
  it("its stylesheet rules carry no filter and no animation, and the bubbles are masked", () => {
    const root = postcss.parse(readRepoFile("src/components/sections/store/StoreRedesign/store-redesign.css"));
    const footerRules: string[] = [];
    let keyframes = 0;
    root.walkAtRules("keyframes", (rule) => {
      if (/foot/.test(rule.params)) keyframes += 1;
    });
    root.walkRules(/ks-rd-foot/, (rule) => {
      rule.walkDecls((decl) => {
        footerRules.push(`${rule.selector} { ${decl.prop}: ${decl.value} }`);
      });
    });
    expect(footerRules.length).toBeGreaterThan(30);
    expect(keyframes).toBe(0);
    expect(footerRules.filter((line) => /\{ (?:-webkit-)?(?:backdrop-)?filter:|\{ animation/.test(line))).toEqual([]);
    expect(footerRules.some((line) => /bubbles i \{ mask-image: radial-gradient\(closest-side, #000 35%, transparent\)/.test(line))).toBe(true);
  });
});

describe("/thanks carries the site footer without its Pre-order button and price lines, in any state (round 4; test/k272-round4.test.tsx holds the rest)", () => {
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
    expect(container.querySelector(".ks-rd-foot")).not.toBeNull();
    expect(container.querySelector(".ks-rd-foot .ks-rd-btn")).toBeNull();
    expect(container.querySelector(".ks-rd-foot")!.textContent).not.toMatch(/develop brains|Pre-order Khelu|today, refundable/i);
    expect(container.textContent).not.toMatch(/develop brains/i);
  });
});
