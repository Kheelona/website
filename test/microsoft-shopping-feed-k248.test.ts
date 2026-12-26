import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { FULL_AMOUNT_PAISE, LAUNCH_AMOUNT_PAISE } from "@/config/site";
import { MICROSOFT_SHOPPING_COLUMNS, microsoftShoppingCells } from "@/content/en-IN/feeds/microsoft-shopping";
import type { OfferMode } from "@/content/types";
import { microsoftShoppingFeed } from "@/lib/feeds/microsoft-shopping";
import { buildOffer } from "@/lib/offer/offer";

/**
 * The Microsoft Merchant Center feed at /feeds/microsoft-shopping.tsv (D080, growth team card K-248; spec
 * output/2026-W47/engineering/K248-spec.md acceptance 1 to 7). In token mode the body is the approved file byte for byte (the
 * fixture is a copy of it); in full mode only the price cell differs. The offer is the real `buildOffer`; only the route test
 * mocks `getOffer`. Since D082 (the founder, 12 Dec 2026: no delivery date anywhere, "Lot 1 deliveries will start soon") the
 * availability_date cell is empty in the fixture and the feed alike; the fixture lost the date's 21 bytes and nothing else.
 * Since D089 (the founder, 13 Dec 2026: the age band is "3+") the title and description say "ages 3+" and "aged 3+"; the
 * fixture lost the two "to 7"s' 8 bytes and nothing else. Since D106 (the founder, 22 Dec 2026: "8+ Indian languages"
 * everywhere) the description says "Speaks English and 8+ Indian languages, including Hindi and Kannada"; the fixture gained
 * 9 bytes and nothing else.
 */

const ROOT = join(__dirname, "..");
const FIXTURE = readFileSync(join(__dirname, "fixtures/feeds/microsoft-shopping-approved.tsv"));
const FIXTURE_TEXT = FIXTURE.toString("utf8");

const HEADER = [
  "id",
  "title",
  "description",
  "link",
  "canonical_link",
  "image_link",
  "availability",
  "availability_date",
  "price",
  "brand",
  "identifier_exists",
  "condition",
  "google_product_category",
  "product_type",
];

const feedFor = (mode: OfferMode) => microsoftShoppingFeed(buildOffer(mode));
const rupees = (paise: number) => `${(paise / 100).toFixed(2)} INR`;
const rowsOf = (feed: string) => feed.slice(0, -1).split("\n").map((line) => line.split("\t"));
const PRICE = HEADER.indexOf("price");

describe("the feed body (a to d)", () => {
  it("(a) in token mode is the approved file, byte for byte", () => {
    const body = Buffer.from(feedFor("token"), "utf8");
    expect(body.length).toBe(FIXTURE.length);
    expect(body.equals(FIXTURE)).toBe(true);
  });

  it("(b) in full mode differs only in the price cell, cell by cell", () => {
    const fixture = rowsOf(FIXTURE_TEXT);
    const full = rowsOf(feedFor("full"));
    expect(full.length).toBe(fixture.length);
    for (const [line, cells] of full.entries()) {
      expect(cells.length, `line ${line}`).toBe(HEADER.length);
      for (const [column, cell] of cells.entries()) {
        if (line === 1 && column === PRICE) continue;
        expect(cell, `line ${line}, ${HEADER[column]}`).toBe(fixture[line][column]);
      }
    }
    expect(full[1][PRICE]).toBe(rupees(FULL_AMOUNT_PAISE));
    expect(full[1][PRICE]).not.toBe(fixture[1][PRICE]);
  });

  it("(c) has the exact header row: the fixture's first line, 14 names", () => {
    for (const mode of ["token", "full"] as const) {
      const [header] = rowsOf(feedFor(mode));
      expect(header).toEqual(HEADER);
      expect(header.join("\t")).toBe(FIXTURE_TEXT.split("\n")[0]);
    }
    expect([...MICROSOFT_SHOPPING_COLUMNS]).toEqual(HEADER);
  });

  it("(d) is one header and one data row of 14 cells, LF only, no quote, a final LF, valid UTF-8", () => {
    for (const mode of ["token", "full"] as const) {
      const feed = feedFor(mode);
      expect(feed.endsWith("\n")).toBe(true);
      expect(feed.endsWith("\n\n")).toBe(false);
      expect(feed).not.toContain("\r");
      expect(feed).not.toContain('"');
      const lines = feed.slice(0, -1).split("\n");
      expect(lines.length).toBe(2);
      for (const line of lines) expect(line.split("\t").length).toBe(14);
      const bytes = new TextEncoder().encode(feed);
      expect(new TextDecoder("utf-8", { fatal: true }).decode(bytes)).toBe(feed);
    }
  });

  it("the fixture itself is what the spec says, less the retired date (D082) and the old band's \"to 7\"s (D089), with \"8+ Indian languages\" (D106) and Bluetooth speaker mode (D112): 1,177 bytes, two LF-ended lines", () => {
    expect(FIXTURE.length).toBe(1177);
    expect(FIXTURE_TEXT.split("\n").length).toBe(3);
  });
});

