import { readFileSync } from "node:fs";
import { CAMPAIGN_KEYS } from "@/lib/campaign";
import { execFileSync } from "node:child_process";
import { describe, expect, it } from "vitest";
import { CANONICAL_ORIGIN } from "@/config/env";
import * as utm from "../tools/utm/build-link.mjs";

/* The tool is plain JavaScript that `allowJs` types from its code: its destructured options come out required, though
   `path`, `content` and `term` are optional (the tool checks each for undefined). The test calls it with the shape
   the tool actually takes (task 6.3: CANONICAL_ORIGIN replaces the legacy lib/seo SITE_URL, and this file
   type-checks). */
type UtmInput = { source: string; medium: string; campaign: string; path?: string; content?: string; term?: string };
const buildUtmUrl = utm.buildUtmUrl as (input: UtmInput) => string;
const { UtmError, SOURCES, MEDIUMS, SITE_URL } = utm;

/**
 * Campaign tagging, guarded rather than hoped for.
 *
 * The Ahrefs export for the fortnight to 2026-09-05 reads 100% "Direct / None"
 * on utm_campaign and utm_term while a Meta Pixel runs for paid social. An
 * untagged click is untagged forever, so the rules in docs/utm-conventions.md
 * only pay off if something enforces them.
 */

const DOC = readFileSync("docs/utm-conventions.md", "utf8");

/** The backticked values out of one row of the doc's parameter table. */
function documentedValues(param: string): string[] {
  const row = DOC.split("\n").find((line) => line.startsWith(`| \`${param}\``));
  if (!row) throw new Error(`no table row for ${param} in docs/utm-conventions.md`);
  return [...row.split("|")[3].matchAll(/`([^`]+)`/g)].map((m) => m[1]);
}

describe("the builder and the doc cannot drift apart", () => {
  it("offers exactly the sources the doc lists", () => {
    expect(documentedValues("utm_source")).toEqual(SOURCES);
  });

  it("offers exactly the mediums the doc lists", () => {
    expect(documentedValues("utm_medium")).toEqual(MEDIUMS);
  });

  it("builds on the same origin the rest of the site uses", () => {
    expect(SITE_URL).toBe(CANONICAL_ORIGIN);
  });

  it("reproduces the doc's own worked example", () => {
    /* If the example in the doc and the tool ever disagree, one of them is
       teaching the wrong thing. */
    const example = DOC.split("\n").find((l) =>
      l.includes("utm_content=rabbit-hero-a"),
    );
    expect(example).toBeDefined();
    expect(
      buildUtmUrl({
        source: "instagram",
        medium: "paid_social",
        campaign: "2026-10-launch",
        path: "/products/khelu",
        content: "rabbit-hero-a",
      }),
    ).toBe(example!.trim());
  });
});

describe("the builder refuses what silently fragments a report", () => {
  const good = {
    source: "instagram",
    medium: "paid_social",
    campaign: "2026-10-launch",
  } as const;

  it("refuses a source outside the scheme", () => {
    expect(() => buildUtmUrl({ ...good, source: "fb" })).toThrow(UtmError);
  });

  it("refuses casing drift, which is the most common way a report splits", () => {
    expect(() => buildUtmUrl({ ...good, medium: "Paid_Social" })).toThrow(UtmError);
    expect(() => buildUtmUrl({ ...good, campaign: "2026-10-Launch" })).toThrow(UtmError);
  });

  it("insists on the yyyy-mm prefix so campaigns sort and can repeat", () => {
    for (const campaign of ["launch", "2026-13-launch", "202610-launch", "2026-10"]) {
      expect(() => buildUtmUrl({ ...good, campaign }), campaign).toThrow(UtmError);
    }
    expect(buildUtmUrl({ ...good, campaign: "2026-09-preorder-500" })).toContain(
      "utm_campaign=2026-09-preorder-500",
    );
  });

  it("keeps utm_term to paid search, where it is the only field that reads", () => {
    expect(() => buildUtmUrl({ ...good, term: "talking toy" })).toThrow(UtmError);
    expect(buildUtmUrl({ ...good, medium: "cpc", term: "talking toy" })).toContain(
      "utm_term=talking+toy",
    );
  });

  it("refuses a path that is already tagged", () => {
    expect(() => buildUtmUrl({ ...good, path: "/?utm_source=x" })).toThrow(UtmError);
  });
});

describe("the site's own links stay clean", () => {
  /* Rule 2 of the conventions, and the reason it is a rule: a UTM on a link
     from one page of kheelona.com to another starts a NEW analytics session,
     throwing away the attribution of the visit already in progress. Tagging an
     internal link therefore destroys exactly the data the tagging exists to
     collect. */
  const sources = execFileSync("git", ["ls-files", "src"], { encoding: "utf8" })
    .split("\n")
    .filter((f) => /\.(ts|tsx)$/.test(f) && !/\.test\.tsx?$/.test(f));

  /** Writing a tag, not reading one. The store deliberately READS utm_ values
   *  off the landing URL to record which campaign produced an order, and that
   *  must not trip this guard — so match a query string being built, either as
   *  a literal or through URLSearchParams. */
  const WRITES_A_TAG = /[?&]utm_(source|medium|campaign|content|term)=|(?:set|append)\(\s*["'`]utm_/;

  /** Files that tag a link which is not a link between our pages, each with why. Two today: the share message (task
   *  8c.2, D061), whose kheelona.com address is words a parent sends someone else in WhatsApp; that visit starts in
   *  WhatsApp, so the tag attributes it instead of cutting a visit short. src/content/en-IN/share.test.ts proves the
   *  address is never a link on a page, only words inside the message (it reaches the page URL-encoded inside wa.me's
   *  text). Main session ruling at the wave 8c merge, 2026-10-15. A second, K-248 (D080): the Microsoft Shopping feed's
   *  `link` cell, the address Microsoft's free listing sends a shopper to, tagged `bing` / `free_listing` as the founder
   *  approved it (growth decision 2026-12-08-weekly-round-followups). It is a cell in a TSV served to Microsoft, never a link
   *  on a page (test/microsoft-shopping-feed-k248.test.ts proves no page, sitemap or llms.txt names the feed), and the visit
   *  starts on Bing, so the tag attributes it. Proposed by the developer: needs the main session's ruling like the first. */
  const NOT_INTERNAL: ReadonlyMap<string, string> = new Map([
    ["src/content/en-IN/share.ts", "the WhatsApp share message's address (task 8c.2, D061): words sent to someone else, never an internal link"],
    ["src/content/en-IN/feeds/microsoft-shopping.ts", "the Microsoft Shopping feed's link cell (K-248, D080): where Microsoft's free listing sends a shopper, never a link between our pages"],
  ]);

  it("no source file writes a utm_ parameter into a link", () => {
    expect(sources.length).toBeGreaterThan(50);
    const offenders = sources.filter((f) => !NOT_INTERNAL.has(f) && WRITES_A_TAG.test(readFileSync(f, "utf8")));
    expect(offenders, `these tag an internal link: ${offenders.join(", ")}`).toEqual([]);
  });

  it("keeps each exception live: the file exists and still writes its tag (else the exception comes off)", () => {
    for (const [file] of NOT_INTERNAL) {
      expect(sources, file).toContain(file);
      expect(WRITES_A_TAG.test(readFileSync(file, "utf8")), file).toBe(true);
    }
  });

  it("catches a tagged internal link if one is ever added", () => {
    /* Guard the guard: the regex above is the whole test, so prove it fires. */
    expect(WRITES_A_TAG.test('<a href="/products/khelu?utm_source=instagram">')).toBe(true);
    expect(WRITES_A_TAG.test('url.searchParams.set("utm_campaign", c)')).toBe(true);
    /* and that reading one still passes */
    expect(WRITES_A_TAG.test('for (const key of ["utm_source", "utm_medium"])')).toBe(false);
    expect(WRITES_A_TAG.test('params.get("utm_source")')).toBe(false);
  });

  it("the store still records the campaign that produced an order", () => {
    /* The other half of the story, and the reason tagging pays off at all: a
       paid pre-order must be traceable back to the ad that caused it.

       REWRITTEN 2026-09-20. This used to grep create-order for the literal
       "utm_campaign", which stopped being true when the key list was
       single-sourced into lib/campaign.ts — the capture was working perfectly
       and the guard failed. A literal in one file was standing in for the
       invariant, so it now checks the invariant: the list still carries the
       campaign, and the route still reads it off the request rather than
       trusting the browser alone. */
    expect([...CAMPAIGN_KEYS]).toContain("utm_campaign");
    const route = readFileSync("src/app/api/preorder/create-order/route.ts", "utf8");
    expect(route).toContain("readCampaignCookie");
    expect(route).toContain("CAMPAIGN_KEYS");
  });

  /* The fields that are NOT utm_ keys, and so were dropped by everything until
     2026-09-20 (§8.40-j). `placement` is how Audience Network is told from Feed,
     which is the distinction that found a real spend problem. */
  it("carries the paid-social fields Meta actually sends", () => {
    expect([...CAMPAIGN_KEYS]).toContain("placement");
    expect([...CAMPAIGN_KEYS]).toContain("utm_id");
  });
});

