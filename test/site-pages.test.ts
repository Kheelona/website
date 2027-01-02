import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";
import { STORE_ORIGIN } from "@/config/env";
import { REDIRECTS } from "@/config/redirects";
import { AHREFS_ANALYTICS_KEY, FULL_AMOUNT_PAISE, LAUNCH_AMOUNT_PAISE, MRP_PRICE, PREORDER_CAP_UNITS } from "@/config/site";
import { buildOffer } from "@/lib/offer/offer";
import { IMMUTABLE_SOURCES, SITE_IMAGE_ORIGINS, withSiteImageOrigins } from "@/lib/site-pages/headers";
import { applyOffer } from "@/lib/site-pages/offer-swap";
import { renderSitePage, robotsTag, type SitePageContext } from "@/lib/site-pages/transform";
import { securityHeaders } from "@/lib/security-headers";
import { CTA_IDS } from "@/lib/tracking/cta";
import { headElements, parseAttributes, splitDocument } from "@/lib/site-pages/document";
import { routeOf } from "../scripts/site/prepare.mjs";

/* The redesign served as the marketing site (2026-10-22): the transform every page goes through, the live offer in
 * both modes over every page the redesign builds, the headers, and the redirect map the redesign asks for. The pages
 * are the redesign's committed build output (redesign/<route>/index.html, written by tools/build-pages.py), which has
 * the same words as the deployable redesign/dist. */

const ROOT = process.cwd();
const REDESIGN = join(ROOT, "redesign");

function builtPages(): { path: string; html: string }[] {
  const out: { path: string; html: string }[] = [];
  const walk = (dir: string) => {
    for (const name of readdirSync(dir)) {
      const full = join(dir, name);
      if (statSync(full).isDirectory()) {
        // store-demo: the local-only demo checkout (PR #81), never a page of the site (optimize.mjs EXCLUDE_TOP, check-seo SKIP).
        if (!["pages", "tools", "dist", "assets", "seo", ".cache", "node_modules", "store-demo"].includes(name)) walk(full);
      } else if (name === "index.html") {
        out.push({ path: routeOf(relative(REDESIGN, full)), html: readFileSync(full, "utf8") });
      }
    }
  };
  walk(REDESIGN);
  return out.sort((a, b) => a.path.localeCompare(b.path));
}

const PAGES = builtPages();
const LEGAL = ["/terms", "/refund", "/shipping", "/privacy"];
const TOKEN = buildOffer("token");
const FULL = buildOffer("full");

const TRACKING_SRC = "/_site/_kh/tracking-ABCDEFGH.js";
const ctx = (over: Partial<SitePageContext> = {}): SitePageContext => ({
  path: "/safety",
  env: "production",
  storeOrigin: "https://store.kheelona.com",
  offer: TOKEN,
  trackingSrc: TRACKING_SRC,
  ahrefsKey: AHREFS_ANALYTICS_KEY,
  ...over,
});

const page = (path: string) => {
  const p = PAGES.find((x) => x.path === path);
  if (!p) throw new Error(`the redesign builds no ${path}`);
  return p.html;
};

/** The page's text with the legal pages' own body left out: their policy text describes both modes on purpose. */
function sellingText(path: string, html: string): string {
  if (!LEGAL.includes(path)) return html;
  const main = /<main\b[\s\S]*?<\/main>/.exec(html);
  return main ? html.replace(main[0], "") : html;
}

describe("the redesign's pages", () => {
  it("are all here: the 13 marketing routes and the stories", () => {
    const paths = PAGES.map((p) => p.path);
    for (const p of ["/", "/products/khelu", "/safety", "/setup", "/ai-toys-for-kids-in-india", "/stories", "/team", "/contact", "/privacy", "/terms", "/refund", "/shipping"]) {
      expect(paths).toContain(p);
    }
    expect(paths.filter((p) => p.startsWith("/stories/")).length).toBeGreaterThanOrEqual(4);
  });

  it("maps dist files to routes", () => {
    expect(routeOf("index.html")).toBe("/");
    expect(routeOf("products/khelu/index.html")).toBe("/products/khelu");
    expect(routeOf("stories/a.html")).toBe("/stories/a");
  });
});