describe("the two computed cells (e, f)", () => {
  it("(e) price is the live headline amount from the checkout's own constants: LAUNCH in token mode, FULL in full mode", () => {
    expect(rowsOf(feedFor("token"))[1][PRICE]).toBe(rupees(LAUNCH_AMOUNT_PAISE));
    expect(rowsOf(feedFor("full"))[1][PRICE]).toBe(rupees(FULL_AMOUNT_PAISE));
    expect(rupees(LAUNCH_AMOUNT_PAISE)).toMatch(/^\d+\.\d\d INR$/);
  });

  it("(e) the price follows the offer it is given, not a number of its own", () => {
    const offer = { ...buildOffer("token"), headlinePaise: 123_456 };
    expect(rowsOf(microsoftShoppingFeed(offer))[1][PRICE]).toBe("1234.56 INR");
  });

  it("(e) neither source file types an amount", () => {
    for (const file of ["src/lib/feeds/microsoft-shopping.ts", "src/content/en-IN/feeds/microsoft-shopping.ts"]) {
      const source = readFileSync(join(ROOT, file), "utf8");
      expect(source, file).not.toMatch(/4999|7999|499900|799900|4,999|7,999/);
    }
  });

  it("(f) availability_date is empty: no delivery date is promised (D082); availability stays preorder", () => {
    const column = HEADER.indexOf("availability_date");
    for (const mode of ["token", "full"] as const) {
      const row = rowsOf(feedFor(mode))[1];
      expect(row[column]).toBe("");
      expect(row[HEADER.indexOf("availability")]).toBe("preorder");
    }
  });
});

describe("the builder refuses a cell that would break the TSV (g)", () => {
  afterEach(() => {
    vi.doUnmock("@/content/en-IN/feeds/microsoft-shopping");
    vi.resetModules();
  });

  it.each([
    ["a tab", "two\twords"],
    ["a double quote", 'a "quoted" word'],
    ["a line feed", "line one\nline two"],
    ["a carriage return", "line one\rline two"],
  ])("throws when a word cell holds %s", async (_name, bad) => {
    vi.resetModules();
    vi.doMock("@/content/en-IN/feeds/microsoft-shopping", async (importOriginal) => {
      const original = await importOriginal<typeof import("@/content/en-IN/feeds/microsoft-shopping")>();
      return { ...original, microsoftShoppingCells: { ...original.microsoftShoppingCells, title: bad } };
    });
    const { microsoftShoppingFeed: build } = await import("@/lib/feeds/microsoft-shopping");
    expect(() => build(buildOffer("token"))).toThrow(/title cell/);
  });

  /* The computed cells can no longer carry a tab since D082: the price is digits and the availability date is empty. */
  it("the computed cells are clean in both modes", () => {
    for (const mode of ["token", "full"] as const) {
      const row = rowsOf(feedFor(mode))[1];
      expect(row[PRICE]).toMatch(/^\d+\.\d\d INR$/);
      expect(row[HEADER.indexOf("availability_date")]).toBe("");
    }
  });

  it("the shipped cells are clean (nothing to throw on)", () => {
    for (const cell of Object.values(microsoftShoppingCells)) expect(cell).not.toMatch(/[\t\r\n"]/);
  });
});

/* (h) The route: getOffer is mocked, everything else is real. */
const mocks = vi.hoisted(() => ({ getOffer: vi.fn() }));
vi.mock("@/lib/offer/get-offer", () => ({ getOffer: mocks.getOffer }));

import * as route from "@/app/feeds/microsoft-shopping.tsv/route";

describe("GET /feeds/microsoft-shopping.tsv (h)", () => {
  it("answers 200 with the TSV type, noindex and the approved body in token mode", async () => {
    mocks.getOffer.mockResolvedValue(buildOffer("token"));
    const response = await route.GET();
    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toBe("text/tab-separated-values; charset=utf-8");
    expect(response.headers.get("x-robots-tag")).toBe("noindex");
    const body = Buffer.from(await response.arrayBuffer());
    expect(body.equals(FIXTURE)).toBe(true);
  });

  it("answers the same with the full price in full mode", async () => {
    mocks.getOffer.mockResolvedValue(buildOffer("full"));
    const response = await route.GET();
    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toBe("text/tab-separated-values; charset=utf-8");
    expect(response.headers.get("x-robots-tag")).toBe("noindex");
    expect(await response.text()).toBe(feedFor("full"));
  });

  it("is prerendered and revalidated within the offer window, like /pricing.md", () => {
    expect(route.dynamic).toBe("force-static");
    expect(route.revalidate).toBe(300);
  });
});

/* (i) Not linked, not listed: the file is for Microsoft's fetcher only. */
describe("nothing publishes the feed's address (i)", () => {
  const TEXT = /\.(html|xml|txt|md|json|js|mjs|cjs|css|svg|py|tsv|yml|yaml)$/;
  const files = readdirSync(join(ROOT, "redesign"), { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile() && TEXT.test(entry.name))
    .map((entry) => join(entry.parentPath, entry.name));

  it("scans the built pages, sitemap.xml, llms.txt, robots.txt and the page sources", () => {
    const names = files.map((file) => relative(join(ROOT, "redesign"), file));
    for (const expected of ["index.html", "sitemap.xml", "llms.txt", "robots.txt", "pricing.md"]) expect(names).toContain(expected);
    expect(names.some((name) => name.startsWith("pages/"))).toBe(true);
  });

  it("no file under redesign/ mentions feeds/microsoft-shopping", () => {
    const hits = files.filter((file) => readFileSync(file, "utf8").includes("feeds/microsoft-shopping"));
    expect(hits.map((file) => relative(ROOT, file))).toEqual([]);
  });
});
