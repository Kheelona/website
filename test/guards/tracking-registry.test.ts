import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  AHREFS_ANALYTICS_KEY,
  GA4_MEASUREMENT_ID,
  META_PIXEL_ID,
  POSTHOG_ASSET_PROXY_PATH,
  POSTHOG_KEY,
  POSTHOG_PROXY_PATH,
} from "@/config/site";
import { CAMPAIGN_KEYS } from "@/lib/campaign";
import { openAiCapiPayload } from "@/lib/ads/openai-capi";
import { OPENAI_PIXEL_ID } from "@/lib/ads/openai-events";
import { OPENAI_AAM_POLICY, OPENAI_PIXEL_PAGES } from "@/lib/ads/openai-pixel";
import type { PreorderRow } from "@/lib/store/db";
import { purchasePayload } from "@/lib/store/meta-capi";
import { purchaseConfirmedEvent, purchaseRefundedEvent } from "@/lib/store/posthog-server";
import { POSTHOG_DISTINCT_ID, POSTHOG_EVENT, POSTHOG_LIB, TABLES as BACKUP_TABLE_LIST } from "../../supabase/functions/db-backup/config";
import { backupEventBody } from "../../supabase/functions/db-backup/posthog";
import { CTAS, CTA_IDS, CTA_VALUES, RESERVED_CTA_VALUES, type CtaValue } from "@/lib/tracking/cta";
import { DESTINATIONS, type DestinationKey } from "@/lib/tracking/destinations";
import { EVENTS, STAMPED_PROPERTIES, type TrackedEvent } from "@/lib/tracking/events";
import { NEW_EVENTS } from "@/lib/tracking/new-events";
import {
  BEACON_LIB,
  BEACON_URL,
  EARLY_LIB,
  POSTHOG_PERSISTENCE_NAME,
  STORE_ARRIVAL_HOSTS,
  STORE_ARRIVED,
  STORE_CTA_TAPPED_EARLY,
} from "@/lib/tracking/beacon";
import { INTERNAL_PROPERTY } from "@/lib/tracking/internal-flag";
import { PAYMENT_WINDOW_HIDDEN } from "@/lib/tracking/payment-window";

/**
 * TRACKING REGISTRY GUARD (task 1.4; ADR-006; architecture §8.2-8.3; QA review N2).
 *
 * The three registries in src/lib/tracking/ are data, and this guard proves them equal to
 * the documents and code they come from, in both directions:
 *
 * - wiki/site/tracking-inventory.md, which records production at tag
 *   archive/pre-reset-2026-10-10: every destination (the 17 rows of "At a glance"), every
 *   public ID, the exact set of existing (destination, event) pairs, every parameter (none
 *   on an automatic event but cta on $autocapture), the dedup key, session replay and the
 *   SDK's campaign properties (parity rows 14 and 17), and the eight existing cta values.
 * - wiki/engineering/architecture.md §8.2-8.3: each destination's kind and gate, every name
 *   of the event column (plain-text names only through ARCH_PLAIN_NAMES), the new events and
 *   their gate (B11), the added Home placement (B9), the new cta values (incl.
 *   whatsapp-float, D050) and every status.
 * - The frozen server payload builders (meta-capi.ts, posthog-server.ts), because the
 *   inventory states the server payloads in prose: the registry must list exactly the
 *   parameters those builders send.
 * - The approved mockups: where each cta value sits.
 *
 * Rows and events a founder decision added AFTER the tag (OpenAI Ads measurement, D069: destinations 18 to 20, status
 * "added", and inventory §16; the early PostHog signals sent by beacon, D070: inventory §17; Meta's AddToCart, D118: one
 * row of inventory §4) are held to the same two-way proof, separately from the tag's own, which are untouched.
 *
 * So it fails when a name, an ID or a parameter is edited, or a row goes missing, on either
 * side. When the inventory changes for a real reason (a founder decision), change the
 * registry in the same commit; never loosen this file to make it pass.
 *
 * The plan and the registry move together: when task 6.2 opens the B11 gate and drops
 * `gated` from events.ts, the main session removes "gated" from architecture §8.2's Status
 * cell for those rows in the same commit, or this guard turns red.
 */

const ROOT = process.cwd();
const read = (path: string) => readFileSync(join(ROOT, path), "utf8");
const INVENTORY = read("wiki/site/tracking-inventory.md");
const ARCHITECTURE = read("wiki/engineering/architecture.md");

/* ── Markdown readers (test-only) ────────────────────────────────────────── */