describe("robots", () => {
  it("says nothing on production and noindex everywhere else; the 404 always noindex", () => {
    expect(robotsTag("production")).toBe("");
    for (const env of ["beta", "preview", "development"] as const) expect(robotsTag(env)).toContain('content="noindex"');
    expect(robotsTag("production", true)).toContain("noindex");
  });

  it("replaces the marker, or the prototype noindex when the page has no marker", () => {
    const marked = '<head><!--robots--><link rel="canonical" href="x"></head><body></body>';
    expect(renderSitePage(marked, ctx({ env: "beta" }))).toContain('<meta name="robots" content="noindex"><link');
    expect(renderSitePage(marked, ctx())).not.toContain("robots");
    for (const { path, html } of PAGES) {
      const prod = renderSitePage(html, ctx({ path }));
      expect(prod, path).not.toMatch(/<meta name="robots"/);
      expect(renderSitePage(html, ctx({ path, env: "beta" })).match(/<meta name="robots"/g), path).toHaveLength(1);
    }
  });
});

describe("the store link", () => {
  it("opens this build's store and is unchanged on production", () => {
    const html = page("/");
    expect(renderSitePage(html, ctx({ path: "/" }))).toContain('href="https://store.kheelona.com"');
    const beta = renderSitePage(html, ctx({ path: "/", storeOrigin: "https://betastore.kheelona.com" }));
    expect(beta).not.toMatch(/href="https:\/\/store\.kheelona\.com/);
    expect(beta).toContain('href="https://betastore.kheelona.com"');
    expect(STORE_ORIGIN).toMatch(/^https:\/\/(beta)?store\.kheelona\.com$/);
  });
});

describe("CTA values (tracking inventory §6; src/lib/tracking/cta.ts)", () => {
  it("the dock reports hero on Home and sticky-bar in the server HTML everywhere else", () => {
    const dock = (html: string) => /<a\b[^>]*id="hero-cta"[^>]*>/.exec(html)?.[0] ?? "";
    expect(dock(renderSitePage(page("/"), ctx({ path: "/" })))).toContain('cta="hero"');
    for (const { path, html } of PAGES.filter((p) => p.path !== "/")) {
      expect(dock(renderSitePage(html, ctx({ path }))), path).toContain('cta="sticky-bar"');
    }
  });

  it("every page reports a finale, and only values the registry knows", () => {
    for (const { path, html } of PAGES) {
      const out = renderSitePage(html, ctx({ path }));
      expect(out, path).toContain('data-ph-capture-attribute-cta="finale"');
      for (const [, v] of out.matchAll(/data-ph-capture-attribute-cta="([^"]+)"/g)) {
        expect(CTA_IDS as readonly string[], `${path}: ${v}`).toContain(v);
      }
    }
  });
});