/** THE DOC MUST NOT RECOMMEND A PARAMETER THE CODE THROWS AWAY (§8.40-j).
 *
 *  This is the guard for the failure that started the round: an outside
 *  recommendation proposed `utm_id` and `placement`, both of which read as
 *  perfectly tagged in Meta's UI and both of which our five-key allowlist
 *  dropped on the floor — as did posthog-js, whose built-in campaign list
 *  contains neither. A parameter this repo does not name is a parameter that
 *  silently goes nowhere, so the paid-social block and `CAMPAIGN_KEYS` are
 *  checked against each other rather than trusted to stay in step. */
describe("the paid-social block and the code agree", () => {
  const block = DOC.slice(DOC.indexOf("### What to put in the ad's URL parameters"));
  const params = [...block.matchAll(/^([a-z_]+)=/gm)].map((m) => m[1]);

  it("finds the documented parameters", () => {
    expect(params.length).toBeGreaterThanOrEqual(6);
    expect(params).toContain("placement");
  });

  it("recommends nothing the code would silently drop", () => {
    const kept = new Set<string>(CAMPAIGN_KEYS);
    const dropped = params.filter((p) => !kept.has(p));
    expect(
      dropped,
      `docs/utm-conventions.md tells people to send these, and CAMPAIGN_KEYS discards them: ${dropped.join(", ")}`,
    ).toEqual([]);
  });

  /* The value that caused it all must stay named as forbidden. */
  it("still forbids the variable that split one channel into three", () => {
    expect(DOC).toContain("{{site_source_name}}");
    expect(DOC).toMatch(/Never `\{\{site_source_name\}\}`/);
  });
});