/** From the heading line starting with `heading` to the next heading of the same or a higher level. */
function section(md: string, heading: string): string {
  const lines = md.split("\n");
  const level = (line: string) => /^(#+) /.exec(line)?.[1].length ?? 0;
  const start = lines.findIndex((l) => l.startsWith(heading));
  if (start < 0) throw new Error(`Heading not found: "${heading}"`);
  const own = level(lines[start]);
  const end = lines.findIndex((l, i) => i > start && level(l) > 0 && level(l) <= own);
  return lines.slice(start, end < 0 ? undefined : end).join("\n");
}

/** Markdown with code ticks and bold removed, whitespace collapsed. */
const plain = (s: string) => s.replace(/\*\*/g, "").replace(/`/g, "").replace(/\s+/g, " ").trim();

const cells = (line: string) =>
  line
    .trim()
    .replace(/^\||\|$/g, "")
    .split(/(?<!\\)\|/)
    .map((c) => c.trim());

/** Body rows of the pipe table in `text` whose header reads exactly `header` (plain text). */
function table(text: string, header: string[]): string[][] {
  const lines = text.split("\n");
  const at = lines.findIndex(
    (l) => l.trim().startsWith("|") && cells(l).map(plain).join("|") === header.join("|"),
  );
  if (at < 0) throw new Error(`Table not found: | ${header.join(" | ")} |`);
  const rows: string[][] = [];
  for (let i = at + 2; i < lines.length && lines[i].trim().startsWith("|"); i++) rows.push(cells(lines[i]));
  return rows;
}

/** One top-level bullet (`- **Label…`) with its continuation lines and sub-bullets. */
function bullet(text: string, label: string): string {
  const lines = text.split("\n");
  const start = lines.findIndex((l) => l.startsWith(`- **${label}`));
  if (start < 0) throw new Error(`Bullet not found: "- **${label}"`);
  const end = lines.findIndex((l, i) => i > start && (l.startsWith("- ") || l.startsWith("#") || l.trim() === ""));
  return lines.slice(start, end < 0 ? undefined : end).join("\n");
}

/** The text with every parenthetical aside removed (they hold units, file refs and notes). */
function withoutAsides(s: string): string {
  let out = s;
  for (let prev = ""; prev !== out; ) {
    prev = out;
    out = out.replace(/\([^()]*\)/g, "");
  }
  return out;
}

/** Every code-font token, in order. */
const code = (s: string) => [...s.matchAll(/`([^`]+)`/g)].map((m) => m[1]);

type InventoryParam = { name: string; hasLiteral: boolean; literal?: unknown };

/** `name` or `name: <literal>`; the literal counts only when it is JSON (a fixed value). */
function param(token: string): InventoryParam {
  const at = token.indexOf(": ");
  if (at < 0) return { name: token, hasLiteral: false };
  const name = token.slice(0, at);
  try {
    return { name, hasLiteral: true, literal: JSON.parse(token.slice(at + 2)) };
  } catch {
    return { name, hasLiteral: false };
  }
}

const paramsOf = (cell: string) => code(withoutAsides(cell)).map(param);
const literalsOf = (ps: InventoryParam[]) =>
  Object.fromEntries(ps.filter((p) => p.hasLiteral).map((p) => [p.name, p.literal]));

/* ── Registry readers ────────────────────────────────────────────────────── */

const destination = (row: number) => DESTINATIONS.find((d) => d.row === row);
const eventsTo = (key: DestinationKey) => EVENTS.filter((e) => e.destinations.includes(key));
const only = (events: readonly TrackedEvent[], name: string) => {
  const hits = events.filter((e) => e.name === name);
  expect(hits, `expected exactly one registry entry named ${name}`).toHaveLength(1);
  return hits[0];
};
const sorted = (xs: readonly string[]) => [...xs].sort();

/** Dotted paths of every leaf of a plain object (arrays count as leaves). */
function leaves(obj: Record<string, unknown>, prefix = ""): string[] {
  return Object.entries(obj).flatMap(([k, v]) =>
    v && typeof v === "object" && !Array.isArray(v)
      ? leaves(v as Record<string, unknown>, `${prefix}${k}.`)
      : [`${prefix}${k}`],
  );
}
const at = (obj: Record<string, unknown>, path: string): unknown =>
  path.split(".").reduce<unknown>((o, k) => (o as Record<string, unknown> | undefined)?.[k], obj);
const leafName = (path: string) => path.split(".").pop() as string;

/* ── 1. Destinations ─────────────────────────────────────────────────────── */

const GLANCE = table(section(INVENTORY, "## At a glance"), [
  "#",
  "Destination",
  "Public ID",
  "Loads from",
  "Host-gated?",
  "Live evidence",
]);
const ARCH_DESTINATIONS = table(section(ARCHITECTURE, "### 8.2 "), [
  "#",
  "Destination",
  "ID",
  "Kind",
  "Gate",
  "Events in this registry",
]);

/** Rows a founder decision added after the freeze tag: the Live evidence cell says "Added after the tag (D0nn, …)". */
const ADDED_GLANCE = GLANCE.filter((r) => /^Added after the tag \(D\d{3}\b/.test(plain(r[5])));
const addedDecision = (row: string[]) => /\bD\d{3}\b/.exec(plain(row[5]))?.[0] ?? "";
const decisionFiles = () => readdirSync(join(ROOT, "wiki/decisions"));

describe("destinations.ts: the inventory's At a glance table, row for row (N2)", () => {
  it("has the 17 inventory rows of the tag, in the inventory's order, then the rows a decision added, and no other", () => {
    expect(GLANCE).toHaveLength(17 + ADDED_GLANCE.length);
    /* The added rows are pinned by number, so one cannot appear (or one of the tag's go) without this list changing. */
    expect(ADDED_GLANCE.map((r) => Number(r[0]))).toEqual([18, 19, 20]);
    expect(GLANCE.slice(0, 17).map((r) => Number(r[0]))).toEqual(Array.from({ length: 17 }, (_, i) => i + 1));
    expect(GLANCE.slice(0, 17).filter((r) => ADDED_GLANCE.includes(r))).toEqual([]);
    expect(DESTINATIONS.map((d) => d.row)).toEqual(GLANCE.map((r) => Number(r[0])));
  });

  it("holds the tag's 17 rows as existing and the added rows as added, each with its decision on file", () => {
    for (const d of DESTINATIONS.slice(0, 17)) expect(d.status, `row ${d.row}`).toBe("existing");
    for (const row of ADDED_GLANCE) {
      const d = destination(Number(row[0]));
      expect(d?.status, `row ${row[0]}`).toBe("added");
      expect(d?.decision, `row ${row[0]} decision`).toBe(addedDecision(row));
      expect(decisionFiles().some((f) => f.startsWith(`${d?.decision}-`)), `${d?.decision} has no file in wiki/decisions`).toBe(true);
    }
  });

  it("uses unique keys", () => {
    expect(new Set(DESTINATIONS.map((d) => d.key)).size).toBe(DESTINATIONS.length);
  });

  it.each(GLANCE)("row %s: name and every public ID as the inventory states them", (n, name, publicId) => {
    const d = destination(Number(n));
    expect(d, `inventory row ${n} (${plain(name)}) is missing from destinations.ts`).toBeDefined();
    expect(d?.name).toBe(plain(name));
    expect(d?.ids, `IDs of row ${n} differ from the inventory`).toEqual([...code(name), ...code(publicId)]);
    expect(d?.status).toBe(Number(n) > 17 ? "added" : "existing");
  });

  it.each(ARCH_DESTINATIONS)("row %s: ID, kind and gate as architecture §8.2", (n, _name, id, kind, gate) => {
    const d = destination(Number(n));
    expect(d, `architecture row ${n} is missing from destinations.ts`).toBeDefined();
    expect(d?.id).toBe(plain(id));
    expect(d?.kind).toBe(plain(kind));
    expect(d?.gate).toBe(plain(gate));
    for (const token of code(id)) expect(d?.ids).toContain(token);
  });

  it("has events exactly for the destinations architecture §8.2 gives events", () => {
    expect(ARCH_DESTINATIONS).toHaveLength(GLANCE.length);
    for (const [n, , , , , events] of ARCH_DESTINATIONS) {
      const d = destination(Number(n));
      const none = /^(none|carries)\b/.test(plain(events));
      expect(eventsTo(d!.key).length > 0, `${d!.key}: architecture says "${plain(events)}"`).toBe(!none);
    }
  });

  it("names the same IDs the gates and the layout use (src/config/site.ts)", () => {
    const ids = (key: DestinationKey) => DESTINATIONS.find((d) => d.key === key)?.ids;
    expect(ids("ahrefs-web-analytics")).toEqual([AHREFS_ANALYTICS_KEY]);
    expect(ids("ga4")).toEqual([GA4_MEASUREMENT_ID]);
    expect(ids("meta-pixel")).toEqual([META_PIXEL_ID]);
    expect(ids("posthog-browser")).toContain(POSTHOG_KEY);
    expect(ids("posthog-proxy")).toEqual([POSTHOG_PROXY_PATH, POSTHOG_ASSET_PROXY_PATH]);
    expect(ids("openai-pixel")).toEqual([OPENAI_PIXEL_ID]);
  });
});

/* ── 2. Events: existing, from the inventory ─────────────────────────────── */

const GA4_TABLE = table(section(INVENTORY, "## 3. "), ["Event", "Parameters", "Fired at", "Triggered by"]);
const META_TABLE = table(section(INVENTORY, "## 4. "), ["Event", "Parameters", "eventID", "Fired at", "When"]);
/** The one row of inventory §4 a founder decision added after the tag (D118: AddToCart). Every other row of §4 is the
 *  tag's own and stays "existing"; this one is "added" and is held to its own section (3h) below. */
const META_ADDED_AFTER_TAG: readonly string[] = ["AddToCart"];
const metaRowIsAdded = (event: string) => META_ADDED_AFTER_TAG.includes(code(event)[0]);
const SNAPSHOT = table(section(INVENTORY, "## Live snapshot"), [
  "Event",
  "Count",
  "Hosts",
  "First / last seen (UTC)",
]);
/** Names the live snapshot shows, setup tests excluded; the `$` ones are the PostHog SDK's. */
const SNAPSHOT_SEEN = SNAPSHOT.filter((r) => !r[3].includes("setup tests")).flatMap((r) => code(r[0]));
const SNAPSHOT_SDK_NAMES = SNAPSHOT_SEEN.filter((n) => n.startsWith("$"));
/* The server payloads are prose in the inventory: read only the bullets that state them. */
const CAPI_EVENT = bullet(section(INVENTORY, "## 5. "), "Event:");
const POSTHOG_SERVER_EVENT = bullet(section(INVENTORY, "## 7. "), "Event:");
const POSTHOG_SERVER_PAYLOAD = bullet(section(INVENTORY, "## 7. "), "Payload");
/** §7's property list: from "properties" to `timestamp` (distinctId and timestamp are not properties). */
const POSTHOG_SERVER_PROPERTIES = POSTHOG_SERVER_PAYLOAD.split("properties ")[1]?.split("`timestamp`")[0] ?? "";
const CARRIERS = table(section(INVENTORY, "## 9. "), ["Carrier", "Set by", "Contents", "Attributes", "Read by"]);
/** The kh_utm row's Contents cell as code tokens: the list's name, then its keys in order. */
const KH_UTM_CONTENTS = code(withoutAsides(CARRIERS.find(([carrier]) => code(carrier)[0] === "kh_utm")?.[2] ?? ""));
/**
 * The campaign keys as inventory §9 lists them for the kh_utm cookie, in order. They reach the
 * order row and purchase_confirmed spreads them flat, so this list, not CAMPAIGN_KEYS, is what the
 * registry and the fixture are held to.
 */
const SECTION9_KEYS = KH_UTM_CONTENTS.slice(1);
const POSTHOG_INIT = table(section(INVENTORY, "## 6. "), ["Option", "Value", "Line"]);
const REPLAY_DENY = bullet(section(INVENTORY, "## 6. "), "Session replay deny list:");
const PROJECT_SETTINGS = bullet(section(INVENTORY, "## 6. "), "Project-level settings");
/**
 * Events posthog-js 1.434.2 sends because a project setting turns them on, keyed by the
 * setting as inventory §6's project-settings bullet words it. The live snapshot counts
 * `events`, which does not hold them, so they cannot be read from it: heatmap data is sent as
 * `capture("$$heatmap", { $heatmap_data })` (read from the installed SDK) and the snapshot
 * shows no `$$heatmap` while heatmaps are on.
 */
const SETTING_EVENTS: Record<string, string> = { "heatmaps on": "$$heatmap" };
/** The setting-only events whose setting inventory §6 records as on. */
const SETTING_EVENT_NAMES = Object.entries(SETTING_EVENTS)
  .filter(([setting]) => plain(PROJECT_SETTINGS).includes(setting))
  .map(([, name]) => name);
const PARITY = table(section(INVENTORY, "## Parity checklist"), [
  "#",
  "Destination",
  "Event / behaviour",
  "Parameters that must match",
  "Fired from (old)",
  "How QA proves it",
]);
const parityRow = (n: string) => {
  const row = PARITY.find((r) => r[0] === n);
  if (!row) throw new Error(`Parity checklist row ${n} not found`);
  return row;
};

/**
 * The names architecture §8.2 writes outside code font, each mapped to its registry name. Any
 * other plain-text name fails the guard, so nothing in the plan's event column is dropped unread.
 */
const ARCH_PLAIN_NAMES: Record<string, string> = {
  /* Vercel WA and Ahrefs: their scripts' automatic pageviews (inventory §1-2). */
  pageview: "pageview",
  /* Session replay: posthog-js 1.434.2 sends recordings as `$snapshot` (read from the installed
     SDK); the live snapshot cannot show it because it counts `events`, where recordings are not
     stored (inventory §6 replay options and deny list; parity row 17). */
  replay: "$snapshot",
};

/** Inventory literals that are deliberately NOT fixed in the registry, each with its reason. */
const NOT_FIXED: Record<string, string> = {
  "ViewContent.value":
    "the offer headline in rupees, read from the offer (architecture §8.2, ADR-005, B9); 4999 in token mode",
};

function expectFixedAsInventory(e: TrackedEvent, ps: InventoryParam[]) {
  const literals = literalsOf(ps);
  for (const key of Object.keys(literals)) if (`${e.name}.${key}` in NOT_FIXED) delete literals[key];
  expect(e.fixed ?? {}, `${e.name}: fixed values differ from the inventory's literals`).toEqual(literals);
}

describe("events.ts: existing events equal the inventory", () => {
  it("every (name, destination) pair is registered once", () => {
    const pairs = EVENTS.flatMap((e) => e.destinations.map((d) => `${d}:${e.name}`));
    expect(new Set(pairs).size).toBe(pairs.length);
  });

  it("automatic pageviews: Vercel Web Analytics and Ahrefs (inventory §1-2, N2)", () => {
    for (const [heading, key] of [
      ["## 1. ", "vercel-web-analytics"],
      ["## 2. ", "ahrefs-web-analytics"],
    ] as const) {
      expect(section(INVENTORY, heading)).toContain("automatic pageviews only");
      expect(eventsTo(key).map((e) => [e.name, e.automatic, e.params.length, e.status])).toEqual([
        ["pageview", true, 0, "existing"],
      ]);
    }
  });

  it("GA4: page_view is its only automatic event (inventory §3)", () => {
    expect(section(INVENTORY, "## 3. ")).toContain("`page_view` from `gtag('config')`");
    expect(eventsTo("ga4").filter((e) => e.automatic).map((e) => e.name)).toEqual(["page_view"]);
  });

  it("GA4: the custom events, by name, each with its parameters in order", () => {
    expect(GA4_TABLE.length).toBeGreaterThan(0);
    const expected = GA4_TABLE.map(([event, ps]) => [code(event)[0], paramsOf(ps).map((p) => p.name)]);
    const actual = eventsTo("ga4")
      .filter((e) => !e.automatic && e.status === "existing")
      .map((e) => [e.name, [...e.params]]);
    expect(sorted(actual.map(([n]) => n as string))).toEqual(sorted(expected.map(([n]) => n as string)));
    for (const [name, params] of expected) {
      expect(only(eventsTo("ga4"), name as string).params, `${name} parameters`).toEqual(params);
    }
  });

  it.each(GA4_TABLE)("GA4 %s: fixed values as the inventory's literals, status existing", (event, ps) => {
    const e = only(eventsTo("ga4"), code(event)[0]);
    expect(e.status).toBe("existing");
    expectFixedAsInventory(e, paramsOf(ps));
  });

  it("PostHog receives the same custom events and parameters as GA4 (inventory §6)", () => {
    expect(section(INVENTORY, "## 6. ")).toContain("same six names and parameters as GA4");
    for (const [event] of GA4_TABLE) {
      expect(only(eventsTo("ga4"), code(event)[0]).destinations).toContain("posthog-browser");
    }
  });

  it("Meta Pixel: the events, by name, each with its parameters in order and its eventID", () => {
    expect(META_TABLE.length).toBeGreaterThan(0);
    const names = [...new Set(META_TABLE.map(([event]) => code(event)[0]))];
    expect(sorted(eventsTo("meta-pixel").map((e) => e.name))).toEqual(sorted(names));
    for (const [event, ps, eventId] of META_TABLE) {
      const e = only(eventsTo("meta-pixel"), code(event)[0]);
      expect(e.params, `${e.name} parameters`).toEqual(paramsOf(ps).map((p) => p.name));
      expect(e.eventId, `${e.name} eventID`).toBe(plain(eventId) === "none" ? undefined : code(eventId)[0]);
      expect(e.status, `${e.name} status`).toBe(metaRowIsAdded(event) ? "added" : "existing");
      expectFixedAsInventory(e, paramsOf(ps));
    }
  });

  it("PostHog SDK events equal the live snapshot's (setup tests excluded), plus replay and the setting-only ones", () => {
    expect(SNAPSHOT_SDK_NAMES.length).toBeGreaterThan(0);
    expect(sorted(eventsTo("posthog-browser").filter((e) => e.automatic).map((e) => e.name))).toEqual(
      sorted([...SNAPSHOT_SDK_NAMES, ARCH_PLAIN_NAMES.replay, ...SETTING_EVENT_NAMES]),
    );
    const registered = new Set<string>(EVENTS.map((e) => e.name));
    for (const n of SNAPSHOT_SEEN) expect(registered.has(n), `${n} is seen live but not registered`).toBe(true);
  });

  it("the existing events are exactly the inventory's, destination by destination (no more, no fewer)", () => {
    const expectedPairs = new Set([
      "vercel-web-analytics:pageview",
      "ahrefs-web-analytics:pageview",
      "ga4:page_view",
      ...GA4_TABLE.flatMap(([e]) => [`ga4:${code(e)[0]}`, `posthog-browser:${code(e)[0]}`]),
      ...META_TABLE.filter(([e]) => !metaRowIsAdded(e)).map(([e]) => `meta-pixel:${code(e)[0]}`),
      `meta-capi:${code(CAPI_EVENT)[0]}`,
      `posthog-server:${code(POSTHOG_SERVER_EVENT)[0]}`,
      ...SNAPSHOT_SDK_NAMES.map((n) => `posthog-browser:${n}`),
      `posthog-browser:${ARCH_PLAIN_NAMES.replay}`,
      ...SETTING_EVENT_NAMES.map((n) => `posthog-browser:${n}`),
    ]);
    const registered = EVENTS.filter((e) => e.status === "existing").flatMap((e) =>
      e.destinations.map((d) => `${d}:${e.name}`),
    );
    expect(sorted(registered)).toEqual(sorted([...expectedPairs]));
  });

  it("automatic events carry no parameter of their own, except cta on $autocapture", () => {
    for (const e of EVENTS.filter((x) => x.automatic)) {
      expect(e.params, e.name).toEqual(e.name === "$autocapture" ? ["cta"] : []);
    }
  });

  it("only the events the inventory gives an eventID carry a dedup key (GA4 and PostHog send none)", () => {
    expect(code(CAPI_EVENT)).toContain("event_id: purchase_<order ref>");
    const withId = [
      ...META_TABLE.filter(([, , eventId]) => plain(eventId) !== "none").map(([e]) => `meta-pixel:${code(e)[0]}`),
      `meta-capi:${code(CAPI_EVENT)[0]}`,
    ];
    const registered = EVENTS.filter((e) => e.eventId && e.status === "existing").map(
      (e) => `${e.destinations.join("+")}:${e.name}`,
    );
    expect(sorted(registered)).toEqual(sorted(withId));
    expect(sorted(registered)).toEqual(["meta-capi:Purchase", "meta-pixel:Purchase"]);
  });

  it("session replay is registered as $snapshot: SDK, existing, never on the deny list (inventory §6, parity 17)", () => {
    const [, destination, behaviour, mustMatch] = parityRow("17");
    expect([plain(destination), plain(behaviour)]).toEqual(["PostHog", "session replay"]);
    expect(POSTHOG_INIT.some(([option]) => code(option)[0] === "disable_session_recording")).toBe(true);
    const deny = code(REPLAY_DENY).find((t) => t.startsWith("POSTHOG_REPLAY_DENY_PATHS = "));
    expect(deny, "inventory §6 deny list").toBeDefined();
    const replay = only(eventsTo("posthog-browser"), ARCH_PLAIN_NAMES.replay);
    expect(replay).toMatchObject({ automatic: true, params: [], status: "existing" });
    expect(replay.neverOn).toEqual(JSON.parse(deny!.slice("POSTHOG_REPLAY_DENY_PATHS = ".length)));
    for (const path of code(mustMatch.split("never on")[1] ?? "")) expect(replay.neverOn).toContain(path);
    expect(EVENTS.filter((e) => e.neverOn).map((e) => e.name)).toEqual([ARCH_PLAIN_NAMES.replay]);
  });

  it("heatmaps are registered as $$heatmap: SDK, existing, no parameters (inventory §6 project settings)", () => {
    expect(SETTING_EVENT_NAMES, "inventory §6 records heatmaps on").toEqual(["$$heatmap"]);
    const heatmap = only(eventsTo("posthog-browser"), "$$heatmap");
    expect(heatmap).toMatchObject({ destinations: ["posthog-browser"], automatic: true, params: [], status: "existing" });
  });

  it("campaign properties the SDK adds (custom_campaign_params) sit on the events parity row 14 checks", () => {
    const option = POSTHOG_INIT.find(([o]) => code(o)[0] === "custom_campaign_params");
    expect(option, "inventory §6 init option custom_campaign_params").toBeDefined();
    const names = JSON.parse(code(withoutAsides(option![1]))[0]) as string[];
    const [, destination, behaviour, mustMatch] = parityRow("14");
    expect(plain(destination)).toBe("PostHog");
    expect(mustMatch).toContain("campaign props");
    for (const n of code(mustMatch)) expect(names, `parity row 14 names ${n}`).toContain(n);
    for (const n of names) expect(SECTION9_KEYS, `${n} is a campaign key (inventory §9)`).toContain(n);
    const checked = code(withoutAsides(behaviour));
    expect(checked.length).toBeGreaterThan(0);
    for (const e of EVENTS) {
      const expected = e.destinations.includes("posthog-browser") && checked.includes(e.name)
        ? { option: "custom_campaign_params", names }
        : undefined;
      expect(e.sdkParams, `${e.name} SDK campaign properties`).toEqual(expected);
    }
  });

  it("registers no one-off setup-test event", () => {
    const setup = SNAPSHOT.filter((r) => r[3].includes("setup tests")).flatMap((r) => code(r[0]));
    expect(setup.length).toBeGreaterThan(0);
    for (const n of setup) expect(EVENTS.map((e) => e.name)).not.toContain(n);
  });

  it("$autocapture carries cta, promoted from data-ph-capture-attribute-cta (inventory §6)", () => {
    expect(section(INVENTORY, "## 6. ")).toContain("top-level `cta` property on `$autocapture`");
    expect(only(eventsTo("posthog-browser"), "$autocapture").params).toEqual(["cta"]);
  });
});

/* ── 3. Server events: the inventory's prose and the frozen builders ─────── */

const REF = "KH-TEST-0001";
const order = (): PreorderRow => ({
  id: 1,
  order_ref: REF,
  tier: "launch",
  amount_paise: 49_900,
  status: "paid",
  parent_name: "Test Parent",
  phone: "+919000000000",
  email: "parent@example.com",
  child_age: "4",
  wa_consent: true,
  terms_accepted_at: null,
  address: null,
  rzp_order_id: "order_test",
  rzp_payment_id: "pay_test",
  balance_status: "due",
  utm: Object.fromEntries(SECTION9_KEYS.map((k) => [k, "test"])),
  fb_attrib: { fbp: "fb.1.1.1", fbc: "fb.1.1.test", ip: "203.0.113.9", ua: "Mozilla/5.0" },
  ph_distinct_id: "device-test",
  created_at: "2026-10-01T00:00:00.000Z",
  paid_at: "2026-10-01T00:00:00.000Z",
});

describe("events.ts: server events", () => {
  const capi = () => only(eventsTo("meta-capi"), "Purchase");
  const confirmed = () => only(eventsTo("posthog-server"), "purchase_confirmed");

  it("Meta CAPI sends one event, Purchase (inventory §5)", () => {
    expect(CAPI_EVENT).toContain("one name only, `Purchase`");
    expect(eventsTo("meta-capi").map((e) => [e.name, e.status])).toEqual([["Purchase", "existing"]]);
  });

  it("CAPI Purchase: parameters are exactly what the frozen purchasePayload sends", () => {
    const { event_name, ...event } = purchasePayload(order(), "TOKEN").data[0];
    expect(event_name).toBe("Purchase");
    expect(sorted(capi().params)).toEqual(sorted(leaves(event)));
  });

  it("CAPI Purchase: every parameter is named in inventory §5", () => {
    const named = new Set(code(CAPI_EVENT).map((t) => param(t).name));
    for (const p of capi().params) expect(named.has(leafName(p)), `${p} is not in inventory §5`).toBe(true);
  });

  it("CAPI Purchase: fixed values and the dedup key equal the payload and the inventory", () => {
    const event = purchasePayload(order(), "TOKEN").data[0];
    const fixed = capi().fixed ?? {};
    for (const [path, value] of Object.entries(fixed)) expect(at(event, path), path).toEqual(value);
    expect(Object.fromEntries(Object.entries(fixed).map(([p, v]) => [leafName(p), v]))).toEqual(
      literalsOf(code(CAPI_EVENT).map(param)),
    );
    expect(capi().eventId?.replace("<order ref>", REF)).toBe(event.event_id);
    expect(only(eventsTo("meta-pixel"), "Purchase").eventId).toBe(capi().eventId);
  });

  it("PostHog server sends one event, purchase_confirmed (inventory §7)", () => {
    expect(code(POSTHOG_SERVER_EVENT)).toContain("purchase_confirmed");
    /* The tag's one server event. D074's added refund event is held to inventory §7's added bullets in 3d below, which also
       pins this destination's whole list. */
    expect(eventsTo("posthog-server").filter((e) => e.status === "existing").map((e) => [e.name, e.status])).toEqual([
      ["purchase_confirmed", "existing"],
    ]);
  });

  it("purchase_confirmed: parameters are exactly the frozen builder's (env only as the registered addition)", () => {
    const event = purchaseConfirmedEvent(order());
    expect(event.event).toBe("purchase_confirmed");
    const added = (confirmed().added ?? []).map((a) => a.name);
    expect(sorted(Object.keys(event.properties).filter((k) => !added.includes(k)))).toEqual(
      sorted(confirmed().params),
    );
  });

  it("CAMPAIGN_KEYS (src/lib/campaign.ts) is inventory §9's kh_utm list, key for key, in order", () => {
    expect(KH_UTM_CONTENTS[0], "inventory §9 kh_utm Contents names the list first").toBe("CAMPAIGN_KEYS");
    expect([...CAMPAIGN_KEYS]).toEqual(SECTION9_KEYS);
  });

  it("purchase_confirmed: the campaign keys between source and $process_person_profile are inventory §9's", () => {
    const params = confirmed().params;
    const from = params.indexOf("source");
    const to = params.indexOf("$process_person_profile");
    expect(from, "source").toBeGreaterThanOrEqual(0);
    expect(to, "$process_person_profile after source").toBeGreaterThan(from);
    expect(params.slice(from + 1, to)).toEqual(SECTION9_KEYS);
  });

  it("purchase_confirmed: the parameters are exactly inventory §7's, in order (utm_* is §9's utm_ keys)", () => {
    const named = code(POSTHOG_SERVER_PROPERTIES).map((t) => param(t).name);
    for (const literal of ["utm_*", "utm_id", "placement"]) {
      expect(named, `inventory §7 names ${literal} literally`).toContain(literal);
    }
    const utm = SECTION9_KEYS.filter((k) => k.startsWith("utm_"));
    const expanded = [...new Set(named.flatMap((n) => (n === "utm_*" ? utm : [n])))];
    expect(confirmed().params).toEqual(expanded);
  });

  it("purchase_confirmed: fixed values equal the builder and the inventory", () => {
    const { properties } = purchaseConfirmedEvent(order());
    const fixed = confirmed().fixed ?? {};
    for (const [k, v] of Object.entries(fixed)) expect(properties[k], k).toEqual(v);
    expect(fixed).toEqual(literalsOf(code(POSTHOG_SERVER_PAYLOAD).map(param)));
  });

  it("purchase_confirmed: env (SITE_ENV) on non-production builds is registered as new (architecture §8.2, N4)", () => {
    const row = table(section(ARCHITECTURE, "### 8.2 "), [
      "Event",
      "Destinations",
      "Parameters (unchanged)",
      "Fired by",
      "Status",
    ]).find(([event]) => code(event)[0] === "purchase_confirmed");
    expect(row?.[2]).toContain("`env: SITE_ENV`");
    /* The registered additions, exactly: `env` (N4), D075's optional `$session_id`, which section 3e holds to inventory §7,
       and D116's `meta_capi`, which section 3g does. */
    expect(confirmed().added?.map((a) => [a.name, a.value, a.status])).toEqual([
      ["env", "SITE_ENV", "new"],
      ["$session_id", "ph_session_id", "new"],
      ["meta_capi", "reportPurchaseToMeta", "new"],
    ]);
  });
});

/* ── 3b. OpenAI Ads measurement (D069): added after the tag, held to inventory §16 ─────────── */

const OPENAI_SECTION = section(INVENTORY, "## 16. ");
const OPENAI_TABLE = table(OPENAI_SECTION, ["Event", "Parameters", "eventID", "Fired at", "When"]);
const OPENAI_EVENT = bullet(OPENAI_SECTION, "Event:");
/** A fully populated order, so the allow-list sees every field the OpenAI payload can carry. */
const openAiOrder = (): PreorderRow => ({
  ...order(),
  fb_attrib: {
    fbp: "fb.1.1.1",
    fbc: "fb.1.1.test",
    ip: "203.0.113.9",
    ua: "Mozilla/5.0",
    oai_oppref: "f6_test_ref",
    oai_obref: "3f2a9c1e-77aa-4b1d-9c10-0123456789ab",
  },
});

describe("events.ts: OpenAI Ads measurement, added by D069, equals inventory §16", () => {
  const pixel = () => eventsTo("openai-pixel");
  const capi = () => only(eventsTo("openai-capi"), "order_created");

  it("registers exactly D069's added events: §16's three browser events and its one server event, each with its decision on file", () => {
    expect(sorted(pixel().map((e) => e.name))).toEqual(sorted(OPENAI_TABLE.map(([e]) => code(e)[0])));
    expect(sorted(pixel().map((e) => e.name))).toEqual(["checkout_started", "order_created", "page_viewed"]);
    expect(eventsTo("openai-capi").map((e) => [e.name, e.status])).toEqual([["order_created", "added"]]);
    expect(code(OPENAI_EVENT)).toContain("order_created");
    /* D070's PostHog events and D074's refund event are added events too, held to inventory §17 and §7 below: this list is D069's. */
    const added = EVENTS.filter((e) => e.status === "added" && e.decision === "D069");
    expect(sorted(added.flatMap((e) => e.destinations.map((d) => `${d}:${e.name}`)))).toEqual([
      "openai-capi:order_created",
      "openai-pixel:checkout_started",
      "openai-pixel:order_created",
      "openai-pixel:page_viewed",
    ]);
    for (const e of added) {
      expect(e.decision, `${e.name} decision`).toBe("D069");
      expect(decisionFiles().some((f) => f.startsWith(`${e.decision}-`)), `${e.decision} has no file in wiki/decisions`).toBe(true);
    }
    /* Every added event belongs to one of the decisions that added events; each needs its own section here (D074: 3d, D076: 3f, D118: 3h). */
    expect(sorted([...new Set(EVENTS.filter((e) => e.status === "added").map((e) => e.decision ?? "none"))])).toEqual(["D069", "D070", "D074", "D076", "D118"]);
  });

  it("browser events: the parameters in §16's order, its literals as fixed values, its dedup key", () => {
    for (const [event, ps, eventId] of OPENAI_TABLE) {
      const e = only(pixel(), code(event)[0]);
      expect([...e.params], `${e.name} parameters`).toEqual(paramsOf(ps).map((p) => p.name));
      expect(e.fixed ?? {}, `${e.name} fixed values`).toEqual(literalsOf(paramsOf(ps)));
      expect(e.eventId ?? "none", `${e.name} eventID`).toBe(plain(eventId) === "none" ? "none" : code(eventId)[0]);
    }
  });

  it("server order_created: the parameters are exactly what openAiCapiPayload sends", () => {
    const [event] = openAiCapiPayload(openAiOrder()).events;
    expect(sorted(capi().params)).toEqual(sorted(leaves(event as unknown as Record<string, unknown>)));
  });

  it("server order_created: every parameter and fixed value is named in §16, and the dedup key is the order reference", () => {
    const [event] = openAiCapiPayload(openAiOrder()).events;
    const named = new Set(code(OPENAI_EVENT).map((t) => param(t).name));
    for (const p of capi().params) expect(named.has(leafName(p)), `${p} is not in inventory §16`).toBe(true);
    const fixed = capi().fixed ?? {};
    for (const [path, value] of Object.entries(fixed)) {
      expect(at(event as unknown as Record<string, unknown>, path), path).toEqual(value);
      expect(code(OPENAI_EVENT), `${path} literal in §16`).toContain(`${leafName(path)}: ${JSON.stringify(value)}`);
    }
    expect(capi().eventId?.replace("<order ref>", REF)).toBe(event.id);
    expect(only(pixel(), "order_created").eventId).toBe(capi().eventId);
  });

  it("§16 states the loader's policy and pages as the code holds them", () => {
    const text = plain(OPENAI_SECTION);
    expect(text).toContain(`"${OPENAI_AAM_POLICY}" (default)`);
    for (const page of [...OPENAI_PIXEL_PAGES.marketing, ...OPENAI_PIXEL_PAGES.store]) expect(text, page).toContain(page);
    expect(text).toContain("OPENAI_PIXEL_PAGES");
    expect(text).toContain(OPENAI_PIXEL_ID);
    expect(text).toContain("OPENAI_ADS_CAPI_KEY");
  });

  it("the registry's cookie row names kh_oppref, and §9 lists it as a carrier", () => {
    expect(destination(20)?.ids).toEqual(["kh_oppref"]);
    expect(CARRIERS.map(([carrier]) => code(carrier)[0])).toContain("kh_oppref");
  });
});

/* ── 3c. Early store signals (D070, B7c and B5): added after the tag, held to inventory §17 ─────────── */

const EARLY_SECTION = section(INVENTORY, "## 17. ");
const EARLY_TABLE = table(EARLY_SECTION, ["Event", "Parameters", "Fired at", "When"]);

describe("events.ts: the early store signals, added by D070, equal inventory §17", () => {
  const added = () => EVENTS.filter((e) => e.status === "added" && e.decision === "D070");

  it("registers exactly §17's three events, PostHog only, added, with the decision on file", () => {
    expect(sorted(added().map((e) => e.name))).toEqual(sorted(EARLY_TABLE.map(([e]) => code(e)[0])));
    expect(sorted(added().map((e) => e.name))).toEqual(["preorder_payment_window_hidden", "store_arrived", "store_cta_tapped_early"]);
    for (const e of added()) {
      expect(e.destinations, `${e.name} destinations`).toEqual(["posthog-browser"]);
      expect(e.status).toBe("added");
      expect(decisionFiles().some((f) => f.startsWith("D070-")), "D070 has a file in wiki/decisions").toBe(true);
    }
  });

  it("their parameters and fixed values are §17's, in its order", () => {
    for (const [event, ps] of EARLY_TABLE) {
      const e = only(added(), code(event)[0]);
      expect([...e.params], `${e.name} parameters`).toEqual(paramsOf(ps).map((p) => p.name));
      expect(e.fixed ?? {}, `${e.name} fixed values`).toEqual(literalsOf(paramsOf(ps)));
      expect(e.eventId, `${e.name} has no dedup key`).toBeUndefined();
    }
  });

  it("they never go to GA4, Meta or OpenAI, and carry nothing a parent typed", () => {
    expect(plain(EARLY_SECTION)).toContain("never to GA4, Meta or OpenAI");
    for (const e of added()) {
      expect(e.destinations.filter((d) => d !== "posthog-browser"), e.name).toEqual([]);
      for (const forbidden of ["email", "phone", "parentName", "childAge", "orderRef", "transaction_id", "address"]) {
        expect(e.params, `${e.name} must not carry ${forbidden}`).not.toContain(forbidden);
      }
    }
  });

  it("§17 states the transport, the hosts and the deny paths as the code holds them", () => {
    const text = plain(EARLY_SECTION);
    expect(text).toContain(BEACON_URL.replace("?compression=base64", ""));
    expect(text).toContain("compression=base64");
    for (const host of STORE_ARRIVAL_HOSTS) expect(text, host).toContain(host);
    expect(text).toContain("STORE_ARRIVAL_HOSTS");
    expect(text).toContain("POSTHOG_REPLAY_DENY_PATHS");
    expect(text).toContain("CAMPAIGN_KEYS");
    expect(text).toContain(POSTHOG_PERSISTENCE_NAME.replace(POSTHOG_KEY, "<key>"));
    expect(code(EARLY_SECTION)).toContain(INTERNAL_PROPERTY); // the team flag's name, as applyInternalFlag registers it
  });

  it("their names are the ones the senders use", () => {
    expect(STORE_ARRIVED).toBe("store_arrived");
    expect(PAYMENT_WINDOW_HIDDEN).toBe("preorder_payment_window_hidden");
    expect(STORE_CTA_TAPPED_EARLY).toBe("store_cta_tapped_early");
    expect(only(added(), "store_cta_tapped_early").fixed?.$lib).toBe(BEACON_LIB); // beaconCapture's, the shell sends it
    expect(EARLY_LIB).toBe(only(added(), "store_arrived").fixed?.$lib);
    expect(BEACON_LIB).toBe(only(added(), "preorder_payment_window_hidden").fixed?.$lib);
  });
});

/* ── 3d. The server refund event (D074, K-124): added after the tag, held to inventory §7's added bullets ─────────── */

const REFUND_SECTION = section(INVENTORY, "## 7. ");
const REFUND_EVENT = bullet(REFUND_SECTION, "Added after the tag");
const REFUND_PAYLOAD = bullet(REFUND_SECTION, "Refund payload");
/** The refund bullet's property list: from "properties " to "plus " (the `env` addition is registered separately). */
const REFUND_PROPERTIES = REFUND_PAYLOAD.split("properties ")[1]?.split("plus ")[0] ?? "";
const refundDetail = { refundedPaise: 49_900, partial: false };

describe("events.ts: the server refund event, added by D074, equals inventory §7", () => {
  const refunded = () => only(eventsTo("posthog-server"), "purchase_refunded");

  it("registers one added event beside purchase_confirmed, PostHog server only, with the decision on file", () => {
    expect(code(REFUND_EVENT)).toContain("purchase_refunded");
    expect(eventsTo("posthog-server").map((e) => [e.name, e.status, e.decision])).toEqual([
      ["purchase_confirmed", "existing", undefined],
      ["purchase_refunded", "added", "D074"],
      ["db_backup_completed", "added", "D076"],
    ]);
    expect(refunded().destinations).toEqual(["posthog-server"]);
    expect(decisionFiles().some((f) => f.startsWith("D074-")), "D074 has a file in wiki/decisions").toBe(true);
  });

  it("parameters are exactly the builder's (env only as the registered addition) and inventory §7's, in order", () => {
    const event = purchaseRefundedEvent(order(), refundDetail);
    expect(event.event).toBe("purchase_refunded");
    const added = (refunded().added ?? []).map((a) => a.name);
    expect(sorted(Object.keys(event.properties).filter((k) => !added.includes(k)))).toEqual(sorted(refunded().params));
    const named = code(REFUND_PROPERTIES).map((t) => param(t).name);
    for (const literal of ["utm_*", "utm_id", "placement"]) {
      expect(named, `inventory §7 names ${literal} literally`).toContain(literal);
    }
    const utm = SECTION9_KEYS.filter((k) => k.startsWith("utm_"));
    const expanded = [...new Set(named.flatMap((n) => (n === "utm_*" ? utm : [n])))];
    expect(refunded().params).toEqual(expanded);
    /* The campaign keys sit between source and $process_person_profile, as purchase_confirmed's do, and are §9's. */
    const params = refunded().params;
    expect(params.slice(params.indexOf("source") + 1, params.indexOf("$process_person_profile"))).toEqual(SECTION9_KEYS);
  });

  it("fixed values equal the builder and the inventory", () => {
    const { properties } = purchaseRefundedEvent(order(), refundDetail);
    const fixed = refunded().fixed ?? {};
    for (const [k, v] of Object.entries(fixed)) expect(properties[k], k).toEqual(v);
    expect(fixed).toEqual(literalsOf(code(REFUND_PROPERTIES).map(param)));
  });

  it("env (SITE_ENV) on non-production builds is registered as new, as purchase_confirmed's is", () => {
    expect(refunded().added?.map((a) => [a.name, a.value, a.status])).toEqual([["env", "SITE_ENV", "new"]]);
    expect(plain(REFUND_PAYLOAD)).toContain("env: SITE_ENV off production");
  });

  it("goes to PostHog server only, and carries nothing a parent typed, no payment id and no refund id", () => {
    expect(plain(REFUND_EVENT)).toContain("never sent to GA4, Meta or OpenAI");
    expect(refunded().destinations.filter((d) => d !== "posthog-server")).toEqual([]);
    for (const forbidden of ["email", "phone", "parent_name", "parentName", "child_age", "childAge", "address", "payment_id", "refund_id"]) {
      expect(refunded().params, `purchase_refunded must not carry ${forbidden}`).not.toContain(forbidden);
    }
    expect(Object.keys(purchaseRefundedEvent(order(), refundDetail).properties).filter((k) => /payment|refund_id|email|phone|parent|child|address/i.test(k))).toEqual([]);
  });
});

/* ── 3e. The session id on the sale (D075, K-124b): an optional addition to purchase_confirmed, held to inventory §7 ─────────── */

const SESSION_ID_BULLET = bullet(REFUND_SECTION, "Session id on the sale");
const SESSION_ID = "0199a2f1-7c3e-7b4a-9c10-0123456789ab";

describe("events.ts: $session_id on purchase_confirmed, added by D075, equals inventory §7", () => {
  const confirmed = () => only(eventsTo("posthog-server"), "purchase_confirmed");
  const refunded = () => only(eventsTo("posthog-server"), "purchase_refunded");
  const withSession = () => ({ ...order(), ph_session_id: SESSION_ID });

  it("registers $session_id as an optional addition to purchase_confirmed, beside env, with the decision on file", () => {
    expect(code(SESSION_ID_BULLET)).toContain("$session_id");
    expect(confirmed().status, "purchase_confirmed stays the tag's event: the session id is an addition to it").toBe("existing");
    expect(confirmed().added?.find((a) => a.name === "$session_id")).toMatchObject({ value: "ph_session_id", status: "new" });
    expect(confirmed().params, "an addition is not a parameter of the tag's payload (as env is not)").not.toContain("$session_id");
    expect(decisionFiles().some((f) => f.startsWith("D075-")), "D075 has a file in wiki/decisions").toBe(true);
  });

  it("the builder sends exactly that key beyond the registered parameters, and only when the order stored a session id", () => {
    const added = (confirmed().added ?? []).map((a) => a.name);
    const keys = (o: Parameters<typeof purchaseConfirmedEvent>[0]) =>
      sorted(Object.keys(purchaseConfirmedEvent(o).properties).filter((k) => !added.includes(k) || k === "$session_id"));
    expect(keys(order())).toEqual(sorted(confirmed().params));
    expect(keys(withSession())).toEqual(sorted([...confirmed().params, "$session_id"]));
    expect(purchaseConfirmedEvent(withSession()).properties.$session_id).toBe(SESSION_ID);
    for (const none of [null, undefined, ""]) {
      expect(Object.keys(purchaseConfirmedEvent({ ...order(), ph_session_id: none }).properties)).not.toContain("$session_id");
    }
  });

  it("inventory §7 says when it is sent, where it is read, and that a refund never carries it", () => {
    const text = plain(SESSION_ID_BULLET);
    expect(text).toContain("purchase_confirmed also carries $session_id");
    expect(text).toContain("$session_id: order.ph_session_id");
    expect(text).toContain("only when the order has one");
    expect(text).toContain("on the server");
    expect(text).toContain("migration 0005_ph_session_id.sql, applied by hand before the deploy");
    expect(text).toContain("purchase_refunded never carries it");
    expect(text).toContain("No new cookie, no client change, and nothing new to Meta, GA4 or OpenAI");
  });

  it("purchase_refunded does not carry it: not registered, not built, whatever the order stored", () => {
    expect(refunded().params).not.toContain("$session_id");
    expect((refunded().added ?? []).map((a) => a.name)).toEqual(["env"]);
    expect(Object.keys(purchaseRefundedEvent(withSession(), refundDetail).properties)).not.toContain("$session_id");
  });

  it("goes to PostHog server only, and is a random id, not a person: the other properties stay as registered", () => {
    expect(confirmed().destinations).toEqual(["posthog-server"]);
    expect(purchaseConfirmedEvent(withSession()).properties.$process_person_profile).toBe(false);
    expect(Object.keys(purchaseConfirmedEvent(withSession()).properties).filter((k) => /payment|email|phone|parent|child|address/i.test(k))).toEqual([]);
  });
});

/* ── 3g. Meta's answer on the sale (D116): an addition to purchase_confirmed, held to inventory §7 ─────────── */

const META_CAPI_BULLET = bullet(REFUND_SECTION, "Meta send outcome on the sale");
const META_CAPI_OUTCOMES = ["sent", "failed", "skipped"] as const;

describe("events.ts: meta_capi on purchase_confirmed, added by D116, equals inventory §7", () => {
  const confirmed = () => only(eventsTo("posthog-server"), "purchase_confirmed");
  const refunded = () => only(eventsTo("posthog-server"), "purchase_refunded");

  it("registers meta_capi as an addition to purchase_confirmed, with the decision on file", () => {
    expect(code(META_CAPI_BULLET)).toContain("meta_capi");
    expect(confirmed().status, "purchase_confirmed stays the tag's event: the outcome is an addition to it").toBe("existing");
    expect(confirmed().added?.find((a) => a.name === "meta_capi")).toMatchObject({ value: "reportPurchaseToMeta", status: "new" });
    expect(confirmed().params, "an addition is not a parameter of the tag's payload").not.toContain("meta_capi");
    expect(decisionFiles().some((f) => f.startsWith("D116-")), "D116 has a file in wiki/decisions").toBe(true);
  });

  it("the builder sends exactly that key beyond the registered parameters, and only when given an outcome", () => {
    const added = (confirmed().added ?? []).map((a) => a.name);
    const keys = (outcome?: (typeof META_CAPI_OUTCOMES)[number]) =>
      sorted(Object.keys(purchaseConfirmedEvent(order(), outcome).properties).filter((k) => !added.includes(k) || k === "meta_capi"));
    expect(keys()).toEqual(sorted(confirmed().params));
    for (const outcome of META_CAPI_OUTCOMES) {
      expect(keys(outcome)).toEqual(sorted([...confirmed().params, "meta_capi"]));
      expect(purchaseConfirmedEvent(order(), outcome).properties.meta_capi).toBe(outcome);
    }
  });

  it("inventory §7 names the three values, what failed means, and what is not sent", () => {
    const text = plain(META_CAPI_BULLET);
    expect(text).toContain("purchase_confirmed also carries meta_capi");
    for (const outcome of META_CAPI_OUTCOMES) expect(code(META_CAPI_BULLET)).toContain(outcome);
    expect(text).toContain("not confirmed");
    expect(text).toContain("after");
    expect(text).toContain("No status code, no response text from Meta and no personal data");
    expect(text).toContain("purchase_refunded never carries it");
  });

  it("purchase_refunded does not carry it, and it goes to PostHog server only", () => {
    expect(refunded().params).not.toContain("meta_capi");
    expect((refunded().added ?? []).map((a) => a.name)).toEqual(["env"]);
    expect(Object.keys(purchaseRefundedEvent(order(), refundDetail).properties)).not.toContain("meta_capi");
    expect(confirmed().destinations).toEqual(["posthog-server"]);
  });
});

/* ── 3f. The nightly backup's run event (D076, K-189): added after the tag, sent by the Supabase Edge Function db-backup, held to inventory §7 ─────────── */

const BACKUP_EVENT_BULLET = bullet(REFUND_SECTION, "Backup run event");
const BACKUP_PAYLOAD_BULLET = bullet(REFUND_SECTION, "Backup payload");
/** The backup bullet's property list: from "properties " to "plus " (the `env` addition is registered separately). */
const BACKUP_PROPERTIES = BACKUP_PAYLOAD_BULLET.split("properties ")[1]?.split("plus ")[0] ?? "";
const backupTables = BACKUP_TABLE_LIST.map((t) => t.name as string);
const okOutcome = { status: "ok" as const, dbRows: 3, sheetRows: 3, notInDbRows: 0, truncatedCells: 0, truncatedColumns: [] };
const failedOutcome = { status: "failed" as const, truncatedCells: 0, truncatedColumns: [], failedReason: "db_http_401" };
const backupInput = { durationMs: 1234, now: new Date("2026-11-25T20:30:00Z"), uuid: "00000000-0000-4000-8000-000000000000" };
const backupKeys = (tables: Record<string, typeof okOutcome | typeof failedOutcome>, extra: { runFailure?: string; env?: "beta"; result?: "ok" | "failed" } = {}) => {
  const body = backupEventBody({ ...backupInput, result: extra.result ?? "ok", runFailure: extra.runFailure, env: extra.env, tables: tables as never }) as {
    batch: { properties: Record<string, unknown> }[];
  };
  return body.batch[0].properties;
};
const allOk = () => Object.fromEntries(backupTables.map((t) => [t, okOutcome]));
const allFailed = () => Object.fromEntries(backupTables.map((t) => [t, failedOutcome]));

describe("events.ts: the nightly backup's run event, added by D076, equals inventory §7", () => {
  const backup = () => only(eventsTo("posthog-server"), "db_backup_completed");

  it("registers one added event beside purchase_confirmed and purchase_refunded, PostHog server only, with the decision on file", () => {
    expect(code(BACKUP_EVENT_BULLET)).toContain("db_backup_completed");
    expect(backup()).toMatchObject({ status: "added", decision: "D076", destinations: ["posthog-server"] });
    expect(decisionFiles().some((f) => f.startsWith("D076-")), "D076 has a file in wiki/decisions").toBe(true);
    expect(POSTHOG_EVENT).toBe("db_backup_completed");
  });

  it("parameters are exactly inventory §7's backup payload, in order (<table>_ names expanded for the three tables)", () => {
    const named = code(BACKUP_PROPERTIES).map((t) => param(t).name);
    const perTable = named.filter((n) => n.startsWith("<table>_"));
    const flat = named.filter((n) => !n.startsWith("<table>_"));
    expect(perTable.length, "inventory §7 names the per-table counts as <table>_...").toBeGreaterThan(0);
    expect(backup().params).toEqual([...flat, ...backupTables.flatMap((t) => perTable.map((n) => n.replace("<table>", t)))]);
  });

  it("fixed values equal the sender's and the inventory's", () => {
    const fixed = backup().fixed ?? {};
    expect(fixed).toEqual(literalsOf(code(BACKUP_PROPERTIES).map(param)));
    const properties = backupKeys(allOk());
    for (const [k, v] of Object.entries(fixed)) expect(properties[k], k).toEqual(v);
    expect(POSTHOG_LIB).toBe(fixed.$lib);
    expect(POSTHOG_DISTINCT_ID).toBe("kh-db-backup");
    expect(plain(BACKUP_PAYLOAD_BULLET)).toContain(`distinct_id is the fixed ${POSTHOG_DISTINCT_ID}`);
  });

  it("the sender sends exactly the registered parameters (env as the registered addition), nothing else, on a good run and a bad one", () => {
    const added = (backup().added ?? []).map((a) => a.name);
    const good = Object.keys(backupKeys(allOk())).filter((k) => !added.includes(k));
    const bad = Object.keys(backupKeys(allFailed(), { result: "failed", runFailure: "google_token_http_400" })).filter((k) => !added.includes(k));
    expect(sorted([...new Set([...good, ...bad])])).toEqual(sorted(backup().params));
    for (const key of [...good, ...bad]) expect(backup().params, key).toContain(key);
    // A good run leaves the failure codes out; a bad one leaves the counts out.
    expect(good.filter((k) => k.endsWith("failed_reason"))).toEqual([]);
    expect(bad.filter((k) => /_(db_rows|sheet_rows|not_in_db_rows)$/.test(k))).toEqual([]);
  });

  it("env beta is the one registered addition: sent only for the test store's project, as inventory §7 says", () => {
    expect(backup().added?.map((a) => [a.name, a.value, a.status])).toEqual([["env", "beta", "new"]]);
    expect("env" in backupKeys(allOk())).toBe(false);
    expect(backupKeys(allOk(), { env: "beta" }).env).toBe("beta");
    expect(plain(BACKUP_PAYLOAD_BULLET)).toContain(`env: "beta" only when the function runs on the test store's Supabase project, never on production`);
  });

  it("goes to PostHog server only, anonymous, and carries counts and codes, never anything a parent typed", () => {
    expect(plain(BACKUP_EVENT_BULLET)).toContain("never sent to GA4, Meta or OpenAI");
    expect(backup().destinations.filter((d) => d !== "posthog-server")).toEqual([]);
    expect(backupKeys(allOk()).$process_person_profile).toBe(false);
    for (const forbidden of ["email", "phone", "parent_name", "parentName", "child_age", "childAge", "address", "payment_id", "transaction_id", "order_ref"]) {
      expect(backup().params, `db_backup_completed must not carry ${forbidden}`).not.toContain(forbidden);
    }
    expect(Object.keys(backupKeys(allFailed(), { result: "failed" })).filter((k) => /payment|email|phone|parent|child|address|order_ref/i.test(k))).toEqual([]);
    expect(plain(BACKUP_PAYLOAD_BULLET)).toContain("no name, phone, email, address, child age, row value or free text can reach it");
  });

  it("architecture §8.2 lists it as an added PostHog server event and keeps destination 7's list", () => {
    const row = table(section(ARCHITECTURE, "### 8.2 "), ["Event", "Destinations", "Parameters (unchanged)", "Fired by", "Status"]).find(([event]) => code(event)[0] === "db_backup_completed");
    expect(row, "architecture §8.2 has a db_backup_completed row").toBeDefined();
    expect(plain(row![4])).toContain("Added (D076)");
    expect(plain(row![1])).toBe("PostHog server");
    const destination7 = ARCH_DESTINATIONS.find(([n]) => n === "7");
    expect(code(destination7![5])).toEqual(["purchase_confirmed", "purchase_refunded", "db_backup_completed"]);
  });
});

/* ── 3h. Meta's AddToCart (D118): added after the tag, held to its row of inventory §4 ─────────── */

const ADD_TO_CART_ROW = META_TABLE.find(([event]) => code(event)[0] === "AddToCart");
const ADD_TO_CART_NOTE = bullet(section(INVENTORY, "## 4. "), "AddToCart");
const ARCH_EVENT_ROWS = table(section(ARCHITECTURE, "### 8.2 "), ["Event", "Destinations", "Parameters (unchanged)", "Fired by", "Status"]);

describe("events.ts: Meta's AddToCart, added by D118, equals inventory §4", () => {
  const addToCart = () => only(eventsTo("meta-pixel"), "AddToCart");

  it("registers one added event, Meta's browser Pixel only, with the decision on file, and no dedup key", () => {
    expect(META_ADDED_AFTER_TAG, "the one row of §4 the guard treats as added").toEqual(["AddToCart"]);
    expect(META_TABLE.filter(([event]) => code(event)[0] === "AddToCart"), "one AddToCart row in inventory §4").toHaveLength(1);
    expect(EVENTS.filter((e) => e.name === "AddToCart")).toHaveLength(1);
    expect(addToCart()).toMatchObject({ destinations: ["meta-pixel"], status: "added", decision: "D118" });
    expect(addToCart().eventId, "AddToCart carries no eventID, as ViewContent and InitiateCheckout do not").toBeUndefined();
    expect(plain(ADD_TO_CART_ROW![2])).toBe("none");
    expect(decisionFiles().some((f) => f.startsWith("D118-")), "D118 has a file in wiki/decisions").toBe(true);
  });

  it("its parameters are §4's row, in its order, ViewContent's keys, and its fixed values are the row's literals", () => {
    const named = paramsOf(ADD_TO_CART_ROW![1]);
    expect([...addToCart().params]).toEqual(named.map((p) => p.name));
    expect([...addToCart().params]).toEqual([...only(eventsTo("meta-pixel"), "ViewContent").params]);
    expect(addToCart().fixed ?? {}).toEqual(literalsOf(named));
    // value is the offer's headline in rupees, read from the page: §4 writes no literal for it, so it is never a fixed value.
    expect(literalsOf(named)).not.toHaveProperty("value");
    expect(addToCart().fixed ?? {}).not.toHaveProperty("value");
    expect(`AddToCart.value` in NOT_FIXED).toBe(false);
  });

  it("is sent by AddToCartTracker, once per tab visit, and §4 says it means a pre-order was started (D119)", () => {
    expect(addToCart().firedBy).toContain("AddToCartTracker");
    expect(addToCart().when).toContain("once per tab visit");
    expect(plain(ADD_TO_CART_ROW![3])).toContain("AddToCartTracker.tsx");
    const text = plain(ADD_TO_CART_NOTE);
    expect(text).toContain("a pre-order was started");
    expect(text).toContain("D119");
    expect(addToCart().when).toContain("a pre-order was started");
    expect(decisionFiles().some((f) => f.startsWith("D119-")), "D119 has a file in wiki/decisions").toBe(true);
    expect(text).toContain("not a cart and not a sale");
    expect(text).toContain("once per tab visit");
    expect(text).toContain("kh_meta_atc");
    expect(text).toContain("sessionStorage");
    expect(text).toContain("D118");
  });

  it("goes to Meta's browser Pixel only: never GA4, PostHog, OpenAI or the Conversions API", () => {
    expect(addToCart().destinations).toEqual(["meta-pixel"]);
    expect(eventsTo("meta-capi").map((e) => e.name)).toEqual(["Purchase"]);
  });

  it("architecture §8.2 lists it as Added (D118) for Meta and names it in destination 4's list", () => {
    const row = ARCH_EVENT_ROWS.find(([event]) => code(event)[0] === "AddToCart");
    expect(row, "architecture §8.2 has an AddToCart row").toBeDefined();
    expect(plain(row![1])).toBe("Meta");
    expect(plain(row![4])).toContain("Added (D118)");
    const destination4 = ARCH_DESTINATIONS.find(([n]) => n === "4");
    expect(code(destination4![5])).toEqual(["PageView", "ViewContent", "AddToCart", "InitiateCheckout", "Purchase"]);
  });

  it("the three Meta browser events that carry the product ID say so in §4, and so does CAPI's custom_data in §5", () => {
    for (const name of ["ViewContent", "AddToCart", "InitiateCheckout", "Purchase"]) {
      const [, ps] = META_TABLE.find(([event]) => code(event)[0] === name)!;
      expect(paramsOf(ps).map((p) => p.name), `${name} carries content_ids and content_type`).toEqual(expect.arrayContaining(["content_ids", "content_type"]));
    }
    expect(code(CAPI_EVENT)).toEqual(expect.arrayContaining(['content_ids: ["lumi"]', 'content_type: "product"']));
    // Appended after the existing keys: nothing the tag sent moved.
    for (const name of ["InitiateCheckout", "Purchase"]) {
      const names = paramsOf(META_TABLE.find(([event]) => code(event)[0] === name)![1]).map((p) => p.name);
      expect(names.slice(-2), `${name}: the two product keys come last`).toEqual(["content_ids", "content_type"]);
    }
    const capi = only(eventsTo("meta-capi"), "Purchase").params.filter((p) => p.startsWith("custom_data."));
    expect(capi).toEqual(["custom_data.currency", "custom_data.value", "custom_data.order_id", "custom_data.content_category", "custom_data.content_ids", "custom_data.content_type"]);
  });
});

/* ── 4. Events: the plan's rows, the new events and the stamps ───────────── */

const ARCH_EVENTS = table(section(ARCHITECTURE, "### 8.2 "), [
  "Event",
  "Destinations",
  "Parameters (unchanged)",
  "Fired by",
  "Status",
]);
const DESTINATION_LABELS: Record<string, DestinationKey> = {
  "Vercel WA": "vercel-web-analytics",
  Ahrefs: "ahrefs-web-analytics",
  GA4: "ga4",
  Meta: "meta-pixel",
  "Meta server": "meta-capi",
  PostHog: "posthog-browser",
  "PostHog server": "posthog-server",
  OpenAI: "openai-pixel",
  "OpenAI server": "openai-capi",
};

type Pair = {
  name: string;
  destination: DestinationKey;
  status: "existing" | "new" | "added";
  params: string[];
  /** The decision gating a new row ("New (B11), task 6.2, gated"). */
  gated?: string;
  /** Placements a decision added ("also `/` (B9, new placement, …)" in Fired by). */
  addedPlacements: { route: string; decision: string }[];
};

/** One name of the plan's event column: its code-font token, else a mapped plain name, else a failure. */
function archName(item: string): string {
  const token = code(item)[0];
  if (token) return token;
  const name = ARCH_PLAIN_NAMES[plain(item)];
  if (!name) throw new Error(`Architecture §8.2 names "${plain(item)}" outside code font, with no registry mapping`);
  return name;
}

/** One architecture row as (name, destination) pairs; "a / b" pairs names with destination groups. */
function archPairs([event, destinations, params, firedBy, status]: string[]): Pair[] {
  const names = withoutAsides(event)
    .split(" / ")
    .map((g) => g.split(",").map(archName));
  const groups = withoutAsides(destinations)
    .split(" / ")
    .map((g) => g.split(",").map((label) => plain(label)));
  if (names.length !== groups.length && groups.length !== 1) {
    throw new Error(`Cannot pair names and destinations in: ${event} | ${destinations}`);
  }
  const state = plain(status).startsWith("New") ? "new" : plain(status).startsWith("Added") ? "added" : "existing";
  const gated = /\bgated\b/.test(plain(status)) ? /\((B\d+)\)/.exec(plain(status))?.[1] : undefined;
  if (/\bgated\b/.test(plain(status)) && !gated) throw new Error(`No decision named in gated status: ${status}`);
  const addedPlacements = [...firedBy.replace(/\*\*/g, "").matchAll(/also `([^`]+)` \((B\d+), new placement/g)].map(
    (m) => ({ route: m[1], decision: m[2] }),
  );
  return names.flatMap((group, i) =>
    group.flatMap((name) =>
      (groups[groups.length === 1 ? 0 : i] ?? []).map((label) => {
        const destination = DESTINATION_LABELS[label];
        if (!destination) throw new Error(`Unknown destination label "${label}" in architecture §8.2`);
        const ps = paramsOf(params).map((p) => p.name);
        return { name, destination, status: state, params: ps, gated, addedPlacements } as Pair;
      }),
    ),
  );
}

describe("events.ts: architecture §8.2 and the new events", () => {
  const pairs = () => ARCH_EVENTS.flatMap(archPairs);
  const planFor = (e: TrackedEvent) =>
    pairs().filter((p) => p.name === e.name && e.destinations.includes(p.destination));

  it("reads every name of the plan's event column (a plain-text name must be mapped, never dropped)", () => {
    expect(() => archPairs(["`a`, b", "PostHog", "", "", "Existing"])).toThrow(/"b" outside code font/);
    expect(pairs().map((p) => `${p.destination}:${p.name}`)).toContain(`posthog-browser:${ARCH_PLAIN_NAMES.replay}`);
  });

  it("registers every (event, destination) pair of architecture §8.2 with its status", () => {
    expect(pairs().length).toBeGreaterThan(0);
    for (const p of pairs()) {
      const hit = EVENTS.find((e) => e.name === p.name && e.destinations.includes(p.destination));
      expect(hit, `${p.name} → ${p.destination} is not registered`).toBeDefined();
      expect(hit?.status, `${p.name} → ${p.destination} status`).toBe(p.status);
    }
  });

  it("marks gated exactly the events architecture's Status calls gated, with the decision (none since B11 was made final, D054)", () => {
    for (const e of EVENTS) {
      const decisions = [...new Set(planFor(e).map((p) => p.gated))];
      expect(decisions.length, `${e.name}: one gate per event`).toBeLessThanOrEqual(1);
      expect(e.gated, `${e.name} gated`).toBe(decisions[0]);
    }
  });

  it("records each placement a decision added as data, as architecture's Fired by states it (B9)", () => {
    /* None stands since D119 took ViewContent off Home (B9's placement), so the reader is proved on a planted row. */
    expect(archPairs(["`a`", "Meta", "", "`X` on `/p`; **also `/` (B9, new placement, same payload)**", "Existing"])[0].addedPlacements).toEqual([
      { route: "/", decision: "B9" },
    ]);
    expect(only(eventsTo("meta-pixel"), "ViewContent").addedPlacements, "ViewContent is the product page's alone (D119)").toBeUndefined();
    for (const e of EVENTS) {
      const planned = [...new Set(planFor(e).flatMap((p) => p.addedPlacements.map((a) => `${a.route} ${a.decision}`)))];
      const registered = (e.addedPlacements ?? []).map((a) => `${a.route} ${a.decision}`);
      expect(sorted(registered), `${e.name} added placements`).toEqual(sorted(planned));
      for (const a of e.addedPlacements ?? []) expect(a.status, `${e.name} ${a.route}`).toBe("new");
    }
  });

  it("the new events are exactly architecture's new rows, with their destinations and parameters", () => {
    const planned = pairs().filter((p) => p.status === "new");
    expect(planned.length).toBeGreaterThan(0);
    const registered = EVENTS.filter((e) => e.status === "new").flatMap((e) =>
      e.destinations.map((d) => `${d}:${e.name}`),
    );
    expect(sorted(registered)).toEqual(sorted(planned.map((p) => `${p.destination}:${p.name}`)));
    for (const p of planned) {
      expect(only(EVENTS, p.name).params, `${p.name} parameters`).toEqual(p.params);
    }
  });

  /* Task 6.3 (6.2 note 2): track.ts runs in the store's client chunks, so it reads a client-only map of the new events
     (src/lib/tracking/new-events.ts) instead of the whole registry. The map must stay the registry's new rows exactly. */
  it("the dispatcher's client map is EVENTS filtered to status new: same names, destinations and parameters", () => {
    const fromRegistry = Object.fromEntries(
      EVENTS.filter((e) => e.status === "new").map((e) => [e.name, { destinations: e.destinations, params: e.params }]),
    );
    expect(Object.keys(fromRegistry).length).toBeGreaterThan(0);
    expect(NEW_EVENTS).toEqual(fromRegistry);
  });

  it("Meta never receives a new event (architecture §8.2)", () => {
    expect(section(ARCHITECTURE, "### 8.2 ")).toContain("No event fires Meta for the three new names");
    for (const e of EVENTS.filter((x) => x.status === "new")) {
      expect(e.destinations.filter((d) => d.startsWith("meta")), e.name).toEqual([]);
    }
  });

  it("PostHog stamps: env beta through before_send, and the internal flag, both new (D048 N3, B46)", () => {
    const s8 = section(ARCHITECTURE, "## 8. ");
    expect(s8).toContain('stamping `env: "beta"`');
    expect(s8).toContain("`register({ internal: true })`");
    expect(STAMPED_PROPERTIES.map((p) => [p.destination, p.name, p.value, p.status])).toEqual([
      ["posthog-browser", "env", "beta", "new"],
      ["posthog-browser", "internal", true, "new"],
    ]);
  });
});

/* ── 5. CTA values ───────────────────────────────────────────────────────── */

const INVENTORY_CTAS = table(section(INVENTORY, "## 6. "), ["cta value", "Where", "File"]);
const ARCH_CTAS = table(section(ARCHITECTURE, "### 8.3 "), ["Value", "Status", "Element", "Pages"]);
/** Inventory §6's second table: the values a founder decision placed after Gate A, which no approved mockup carries
 *  (D050's bubble, D061's share link), each with its decision's id. */
const AFTER_GATE_A: ReadonlyMap<string, string> = new Map(
  table(section(INVENTORY, "## 6. "), ["New cta value", "Where", "Decision"]).map(([value, , decision]) => [
    code(value)[0],
    /\bD\d{3}\b/.exec(decision)?.[0] ?? "",
  ]),
);

/** The Pages cell of architecture §8.3 as registry placements. */
function placements(cell: string): string[] {
  const text = plain(withoutAsides(cell));
  const out = code(withoutAsides(cell)).filter((t) => t.startsWith("/"));
  if (text.includes("articles with a close")) out.push("articles-with-close");
  if (/\b404\b/.test(text)) out.push("not-found");
  if (text.includes("every marketing page")) out.push("every-marketing-page");
  else if (text.includes("every page")) out.push("every-page");
  return out;
}

describe("cta.ts: the cta values", () => {
  const spec = (v: string) => CTAS[v as CtaValue];

  it("keeps the eight existing values byte for byte (inventory §6)", () => {
    const existing = INVENTORY_CTAS.map(([value]) => code(value)[0]);
    expect(existing).toHaveLength(8);
    expect(sorted(CTA_VALUES.filter((v) => CTAS[v].status === "existing"))).toEqual(sorted(existing));
  });

  it("holds exactly the values of architecture §8.3, no more and no fewer", () => {
    const planned = ARCH_CTAS.flatMap(([values]) => code(values));
    expect(sorted(CTA_VALUES)).toEqual(sorted(planned));
  });

  it.each(ARCH_CTAS)("architecture §8.3 %s: status, reserved, role and pages", (values, status, element, pages) => {
    const state = plain(status);
    const where = placements(pages);
    const union = new Set<string>();
    for (const v of code(values)) {
      const s = spec(v);
      expect(s, `${v} is missing from cta.ts`).toBeDefined();
      expect(s.status, `${v} status`).toBe(state.startsWith("New") ? "new" : "existing");
      expect(s.reserved, `${v} reserved`).toBe(state.includes("reserved"));
      const role = /WhatsApp bubble/.test(element) ? "chat" : state.includes("secondary") ? "secondary" : "preorder";
      expect(s.role, `${v} role`).toBe(role);
      for (const p of s.pages) {
        expect(where, `${v} is placed on ${p}, which architecture §8.3 does not list`).toContain(p);
        union.add(p);
      }
    }
    expect(sorted([...union]), `pages of ${plain(values)}`).toEqual(sorted(where));
  });

  it("reserves home-arc and compare, and never offers them as a CtaId", () => {
    expect(sorted(RESERVED_CTA_VALUES)).toEqual(["compare", "home-arc"]);
    const reserved = new Set<string>(RESERVED_CTA_VALUES);
    expect(sorted(CTA_IDS)).toEqual(sorted(CTA_VALUES.filter((v) => !reserved.has(v))));
    for (const v of RESERVED_CTA_VALUES) expect(CTAS[v].pages).toEqual([]);
  });

  it("whatsapp-float is the D050 bubble: new, every page", () => {
    expect(read("wiki/decisions/D050-whatsapp-chat-button.md")).toContain(
      'data-ph-capture-attribute-cta="whatsapp-float"',
    );
    expect(spec("whatsapp-float")).toMatchObject({ status: "new", reserved: false, role: "chat", pages: ["every-page"] });
  });

  /* Task 8c.2: the share link under the offer cards (D061; the main session's ruling, CMO review AP-28). */
  it("share-whatsapp is D061's share link: new, secondary, on Home and the product page", () => {
    expect(read("wiki/decisions/D061-advisor-proposal-what-we-take-2026-10-15.md")).toContain("Share Kheelu on WhatsApp");
    expect(spec("share-whatsapp")).toMatchObject({
      status: "new",
      reserved: false,
      role: "secondary",
      pages: ["/", "/products/khelu"],
    });
    expect(AFTER_GATE_A.get("share-whatsapp")).toBe("D061");
  });

  it("lists in inventory §6 every value a founder decision placed after Gate A: each new, never reserved, its decision on file", () => {
    expect([...AFTER_GATE_A.keys()].sort()).toEqual(
      [
        "share-whatsapp",
        "whatsapp-float",
        /* D065, the selling update (plan §11). */
        "guide-answers",
        "hero-film",
        "home-asks",
        "home-asks-learn",
        "home-offer",
        "home-why",
        "product-ask",
        "safety-facts",
        /* D066 item 3 (task Q2.17): the product page's button after the comparison. */
        "product-compare",
        /* D070 (K-180 / C5): the films viewer's button, copied from the bar by redesign/assets/js/main.js. */
        "film-viewer",
      ].sort(),
    );
    for (const [value, decision] of AFTER_GATE_A) {
      expect(CTA_VALUES, `${value} is not in cta.ts`).toContain(value);
      expect(spec(value)).toMatchObject({ status: "new", reserved: false });
      expect(decisionFiles().some((f) => f.startsWith(`${decision}-`)), `${decision} has no file in wiki/decisions`).toBe(true);
    }
  });

  /* The selling update (D065): an existing value placed on a page after Gate A keeps its mockup placements in `pages`
     and holds the new one under `added`, so the mockup comparison below stays exact. */
  it("finale's /setup close was added after Gate A (D065): under added, not pages; inventory §6 names it", () => {
    expect(spec("finale").added).toEqual({ pages: ["/setup"], decision: "D065" });
    expect(spec("finale").pages).not.toContain("/setup");
    expect(section(INVENTORY, "## 6. ")).toContain("`finale` on `/setup`");
    expect(decisionFiles().some((f) => f.startsWith("D065-"))).toBe(true);
    const withAdded = CTA_VALUES.filter((v) => CTAS[v].added);
    expect(withAdded).toEqual(["finale"]);
  });

  it("spells every value in kebab-case (structure §2)", () => {
    for (const v of CTA_VALUES) expect(v).toMatch(/^[a-z]+(-[a-z]+)*$/);
  });
});

/* ── 6. CTA placements against the approved mockups ──────────────────────── */

/** The built mockup pages (partials inlined), by route (structure §5). */
const MOCKUP_PAGES: { route: string; file: string; marketing: boolean }[] = [
  { route: "/", file: "home", marketing: true },
  { route: "/products/khelu", file: "meet-kheelu", marketing: true },
  { route: "/safety", file: "safety", marketing: true },
  { route: "/ai-toys-for-kids-in-india", file: "ai-toys-for-kids-in-india", marketing: true },
  { route: "/stories", file: "stories", marketing: true },
  {
    route: "/stories/learning-toys-for-a-three-year-old",
    file: "story-learning-toys-for-a-three-year-old",
    marketing: true,
  },
  {
    route: "/stories/what-to-look-for-in-a-safe-ai-toy",
    file: "story-what-to-look-for-in-a-safe-ai-toy",
    marketing: true,
  },
  { route: "/stories/talking-toys-and-late-talkers", file: "story-talking-toys-and-late-talkers", marketing: true },
  { route: "/team", file: "team", marketing: true },
  { route: "/setup", file: "setup", marketing: true },
  { route: "/contact", file: "contact", marketing: true },
  { route: "/privacy", file: "privacy", marketing: true },
  { route: "/terms", file: "terms", marketing: true },
  { route: "/refund", file: "refund", marketing: true },
  { route: "/shipping", file: "shipping", marketing: true },
  { route: "not-found", file: "404", marketing: true },
  { route: "store.kheelona.com/", file: "store", marketing: false },
  { route: "store.kheelona.com/thanks", file: "store-confirmation", marketing: false },
];

/** Articles whose close carries the CTA; the late-talkers article closes with no CTA (B5, structure §5). */
const ARTICLES_WITH_CLOSE = [
  "/stories/learning-toys-for-a-three-year-old",
  "/stories/what-to-look-for-in-a-safe-ai-toy",
];

describe("cta.ts: placements match the approved mockups", () => {
  it("places values only on routes that have an approved mockup", () => {
    const routes = new Set(MOCKUP_PAGES.map((p) => p.route));
    for (const v of CTA_VALUES) {
      for (const p of CTAS[v].pages.filter((x) => x.startsWith("/"))) {
        expect(routes.has(p), `${v} is placed on ${p}, which has no mockup page`).toBe(true);
      }
    }
  });

  it.each(MOCKUP_PAGES)("mockup $file carries exactly the values the registry places on $route", (page) => {
    const html = read(`mockup/${page.file}.html`);
    const found = [...new Set([...html.matchAll(/data-ph-capture-attribute-cta="([^"]+)"/g)].map((m) => m[1]))];
    const expected = CTA_VALUES.filter((v) => {
      /* A value a founder decision placed after Gate A is in no mockup (inventory §6, the second table; the next test). */
      if (AFTER_GATE_A.has(v)) return false;
      const where: readonly string[] = CTAS[v].pages;
      return (
        where.includes(page.route) ||
        (page.marketing && where.includes("every-marketing-page")) ||
        (ARTICLES_WITH_CLOSE.includes(page.route) && where.includes("articles-with-close"))
      );
      /* "every-page" (the D050 bubble) is not in the mockups: D050 came after Gate A. */
    });
    expect(sorted(found)).toEqual(sorted(expected));
  });

  it("finds no value placed after Gate A in any approved mockup (D050, D061 came after it)", () => {
    for (const page of MOCKUP_PAGES) {
      const html = read(`mockup/${page.file}.html`);
      for (const value of AFTER_GATE_A.keys()) expect(html, `${page.file} carries ${value}`).not.toContain(`data-ph-capture-attribute-cta="${value}"`);
    }
  });
});