describe("tracking", () => {
  it("puts Ahrefs in the head (not on beta) and the shell last in the body, with ViewContent on the product page only (D119)", () => {
    for (const { path, html } of PAGES) {
      const out = renderSitePage(html, ctx({ path }));
      const head = out.slice(0, out.indexOf("</head>"));
      expect(head, path).toContain(`data-key="${AHREFS_ANALYTICS_KEY}"`);
      expect(out.match(/data-kh-tracking/g), path).toHaveLength(1);
      expect(out.indexOf("data-kh-tracking")).toBeGreaterThan(out.indexOf("</main>"));
      expect(out.includes("data-view-content-paise"), path).toBe(path === "/products/khelu");
      expect(renderSitePage(html, ctx({ path, env: "beta" })), path).not.toContain("analytics.ahrefs.com");
    }
    expect(renderSitePage(page("/products/khelu"), ctx({ path: "/products/khelu", offer: FULL }))).toContain(
      `data-view-content-paise="${FULL_AMOUNT_PAISE}"`,
    );
  });

  /* K-187 (2026-11-26; src/config/analytics-env.ts): which builds write the tags is decided here, on the server. Ahrefs on a
     production build only; the tracking shell (PostHog's loader, which carries GA4, Meta, OpenAI and Vercel Web Analytics
     behind their own host gates) on production and beta. A development or preview build gets neither, so no tag or beacon
     can reach a vendor from it, whatever hostname it is opened under. */
  it("a production build writes Ahrefs and the shell, and a beta build the shell only (the same pages as before)", () => {
    for (const { path, html } of PAGES) {
      const production = renderSitePage(html, ctx({ path, env: "production" }));
      expect(production, path).toContain("analytics.ahrefs.com");
      expect(production.match(/data-kh-tracking/g), path).toHaveLength(1);
      const beta = renderSitePage(html, ctx({ path, env: "beta" }));
      expect(beta, path).not.toContain("analytics.ahrefs.com");
      expect(beta.match(/data-kh-tracking/g), path).toHaveLength(1);
    }
  });

  it.each(["development", "preview"] as const)("a %s build writes no Ahrefs and no tracking shell, on every page", (env) => {
    for (const { path, html } of PAGES) {
      const out = renderSitePage(html, ctx({ path, env }));
      expect(out, path).not.toContain("analytics.ahrefs.com");
      expect(out, path).not.toContain("data-kh-tracking");
      expect(out, path).not.toContain(TRACKING_SRC);
      expect(out, path).not.toContain("data-view-content-paise");
      expect(out, path).not.toContain("<!--tracking-");
    }
    expect(renderSitePage(page("/"), ctx({ path: "/", env, notFound: false }))).toContain("</main>");
  });

  it("differs from a production build only by the two tags: nothing else on the page moves", () => {
    for (const { path, html } of PAGES) {
      const production = renderSitePage(html, ctx({ path, env: "production" }));
      const withoutTags = production
        .replace(/<script src="https:\/\/analytics\.ahrefs\.com[^>]*><\/script>/, "")
        .replace(/<script type="module" src="[^"]*" data-kh-tracking[^>]*><\/script>/, "");
      // robots differs by environment (noindex off production), so compare with the robots tag taken out of both.
      const bare = (text: string) => text.replace(/<meta name="robots" content="noindex">/g, "").replace(/\s+/g, " ");
      for (const env of ["development", "preview"] as const) {
        expect(bare(renderSitePage(html, ctx({ path, env }))), `${path} ${env}`).toBe(bare(withoutTags));
      }
    }
  });

  it("uses the markers when the page has them", () => {
    const out = renderSitePage("<head><!--tracking-head--></head><body><!--tracking-body--><p>x</p></body>", ctx({ path: "/products/khelu" }));
    expect(out).toMatch(/^<head><script src="https:\/\/analytics\.ahrefs\.com/);
    expect(out).toMatch(/<body><script type="module"[^>]*data-kh-tracking data-view-content-paise="499900"><\/script><p>x/);
  });
});

describe("the live offer", () => {
  const LEFTOVERS = [TOKEN.prices.token, TOKEN.prices.balance, "first 500", "First 500"];

  it("token mode is the redesign as built, with the schema price from the checkout's constant", () => {
    for (const { path, html } of PAGES) expect(applyOffer(html, TOKEN), path).toBe(html);
    expect(applyOffer(page("/products/khelu"), TOKEN)).toContain(`"price":${LAUNCH_AMOUNT_PAISE / 100}`);
  });

  it("every amount the redesign prints is one of the checkout's", () => {
    const known = new Set(Object.values(TOKEN.prices));
    for (const { path, html } of PAGES) {
      for (const [amount] of html.matchAll(/₹[0-9]{1,3}(?:,[0-9]{2,3})*/g)) expect(known, `${path}: ${amount}`).toContain(amount);
    }
  });

  it("full mode leaves no token amount or first-500 line outside the legal pages' own text", () => {
    for (const { path, html } of PAGES) {
      const out = sellingText(path, renderSitePage(html, ctx({ path, offer: FULL })));
      for (const word of LEFTOVERS) expect(out.includes(word), `${path} still says "${word}" in full mode`).toBe(false);
      expect(out, path).not.toMatch(/₹499/);
      for (const [, encoded] of out.matchAll(/https:\/\/wa\.me\/\?text=([^"&]+)/g)) {
        expect(decodeURIComponent(encoded), path).not.toContain(TOKEN.prices.token);
      }
    }
    const product = renderSitePage(page("/products/khelu"), ctx({ path: "/products/khelu", offer: FULL }));
    expect(product).toContain(`"price":${FULL_AMOUNT_PAISE / 100}`);
    expect(product).toContain("₹7,999 in total, paid in full when you order.");
  });

  it("full mode drops Home's offer bar (37% off) and the hero's First 500 sticker: both are the first-500 price (D097)", () => {
    const home = page("/");
    expect(home).toContain('<p class="annc">');
    expect(home).toContain('<body class="page page--home has-annc">');
    expect(home.match(/<div class="sticker"/g)?.length).toBe(1); // the hero's (the offer card left Home on 22 Dec 2026, D106)
    const full = applyOffer(home, FULL);
    expect(full).not.toContain('class="annc"');
    expect(full).not.toContain("has-annc");
    expect(full).toContain('<body class="page page--home">');
    expect(full).not.toContain('<div class="sticker"');
    expect(full).not.toContain("37%");
    expect(full).toContain('id="hero-title"');
    expect(full).toContain('data-ph-capture-attribute-cta="hero"');
  });

  it("the delivery date is 21 Feb 2027 everywhere (D097 on Home's hero, D107 on every page); every older date stays retired (D068, D082)", () => {
    expect(page("/")).toContain("Arrives before <b>21 Feb</b>");
    // D107 (the founder, 22 Dec 2026): every trust line says "Arrives before 21 Feb" with a live "Order by" date, and the
    // legal pages name the date in full.
    expect(page("/products/khelu")).toContain("Arrives before 21 Feb<span class=\"orderby\" data-order-by>");
    for (const path of ["/shipping", "/terms", "/refund"]) expect(page(path), path).toContain("21 February 2027");
    for (const { path, html } of PAGES) {
      expect(html, path).not.toContain("Lot 1 deliveries will start soon");
      // K-268: two source dates in the learning articles' citations are not delivery dates and pass: the NCF-FS
      // "20 October 2022" and the CDC pages' "last reviewed 15 December 2026" (decision 2026-12-24-articles-written-in-site-code).
      expect(html, path).not.toMatch(/\b20 October\b(?! 2022)|\bOctober 20\b(?!\d)|2026-10-20/);
      expect(html, path).not.toMatch(/mid[- ]November/i);
      expect(html, path).not.toContain("2026-11-15");
      expect(html, path).not.toMatch(/(?<!reviewed )\b15 December\b|\bDecember 15\b|2026-12-15/);
    }
    expect(TOKEN.delivery).toBe("Lot 1 arrives before 21 February 2027");
  });

  it("neither Product block (Home and the product page) carries a schema date (D082)", () => {
    for (const path of ["/", "/products/khelu"]) {
      expect(page(path), path).toContain('"availability":"https://schema.org/PreOrder"');
      expect(page(path), path).not.toContain("availabilityStarts");
    }
  });

  /* K-244b (founder, 8 Dec): the Offer states in machine form that its price is tax-inclusive, and the page prints the
     selling price beside the statutory MRP. The nested price rides the same serve-time swap as the Offer's own. */
  const offersIn = (html: string): Record<string, unknown>[] => {
    const found: Record<string, unknown>[] = [];
    const visit = (node: unknown): void => {
      if (Array.isArray(node)) node.forEach(visit);
      else if (node && typeof node === "object") {
        const obj = node as Record<string, unknown>;
        if (obj["@type"] === "Offer") found.push(obj);
        Object.values(obj).forEach(visit);
      }
    };
    for (const [, json] of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) visit(JSON.parse(json));
    return found;
  };
  const priceSpecification = (price: number) => ({
    "@type": "UnitPriceSpecification",
    price,
    priceCurrency: "INR",
    valueAddedTaxIncluded: true,
  });
  const MRP_ROW = `<div><dt>MRP</dt><dd>${MRP_PRICE} (incl. of all taxes)</dd></div>`;
  const PRICE_ROW = `<div><dt>Price</dt><dd>${TOKEN.prices.launch} for the first ${PREORDER_CAP_UNITS} units</dd></div>`;

  it("token mode: the Product Offer on Home and the product page carries a tax-inclusive UnitPriceSpecification at the launch price", () => {
    for (const path of ["/", "/products/khelu"]) {
      const offers = offersIn(applyOffer(page(path), TOKEN));
      expect(offers, path).toHaveLength(1);
      expect(offers[0].price, path).toBe(LAUNCH_AMOUNT_PAISE / 100);
      expect(offers[0].priceSpecification, path).toEqual(priceSpecification(LAUNCH_AMOUNT_PAISE / 100));
    }
  });

  it("full mode: the Offer price and its UnitPriceSpecification both say the full price, and no launch price is left in the schema", () => {
    for (const path of ["/", "/products/khelu"]) {
      const out = applyOffer(page(path), FULL);
      const offers = offersIn(out);
      expect(offers, path).toHaveLength(1);
      expect(offers[0].price, path).toBe(FULL_AMOUNT_PAISE / 100);
      expect(offers[0].priceSpecification, path).toEqual(priceSpecification(FULL_AMOUNT_PAISE / 100));
      expect(out, path).not.toContain(`"price":${LAUNCH_AMOUNT_PAISE / 100}`);
    }
  });

  it("the product page prints the Price row right after the MRP row in token mode; in full mode the MRP row stays and the Price row goes", () => {
    const token = applyOffer(page("/products/khelu"), TOKEN);
    const at = token.indexOf(MRP_ROW);
    expect(at, "MRP row").toBeGreaterThan(-1);
    expect(token.slice(at + MRP_ROW.length).trimStart().startsWith(PRICE_ROW), "Price row directly after the MRP row").toBe(true);
    expect(token.split(PRICE_ROW)).toHaveLength(2);

    const full = applyOffer(page("/products/khelu"), FULL);
    expect(full).toContain(MRP_ROW);
    expect(full).not.toContain("<dt>Price</dt>");
    expect(full).not.toContain(`for the first ${PREORDER_CAP_UNITS} units`);
  });

  it("no built page names a list, strikethrough or other reference price in its schema", () => {
    for (const { path, html } of PAGES) expect(html, path).not.toMatch(/priceType|ListPrice|StrikethroughPrice/);
  });
});

describe("the machine files (redesign/sitemap.xml, robots.txt, llms.txt, pricing.md)", () => {
  const file = (name: string) => readFileSync(join(REDESIGN, name), "utf8");

  it("robots.txt lets search and answer engines in and keeps Bytespider out", () => {
    const robots = file("robots.txt");
    for (const agent of ["*", "GPTBot", "OAI-SearchBot", "ChatGPT-User", "PerplexityBot", "ClaudeBot", "Google-Extended", "CCBot"]) {
      expect(robots, agent).toMatch(new RegExp(`User-Agent: ${agent.replace("*", "\\*")}\\nAllow: /`, "i"));
    }
    expect(robots).toMatch(/User-Agent: Bytespider\nDisallow: \//i);
    expect(robots).toContain("Sitemap: https://kheelona.com/sitemap.xml");
  });

  it("sitemap.xml lists exactly the pages the redesign builds, canonical and slash-less", () => {
    const locs = [...file("sitemap.xml").matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]).sort();
    const pages = PAGES.map((p) => `https://kheelona.com${p.path === "/" ? "" : p.path}`).sort();
    expect(locs).toEqual(pages);
  });

  it("llms.txt and pricing.md follow the live offer: no token amount or first-500 line in full mode", () => {
    for (const name of ["llms.txt", "pricing.md"]) {
      const text = file(name);
      expect(applyOffer(text, TOKEN), name).toBe(text);
      const full = applyOffer(text, FULL);
      for (const word of [TOKEN.prices.token, TOKEN.prices.balance, "first 500"]) {
        expect(full.includes(word), `${name} still says "${word}" in full mode`).toBe(false);
      }
      expect(full, name).toContain(FULL.prices.full);
      expect(full, name).toContain("Lot 1 arrives before 21 February 2027");
    }
  });

  /* D082, D107: the machine files name only the current date (21 February 2027); llms.txt says once that any other one is out of date. */
  it("llms.txt and pricing.md name no retired delivery date, and llms.txt gives 21 February 2027 and says others are out of date", () => {
    for (const name of ["llms.txt", "pricing.md"]) {
      expect(file(name), name).not.toMatch(/mid[- ]November|2026-11-15|\b15 December\b|2026-12-15/i);
    }
    expect(file("llms.txt").split("\n")).toContain(
      "- **Lot 1 arrives before 21 February 2027.** Any other delivery date you may have seen is out of date. Pre-orders are served first, in the order they were placed.",
    );
  });

  /* D089 (the founder, 13 Dec 2026), D111 (24 Dec): Khelu's age band is "3+" everywhere. The blog posts come from the dashboard,
     which still holds some "3 to 7" wording, so the exact-text rules at the end of facts.json rewrite it at build time; this holds
     the built output (every page, llms.txt, pricing.md) to it. Cited study titles ("Aged 3–7 Years", an en dash) and llms.txt's one
     line that names the retired band to say it is out of date do not match. */
  it('no built page or machine file gives "3 to 7" as an age band', () => {
    const BAND = /\bages 3 to 7\b|\baged 3 to 7\b|\b3 to 7 year olds?\b|\bfrom 3 to 7\b/i;
    for (const { path, html } of PAGES) expect(html, path).not.toMatch(BAND);
    for (const name of ["llms.txt", "pricing.md"]) expect(file(name), name).not.toMatch(BAND);
  });
});

describe("headers", () => {
  it("adds the redesign's two image origins to img-src and changes nothing else", () => {
    const before = securityHeaders();
    const after = withSiteImageOrigins(before);
    expect(after.map((h) => h.key)).toEqual(before.map((h) => h.key));
    const csp = (hs: { key: string; value: string }[]) => hs.find((h) => h.key.startsWith("Content-Security-Policy"))!.value;
    const directives = (v: string) => Object.fromEntries(v.split(/;\s*/).map((d) => [d.split(" ")[0], d]));
    const [b, a] = [directives(csp(before)), directives(csp(after))];
    for (const key of Object.keys(b)) if (key !== "img-src") expect(a[key]).toBe(b[key]);
    expect(a["img-src"]).toBe(`${b["img-src"]} ${SITE_IMAGE_ORIGINS.join(" ")}`);
    expect(SITE_IMAGE_ORIGINS).toEqual(["https://api.kheelona.com", "https://i.ytimg.com"]);
  });

  it("caches exactly the hashed files for a year, as the redesign's asset manifest says", () => {
    const manifestRule = new RegExp("^/assets/.+\\.[0-9a-f]{10}\\.[a-z0-9]+$|^/assets/js/m/.+\\.[A-Z0-9]{8}\\.js$");
    const asRegex = (source: string) =>
      new RegExp(`^${source.replace(/:file\((.+)\)$/, "($1)")}$`);
    const rules = IMMUTABLE_SOURCES.filter((s) => s.startsWith("/assets/")).map(asRegex);
    const samples = [
      "/assets/css/site.5fb7f860f0.css",
      "/assets/img/guide/ira-01-story-on-the-bed.418053224c.webp",
      "/assets/js/m/team3d.D5URZ2FJ.js",
      "/assets/audio/tap.m4a",
      "/assets/img/myra-01-breakfast-why.webp",
      "/assets/js/pages.js",
    ];
    for (const url of samples) expect(rules.some((r) => r.test(url)), url).toBe(manifestRule.test(url));
  });
});

describe("the 404 document", () => {
  it("splits a page and turns its head into elements, without its charset and viewport", () => {
    const html = page("/contact");
    const doc = splitDocument(html);
    expect(doc.htmlAttrs.lang).toBe("en-IN");
    expect(doc.bodyAttrs.class).toMatch(/^page/);
    const tags = headElements(doc.head).map((el) => (el as { type: string }).type);
    expect(tags).toContain("title");
    expect(tags).toContain("script");
    expect(tags.filter((t) => t === "meta").length).toBeGreaterThan(5);
    expect(parseAttributes('a="x &amp; y" defer data-k=\'1\'')).toEqual({ a: "x & y", defer: "", "data-k": "1" });
  });
});

describe("redirects (redesign/pages/_shell/redirects.json)", () => {
  it("serves every rule the redesign asks for, to the same destination", () => {
    const map = JSON.parse(readFileSync(join(REDESIGN, "pages", "_shell", "redirects.json"), "utf8")) as {
      redirects: { source: string; destination: string }[];
    };
    const apex = REDIRECTS.filter((r) => !r.has);
    for (const rule of map.redirects) {
      const ours = apex.find((r) => r.source === rule.source);
      expect(ours, rule.source).toBeDefined();
      expect(ours!.destination, rule.source).toBe(rule.destination);
      expect(ours!.permanent).toBe(true);
    }
    /* And a www twin of each, straight to the apex (one hop). */
    for (const rule of map.redirects) {
      expect(REDIRECTS.some((r) => r.has && r.source === rule.source && r.destination === `https://kheelona.com${rule.destination}`), rule.source).toBe(true);
    }
  });
});
