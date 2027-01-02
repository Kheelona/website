import { readFileSync } from "node:fs";
import { join } from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import { purchasePayload } from "@/lib/store/meta-capi";
import { openAiCapiPayload } from "@/lib/ads/openai-capi";
import { replayAllowedOnPath } from "@/config/site";
import type { PreorderRow } from "@/lib/store/db";
import { words } from "./support/mockup-compare";

/**
 * Every measurement tool on this site carries a promise on /privacy about
 * whether it sets cookies (never a count of them: see below). The standing rule from
 * website-steps §8.21-c is that a tool and the sentence describing it ship
 * together, so this guards the pairing: if someone adds or removes a tag
 * without touching the privacy page, this fails.
 *
 * Cookie behaviour below was OBSERVED in a browser on a clean load, not copied
 * from a vendor's marketing page: Vercel and Ahrefs set nothing, GA4 sets _ga.
 * The Meta Pixel (2026-09-01) sets _fbp, and is the first tool here that
 * follows a visitor to other sites, which is why the tests below check that
 * /privacy says so in those words rather than merely naming it.
 *
 * PostHog (2026-09-19) sets a FIRST-PARTY cookie on our own domain and does not
 * follow anyone between sites, so on that axis it is milder than the pixel. It
 * is the widest tool here on a different axis: autocapture records every tap,
 * session replay records the screen, and error tracking reports exceptions. The
 * assertions below therefore pin what it does on THIS site, and in particular
 * the three promises a parent could actually act on — typed values masked, the
 * confirmation page never recorded, data held in the United States.
 *
 * RE-PINNED 2026-10-12 TO THE APPROVED PAGE (task 5.11, B2c). The words moved out
 * of the route file into src/content/en-IN/legal/privacy.ts, rendered by
 * LegalTemplate, so PRIVACY is now what a parent reads: the route's rendered
 * <main>, as visible text, typographic apostrophes and quotes normalised to plain
 * ones before matching. Each measuring tool has a block of its own on the page,
 * so a tool's promise is checked inside its own block (`tool(name)`), not merely
 * somewhere on the page. Every disclosure below survived the Gate A rewrite in
 * new words (privacy.md section 5, approved D046); each wording assertion now
 * pins the approved sentence. The processor names, the payload key allow-list
 * and every `not.toContain` are unchanged. The one positive assertion not
 * re-pinned is "most detailed of the five": the approved copy does not carry it,
 * and it is a count, which this file bans (it is banned below instead).
 */

const ROOT = process.cwd();
const LAYOUT = readFileSync(join(ROOT, "src/app/layout.tsx"), "utf8");

/** Typographic apostrophes and quotes as plain ones, so a pattern reads as typed. */
const plain = (text: string) => text.replace(/[’‘]/g, "'").replace(/[“”]/g, '"');

/** The privacy page as a parent reads it: the served page's <main>, as text. */
let PRIVACY = "";
/** Each measuring tool's block, by the name it is headed with. */
const TOOLS = new Map<string, string>();

/* RE-PINNED 2026-10-22 TO THE REDESIGN: /privacy is the redesign's page (redesign/privacy/index.html, served by
   src/app/(site)/[[...path]]), so PRIVACY is its <main> and each tool's block is its `.tool`. The tags themselves load
   from the redesign's tracking shell (src/lib/site-pages/tracking-shell.ts) on marketing pages and from the root
   layout on the store; both are checked below. */
beforeAll(() => {
  const html = readFileSync(join(ROOT, "redesign/privacy/index.html"), "utf8");
  const main = new DOMParser().parseFromString(html, "text/html").querySelector("main")!;
  PRIVACY = plain(words(main));
  for (const block of main.querySelectorAll(".tool")) {
    TOOLS.set(plain(words(block.querySelector("h3")!)), plain(words(block)));
  }
});

/** One measuring tool's block on /privacy; fails if the tool has none of its own. */
function tool(name: string): string {
  const text = TOOLS.get(name);
  expect(text, `${name} has no block of its own on /privacy`).toBeDefined();
  return text!;
}

/** A fully populated order, so the key allow-list sees every field the payload
 *  can carry. A sparser fixture would let a new key hide behind an absent
 *  value. */
const SAMPLE_ORDER = {
  id: 1,
  order_ref: "KH-A2B3-C4D5",
  tier: "launch",
  amount_paise: 49_900,
  status: "paid",
  parent_name: "Test Parent",
  phone: "+919187546483",
  email: "parent@example.com",
  child_age: "4",
  wa_consent: true,
  terms_accepted_at: null,
  address: { line1: "1 Road", line2: "", city: "Bengaluru", state: "KA", pincode: "560041" },
  rzp_order_id: "order_x",
  rzp_payment_id: "pay_x",
  balance_status: "due",
  utm: null,
  fb_attrib: { fbp: "fb.1.1.1", fbc: "fb.1.1.CLICK", ip: "203.0.113.9", ua: "UA/1" },
  created_at: "2026-09-02T00:00:00.000Z",
  paid_at: "2026-09-02T10:00:00.000Z",
} as PreorderRow;

describe("analytics tags and their privacy disclosure stay in step", () => {
  it("mounts each browser tool in the root layout", () => {
    expect(LAYOUT).toContain("analytics.ahrefs.com/analytics.js");
    expect(LAYOUT).toContain("<Analytics />"); // Vercel
    expect(LAYOUT).toContain("<GoogleAnalyticsGate />");
    expect(LAYOUT).toContain("<MetaPixel />");
    expect(LAYOUT).toContain("<PostHogGate />");
  });

  it("keeps the Ahrefs tag in <head> and async, which is what its verifier needs", () => {
    const head = LAYOUT.slice(LAYOUT.indexOf("<head>"), LAYOUT.indexOf("</head>"));
    expect(head).toContain("analytics.ahrefs.com/analytics.js");
    expect(head).toContain("async");
  });

  it("names every tool on the privacy page", () => {
    for (const name of [
      "Vercel Web Analytics",
      "Ahrefs Web Analytics",
      "Google Analytics",
      "Meta Pixel",
      "OpenAI Ads Measurement Pixel",
      "PostHog",
    ]) {
      expect(PRIVACY, `${name} is not disclosed on /privacy`).toContain(name);
      /* Since 2026-10-12 (5.11): one block per tool, headed with its name, so
         no tool's sentence can be folded into a list or a count again. */
      tool(name);
    }
    tool("Meta Conversions API");
    tool("OpenAI Conversions API");
  });

  it("still tells the reader which tools set cookies and how to refuse them", () => {
    /* Re-pinned 2026-10-12 (5.11) from the page-wide `/set no cookies/`: each
       tool now carries its own cookie sentence, so each is checked in its own
       block. */
    expect(tool("Vercel Web Analytics")).toMatch(/It sets no cookies and does not follow you to other sites\./);
    expect(tool("Ahrefs Web Analytics")).toMatch(/It sets no cookies and does not follow you to other sites\./);
    /* Conjugation-tolerant since 2026-09-19. This pinned the literal "does set
       cookies", which broke the moment PostHog joined GA4 and the sentence
       became "Google Analytics and PostHog DO set cookies" — a test failing on
       a verb agreement while the disclosure it guards got strictly better. What
       matters is that the page still separates the tools that set cookies from
       the ones that do not, so that is what is asserted. */
    /* Re-pinned 2026-10-12 (5.11) from `/\bdo(es)? set cookies\b/`: the
       separation is now made tool by tool, in each tool's own block. */
    expect(tool("Google Analytics")).toMatch(/It sets cookies in your browser/);
    expect(tool("Meta Pixel")).toMatch(/It sets a cookie and does follow you to other sites\./);
    /* Was `block all four` until 2026-09-02. That sentence became false the day
       the Conversions API shipped, because the server half is sent by us and no
       ad blocker can reach it. The refusal advice must still be here, but it may
       not overstate what refusing achieves. */
    /* DE-COUNTED 2026-09-19 with PostHog. This pinned "the three that only run
       in your browser", which stopped being true the moment a fourth
       browser-only tool shipped — so the suite would have enforced a false
       sentence, exactly the failure the 2026-09-02 correction was about. Both
       retired counts are banned below. */
    /* 🔴 RETIRED 2026-09-20 BY THE REVERSE PROXY (§8.39), and this is the third
       time this one sentence has been falsified by our own deploy. "The tools
       that only run in your browser" included PostHog, and PostHog now reports
       through kheelona.com/ingest — first-party requests an ad blocker cannot
       tell apart from the site itself. Defeating the blocker is the POINT of a
       reverse proxy, so the sentence had to move rather than be softened. */
    /* Re-pinned 2026-10-12 (5.11): the approved list item opens with the
       capitalised lead "Your browser can block" and names the address. */
    expect(PRIVACY).toMatch(/Your browser can block the tools that load from another company's address/);
  });

  /* THE OPT-OUT MUST NOT OVERSTATE ITSELF (§8.30-r). Telling a parent to install
     an ad blocker and letting them believe nothing reached Meta is the single
     worst thing this page could do, because they would act on it and be wrong.
     The page has to name the gap. */
  it("admits that blocking cannot stop the server-side report", () => {
    /* Re-pinned 2026-10-12 (5.11) from "sent by us, not by your browser, so
       blocking cannot prevent it": the approved item sits under the lead
       naming what blocking can't stop (pinned below). */
    /* Re-pinned 2026-11-13 (D069) to the founder's approved sentence, which names both server reports. */
    expect(PRIVACY).toMatch(/the reports our server sends to Meta and OpenAI when a pre-order is paid come from us, not from your browser/);
    expect(PRIVACY).not.toMatch(/the report our server sends to Meta when a pre-order is paid comes from us/);
    expect(PRIVACY).not.toContain("your browser can block all four");
    expect(PRIVACY).not.toContain("block the three that only run in your browser");
    /* Nor may the fix be to bump the number: the next tool would falsify it
       again, silently, with a test holding it in place. */
    expect(PRIVACY).not.toMatch(/block the (one|two|three|four|five|six) that only run/);
    /* Retired 2026-09-20: true until PostHog started reporting first-party. */
    expect(PRIVACY).not.toContain("the tools that only run in your browser");
  });

  /* 🔴 THE PROXY IS A PRIVACY FACT, NOT A PLUMBING DETAIL (§8.39, §8.21-c).
     Routing PostHog through our own domain exists to stop an ad blocker
     dropping its requests, and PostHog is the tool that FILMS A PARENT'S
     SCREEN. A page that offered blocking as the remedy has to say that the
     remedy no longer reaches this one. The founder chose to state it plainly
     rather than leave it implied (2026-09-20). */
  it("admits that an ad blocker no longer reaches PostHog", () => {
    /* Re-pinned 2026-10-12 (5.11) from "PostHog now reports through our own
       address" and "an ad blocker usually cannot tell its requests apart". */
    expect(PRIVACY).toMatch(/PostHog reports through our own address/);
    expect(PRIVACY).toMatch(/so an ad blocker usually can't tell it apart from the site itself/);
  });

  /* THE GAPS ARE NO LONGER COUNTED (§8.38-g, third occurrence). The page said
     "the one gap" while the server-side Meta report was the only one. The proxy
     made that a second gap, so a test pinning the word "one" would have gone on
     enforcing a false sentence — the exact failure of 2026-09-02 and 2026-09-19.
     A category is honest at any number; a count expires on the next change. */
  it("names the gaps without counting them", () => {
    /* Re-pinned 2026-10-12 (5.11) from "Be aware of the gaps". The approved
       lead reads "Two things blocking can't stop."; only its category is pinned,
       never the number, for the reason above (a count expires on the next
       change; reported to the main session as a copy note). */
    expect(PRIVACY).toMatch(/blocking can't stop/);
    expect(PRIVACY).not.toContain("Be aware of the one gap");
    expect(PRIVACY).not.toMatch(/the (one|two|three|four) gaps?,/);
  });

  /* The Meta Pixel is the first tool here that exists to advertise to the
     visitor afterwards, so naming it is not enough. These three sentences are
     the disclosure, and losing any of them while keeping the tag would leave
     the page claiming something milder than what runs. */
  it("says plainly that the pixel follows you and is used to advertise", () => {
    expect(PRIVACY).toMatch(/follow you to other sites/);
    expect(PRIVACY).toMatch(/Facebook or Instagram/);
    /* Since 2026-10-12 (5.11) also inside the pixel's own block: the page
       says "does not follow you" of other tools, so the page-wide match alone
       would pass on theirs. */
    expect(tool("Meta Pixel")).toMatch(/does follow you to other sites/);
    expect(tool("Meta Pixel")).toMatch(/how you may later see a Kheelona advertisement on Facebook or Instagram/);
    /* D118 (the founder, 2026-12-29): the Pixel's InitiateCheckout is named too, not only page views and the purchase. D119
       (the founder, 2027-01-02): and its AddToCart, which now means a pre-order was started. */
    expect(tool("Meta Pixel")).toContain(
      "It tells Meta which pages you looked at, when you start a pre-order, when you start paying, and whether you pre-ordered and for how much.",
    );
    /* Re-pinned 2026-10-12 (5.11) from "advertise on Facebook and Instagram". */
    /* The toy's visible name is Khelu on the redesign (redesign/pages/README.md); either spelling keeps the promise. */
    expect(PRIVACY).toMatch(/We do advertise Khee?lu to parents on Facebook and Instagram, and the Meta tools above are how we measure that/);
  });

  /* The old page promised the opposite of all this in two other sections. If
     either sentence is ever restored while the pixel is mounted, the page is
     lying again, so both are pinned as banned. */
  it("no longer carries the blanket promises the pixel made untrue", () => {
    expect(PRIVACY).not.toContain("none of it is used to advertise to you");
    expect(PRIVACY).not.toContain("We do not run ads with it");
    expect(PRIVACY).not.toContain("Three tools do it");
  });

  /* THE CONVERSIONS API SENDS HASHED CONTACT DETAILS (§8.30-l), and that broke
     the page a second time on 2026-09-02: it had promised that no tool is ever
     sent a name, phone number or email, which stopped being true the day the
     server-side Purchase shipped. The founder chose to keep the matching and
     disclose it (option B).

     So this is the pairing rule applied to a payload rather than to a tag: if
     meta-capi.ts sends em, ph or fn, /privacy has to say so. Losing the
     disclosure while keeping the code is the failure mode, and it is silent. */
  it("discloses the hashed contact details the Conversions API sends", () => {
    /* UNCONDITIONAL SINCE 2026-09-02. This assertion used to sit behind
       `if (sendsIdentifiers)`, where that flag was a GREP OF THE SOURCE IT
       GUARDS for the literals `user_data.em` / `.ph` / `.fn`. Rewriting
       meta-capi.ts to `Object.assign(user_data, { em, ph, fn })` would have
       disabled the guard silently: zero assertions, green test, disclosure
       requirement gone. A guard whose trigger is a string match on the code it
       guards fails OPEN, which is the worst way for a guard to fail. The
       payload check below now establishes that identifiers are sent, and the
       disclosure is required no matter how the code is spelled. */
    expect(PRIVACY, "CAPI sends hashed contact details but /privacy does not disclose it")
      .toMatch(/one-way code/);
    expect(PRIVACY).toMatch(/never in readable form/);
  });

  /* BEHAVIOUR, NOT SPELLING. Asserted against the payload the code actually
     builds, as a KEY ALLOW-LIST rather than a search for values.
     Why a key list and not a value search: every identifier is hashed on the
     way in, so a future mistake would look exactly like the correct code
     (`user_data.db = hashed(order.child_age)`), and a check for the raw age or
     a raw address would sail straight past a SHA-256. A key list catches a
     hashed addition, a plaintext addition, and a widening of custom_data. */
  it("sends Meta these fields and no others", () => {
    const payload = purchasePayload(SAMPLE_ORDER, "TOKEN");
    const event = payload.data[0] as Record<string, unknown>;

    expect(Object.keys(event.user_data as object).sort()).toEqual([
      "client_ip_address",
      "client_user_agent",
      "em",
      "fbc",
      "fbp",
      "fn",
      "ph",
    ]);
    expect(Object.keys(event.custom_data as object).sort()).toEqual([
      "content_category",
      "content_ids",
      "content_type",
      "currency",
      "order_id",
      "value",
    ]);
  });

  it("no longer claims nothing is ever sent, which the Conversions API made untrue", () => {
    expect(PRIVACY).not.toContain("None of them is ever sent your name");
    expect(PRIVACY).not.toContain("It works from your visit to this website, not from your order details");
    expect(PRIVACY).not.toContain("None of these fields is ever sent to an advertiser");
  });

  /* OUR SERVER STAYS NARROW EVEN THOUGH META'S SCRIPT DOES NOT (founder decision
     2026-09-02, §8.30-o). Automatic Advanced Matching is deliberately left ON,
     and it scrapes whatever form fields Meta's own script recognises, which on
     /thanks includes the city, state and pincode of a delivery address. That is
     why /privacy no longer promises the address is never sent: it could not
     honestly.

     What we still control absolutely is our OWN Conversions API payload, and it
     sends email, phone and first name and nothing else. These two assertions
     keep it that way. They are not about the wording any more, they are about
     never widening the one half of this we decide. */
  it("keeps our own server payload narrow: no address, no child's age", () => {
    /* Kept as a SOURCE grep deliberately, alongside the key allow-list above.
       The two catch different mistakes: the allow-list catches a new key, and
       this catches somebody reading `order.child_age` or `order.address` at all
       inside the Meta module, which is the step before it becomes a key. */
    const capi = readFileSync(join(ROOT, "src/lib/store/meta-capi.ts"), "utf8");
    expect(capi, "the child's age must never be put in OUR payload").not.toMatch(/child_age/);
    expect(capi, "the delivery address must never be put in OUR payload").not.toMatch(/order\.address/);
  });

  /* The page must not claim something Automatic Advanced Matching can falsify.
     These two sentences were true until AAM was left on, and restoring either
     would put a false promise back on a page a parent reads before paying. */
  it("no longer promises what AAM can contradict", () => {
    expect(PRIVACY).not.toContain("delivery address is never sent");
    expect(PRIVACY).not.toContain("Nothing about your child is ever sent");
  });

  /* Category-level wording is a legitimate drafting choice; silence is not.
     Whatever the fields, the page has to say that form details can reach Meta
     and that Meta's script decides which. */
  it("still discloses that form details can reach Meta, and who decides which", () => {
    /* Re-pinned 2026-10-12 (5.11) from "details you enter can be included": the
       approved pixel block says the script reads what it recognises on our
       forms and sends it on. */
    expect(tool("Meta Pixel")).toMatch(/what it recognises on our forms and sends it as one-way codes/);
    /* The old assertion pinned "determined by Meta's own measurement script
       rather than chosen by us field by field", which is true of the browser
       script and FALSE of our server, which picks seven fields by name. The
       suite was enforcing a false claim about our own code. The page now states
       the two halves separately, and this pins both. */
    /* Re-pinned 2026-10-12 (5.11): the two halves are now two tool blocks, the
       pixel ("Meta's script also reads what it recognises", from "Meta's script
       in your browser reads what it recognises") and the Conversions API (our
       server's fixed set named field by field, from "Our own server separately
       sends a small, fixed set"). */
    expect(tool("Meta Pixel")).toMatch(/Meta's script also reads what it recognises/);
    expect(tool("Meta Conversions API")).toMatch(/our own server reports it to Meta: one-way codes of your phone number, and of your email and first name if you have given them by then/);
  });

  /* The IP and the user agent are the only things that leave in READABLE form,
     and they are personal data under DPDP. The page must say so, not merely
     avoid denying it. */
  /* WITHOUT COUNTING THEM. The first version of this asserted the page called
     the network address and the browser "the two" readable fields, which was
     wrong — `fbp` and `fbc` go verbatim as well — and pinning a count meant the
     suite enforced the error, which is the exact failure this file exists to
     prevent. The page names the categories; the key allow-list above is what
     pins the payload. A number in the copy is a review flag. */
  it("discloses the fields that are NOT hashed, without stating a count", () => {
    expect(PRIVACY).toMatch(/your network address/);
    /* Re-pinned 2026-10-12 (5.11) from "identifiers already stored in Meta's
       own cookie" and "Those last ones are not coded": the approved block names
       the coded fields ("one-way codes of your phone number, and of your email and first
       name if you have given them by then"; K-272, D081) and then the ones sent "together with" them, by category. */
    expect(tool("Meta Conversions API")).toMatch(/the identifiers in Meta's cookie on your device/);
    expect(tool("Meta Conversions API")).toMatch(
      /one-way codes of your phone number, and of your email and first name if you have given them by then, together with your network address, your browser, the identifiers in Meta's cookie on your device/,
    );
    expect(PRIVACY).not.toContain("which are the two it needs in readable form");
  });

  /* D118 (the founder, 2026-12-29): the server's Purchase carries the product (`content_ids`), so the list names it. */
  it("names the product in the list of what our server sends Meta, because the payload carries it", () => {
    const custom = (purchasePayload(SAMPLE_ORDER, "TOKEN").data[0] as Record<string, unknown>).custom_data as object;
    expect(Object.keys(custom)).toContain("content_ids");
    expect(tool("Meta Conversions API")).toContain(
      "the identifiers in Meta's cookie on your device, the product, the amount and the order number.",
    );
  });

  /* Every unhashed key in the payload must be describable from the page. If a
     new raw field is added, this fails and points at the sentence to update. */
  it("the page accounts for every field the payload sends unhashed", () => {
    const ud = (purchasePayload(SAMPLE_ORDER, "TOKEN").data[0] as Record<string, unknown>)
      .user_data as Record<string, string>;
    const unhashed = Object.keys(ud).filter((k) => !["em", "ph", "fn"].includes(k));
    expect(unhashed.sort()).toEqual(["client_ip_address", "client_user_agent", "fbc", "fbp"]);
  });

  /* Extended 2026-08-22 (§8.25-e). The standing rule was written for
     measurement tags, but its reason is broader: a third party that touches a
     visitor and a sentence naming it ship together. Taking payments added three
     such parties at once, and they touch far more than a page view — a name, an
     email, a delivery address, a payment. If any of them is swapped out, this
     fails until /privacy is edited too. */
  it("names every processor that touches a parent's details", () => {
    for (const name of ["Razorpay", "Supabase", "Resend", "Vercel", "OpenAI"]) {
      expect(PRIVACY, `${name} is not disclosed on /privacy`).toContain(name);
    }
  });

  /* POSTHOG'S THREE ACTIONABLE PROMISES (§8.38). A parent reading this page can
     do nothing about most of what it describes, but these three are concrete
     claims about our own configuration, and each one is a thing we could break
     in a single line without noticing. They are pinned here for the same reason
     the Meta disclosures above are: the tag and the sentence ship together, and
     the silent failure is keeping the tag while losing the sentence. */
  it("states what PostHog records on this site, in the specific", () => {
    expect(PRIVACY).toMatch(/which buttons and links you tap/);
    expect(PRIVACY).toMatch(/replay of your screen/);
    /* Since 2026-10-12 (5.11) also inside PostHog's own block. */
    expect(tool("PostHog")).toMatch(/Records which buttons and links you tap, and a replay of your screen/);
  });

  it("promises typed values are masked before the recording leaves the browser", () => {
    expect(PRIVACY).toMatch(/hidden before the recording leaves your browser/);
    /* Re-pinned 2026-10-12 (5.11) from "never what you put in it". */
    expect(tool("PostHog")).toMatch(/Anything you type is hidden before the recording leaves your browser/);
  });

  /* THE STRONGEST PROMISE ON THE PAGE, because it is the one enforced by data
     rather than by care: POSTHOG_REPLAY_DENY_PATHS, checked by a pure predicate
     that PostHogGate.test.tsx exercises directly. If the deny list is ever
     emptied, that test fails too — but this one fails first and points at the
     sentence that would have become a lie. */
  it("promises the confirmation page is never recorded, and means it", () => {
    /* Re-pinned 2026-10-12 (5.11) from "switch recording off completely on the
       order confirmation page". */
    expect(tool("PostHog")).toMatch(/nothing is recorded on the order confirmation page/);
    expect(
      replayAllowedOnPath("/store/thanks"),
      "/privacy promises the confirmation page is not recorded, but the deny list no longer stops it",
    ).toBe(false);
  });

  it("says where PostHog holds what it collects", () => {
    expect(PRIVACY).toMatch(/servers in the United States/);
    /* Since 2026-10-12 (5.11) also inside PostHog's own block: the page says
       "servers in India" of the speech providers. */
    expect(tool("PostHog")).toMatch(/It stores what it collects on servers in the United States/);
  });

  /* PostHog is first-party and is not an advertising tool, and the page says
     so. If that ever changes — an ad integration, a reverse proxy sharing
     identity, a cross-domain cookie — these two sentences become false and must
     be rewritten rather than left standing. */
  it("does not overstate PostHog's reach, and does not understate it either", () => {
    /* Re-pinned 2026-10-12 (5.11) from "It does not follow you to other sites,
       and it is never used to advertise to you", inside PostHog's own block. */
    expect(tool("PostHog")).toMatch(/It does not follow you to other sites and is never used to advertise to you/);
    /* ...but it must not be filed away as harmless either. The page has to say
       it is the most detailed of the five. */
    /* RETIRED 2026-10-12 (5.11): "most detailed of the five" is a count, the
       failure this file exists to prevent, and the approved page does not carry
       it. What keeps PostHog from being filed away as harmless is now its own
       block saying, in the specific, that it records every tap and a replay of
       the screen (pinned above). The count may not come back, in any number. */
    expect(PRIVACY).not.toMatch(/most detailed of the (one|two|three|four|five|six|seven|eight)/);
  });

  /* 🔴 STITCHING IS A PRIVACY CHANGE, NOT A SCHEMA ONE (§8.40, founder
     2026-09-20). Storing PostHog's device id on the order row puts an analytics
     identifier next to a parent's name, email and phone in OUR database, which
     is a thing they can only know if the page says it. The 2026-09-19 round
     chose anonymity deliberately; the founder reversed that with the cost in
     view, so the page has to carry the reversal.

     Note what is NOT claimed: no person profile is created, and the page must
     not imply one is. `$process_person_profile: false` on the server event is
     what makes that sentence true, and posthog-server.test.ts pins it. */
  it("admits that an order is stored with the analytics identifier", () => {
    /* Re-pinned 2026-10-12 (5.11) from "identifier PostHog has already given
       your browser" and "identifier for a browser, not a profile of a person". */
    expect(tool("PostHog")).toMatch(/we store the anonymous identifier PostHog gave your browser alongside your order/);
    expect(tool("PostHog")).toMatch(/It identifies a browser, not a person, and we don't ask PostHog to build a profile from it/);
  });

  /* 🔴 A COOKIE OF OUR OWN, ADDED 2026-09-20 (§8.40-f). `kh_utm` is set by
     src/proxy.ts when somebody lands on a tagged link and is read back when they
     order, which is how a sale is credited to the advertisement that produced
     it. It is first-party and session-scoped, and it is still a cookie this site
     sets about a visitor, so the page says so rather than leaving it to be found
     in devtools. */
  it("says we remember which advertisement brought you", () => {
    /* Re-pinned 2026-10-12 (5.11) from "we remember which advertisement
       brought you" and "only for as long as your visit lasts": the approved page
       names each of our cookies, with its life, in the "Our own cookies" block. */
    expect(tool("Our own cookies")).toMatch(/kh_utm remembers which campaign brought you, for as long as your visit lasts\./);
  });

  /* The reason must be stated too. "We store an id" invites the question this
     sentence should answer without being asked. */
  it("says why it is stored, in the plainest terms", () => {
    /* Re-pinned 2026-10-12 (5.11) from "whether our advertising is worth what
       it costs": the approved page gives the reason beside each thing kept, the
       order row's campaign, device and network address, and PostHog's
       identifier. */
    expect(PRIVACY).toMatch(/We keep these with your order, so we can tell which of our pages and advertisements work/);
    expect(tool("PostHog")).toMatch(/alongside your order, so we can see that a visit turned into an order/);
  });

  /* 🔴 THE CLICK ID IS NOT A CAMPAIGN NAME (§8.41, 2026-09-20). The page said the
     advertising cookie holds "the name of the campaign and nothing about you".
     We now also keep the ad CLICK id, which Meta can match back to a person's
     account — so "nothing about you" stopped being the whole truth the moment
     that shipped. The retired clause is banned rather than quoted (§8.38-g). */
  it("admits the advertising cookie holds the click, not just the campaign", () => {
    /* Re-pinned 2026-10-12 (5.11) from "which campaign and which click brought
       you here": the campaign and the click are two cookies, each named. */
    expect(tool("Our own cookies")).toMatch(/kh_utm remembers which campaign brought you/);
    expect(tool("Our own cookies")).toMatch(/kh_fbclid remembers which advertisement click brought you, for as long as your visit lasts/);
    expect(PRIVACY).toMatch(/Meta can match that click back to your account/);
    expect(PRIVACY).not.toContain("the name of the campaign and nothing about you");
  });

  it("says plainly that we never receive the payment details", () => {
    expect(PRIVACY).toMatch(/never to us|never see your payment/i);
    // and that Razorpay's own form sets cookies, which ours do not
    expect(PRIVACY).toMatch(/sets its own cookies/);
  });
});

/* OPENAI'S ADS MEASUREMENT (D069, F6). A tool and its disclosure ship together (§8.21-c). The founder approved the OpenAI
   wording on /privacy on 2026-11-13 (D069), and "Last updated" moved with it, so these tests pin both halves: where the
   tool mounts and exactly what our own server sends it, and what the page tells a parent about it. They are the OpenAI
   twins of "sends Meta these fields and no others" and "keeps our own server payload narrow" above. */
describe("OpenAI Ads measurement stays on the narrow path it was approved for (D069)", () => {
  it("mounts OpenAI's pixel in the root layout, after the Meta Pixel and before PostHog", () => {
    expect(LAYOUT).toContain("<OpenAiPixel />");
    expect(LAYOUT).toContain('from "@/components/tracking/OpenAiPixel"');
    expect(LAYOUT.indexOf("<MetaPixel />")).toBeLessThan(LAYOUT.indexOf("<OpenAiPixel />"));
    expect(LAYOUT.indexOf("<OpenAiPixel />")).toBeLessThan(LAYOUT.indexOf("<PostHogGate />"));
  });

  /* A key list and not a value search, for the reason given above the Meta one: every identifier is hashed on the way in,
     so a mistake would look like correct code, and a search for the raw age or address would sail past a SHA-256. */
  it("sends OpenAI these fields and no others", () => {
    const order = {
      ...SAMPLE_ORDER,
      fb_attrib: { ...SAMPLE_ORDER.fb_attrib, oai_oppref: "f6_test_ref", oai_obref: "3f2a9c1e-77aa-4b1d-9c10-0123456789ab" },
    } as PreorderRow;
    const body = openAiCapiPayload(order);
    expect(Object.keys(body).sort()).toEqual(["events", "integration_source"]);
    const event = body.events[0] as unknown as Record<string, unknown>;
    expect(Object.keys(event).sort()).toEqual([
      "action_source",
      "data",
      "id",
      "oppref",
      "source_url",
      "timestamp_ms",
      "type",
      "user",
    ]);
    expect(Object.keys(event.user as object).sort()).toEqual([
      "emails_sha256",
      "ip_address",
      "obref",
      "phone_numbers_sha256",
      "user_agent",
    ]);
    expect(Object.keys(event.data as object).sort()).toEqual(["amount", "contents", "currency", "type"]);
    expect(Object.keys((event.data as { contents: object[] }).contents[0]).sort()).toEqual([
      "amount",
      "currency",
      "id",
      "name",
      "quantity",
    ]);
  });

  it("keeps our own OpenAI module narrow: it never reads the child's age, the delivery address or the parent's name", () => {
    /* A source grep beside the key list, for the same reason as the Meta pair: the list catches a new key, this catches
       somebody reading the field at all, which is the step before it becomes a key. Comments are stripped, because the
       module explains in prose what it must never send. `ip_address` is OpenAI's own key and is not an address field. */
    const capi = readFileSync(join(ROOT, "src/lib/ads/openai-capi.ts"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
    expect(capi, "the child's age must never be put in OUR OpenAI payload").not.toMatch(/child_age/);
    expect(capi, "the delivery address must never be put in OUR OpenAI payload").not.toMatch(/order\.address|\.address\b/);
    expect(capi, "the parent's name must never be put in OUR OpenAI payload").not.toMatch(/parent_name/);
  });

  it("tells a parent what the pixel is, where it runs, what it sets and what it sends, in the founder's words", () => {
    const pixel = tool("OpenAI Ads Measurement Pixel");
    expect(pixel).toContain("From OpenAI, the company behind ChatGPT.");
    expect(pixel).toContain("It runs on our home page, our product page and the store's reservation page, and nowhere else.");
    expect(pixel).toContain("one remembers the ChatGPT advertisement you clicked, for up to 30 days, and the other is a random code for your browser, kept for up to a year");
    expect(pixel).toContain("It tells OpenAI which of those pages you opened, when you start paying, and whether you reserved and for how much");
  });

  /* THE TWO SENTENCES A PARENT COULD ACT ON. OpenAI's script reads the form on the reservation page and we cannot switch
     that off (the loader limits where it runs, src/lib/ads/openai-pixel.ts, but cannot stop it there), and a signed-in
     ChatGPT user may be recognised. Both are said plainly, so neither can be edited out unseen. */
  it("says the script reads the email address and phone number typed into the reservation form, that we can't switch it off, and who may be recognised", () => {
    const pixel = tool("OpenAI Ads Measurement Pixel");
    expect(pixel).toContain(
      "On the reservation page, OpenAI's script also reads the email address and phone number you type into the form, turns them into one-way codes in your browser, and sends those codes to OpenAI. We can't switch that part off.",
    );
    expect(pixel).toContain(
      "Some of its reports are sent with OpenAI's own cookies, where your browser allows it, so if you are signed in to ChatGPT in the same browser, OpenAI may be able to recognise you.",
    );
  });

  it("says what our server reports to OpenAI, and when", () => {
    expect(tool("OpenAI Conversions API")).toContain(
      "When a pre-order is paid and you reached us through a ChatGPT advertisement or OpenAI's pixel, our own server reports it to OpenAI: one-way codes of your phone number, and of your email if you have given it by then, together with your network address, your browser, the codes in OpenAI's cookies on your device, the amount and the order number.",
    );
  });

  it("names kh_oppref beside our other cookies, reads OpenAI's cookie where it reads Meta's, and says we advertise in ChatGPT", () => {
    expect(tool("Our own cookies")).toContain("kh_oppref remembers which ChatGPT advertisement click brought you, for as long as your visit lasts.");
    expect(PRIVACY).toContain("If you have a Meta or OpenAI cookie on your device, we read the identifiers in it.");
    expect(PRIVACY).not.toContain("If you have a Meta cookie on your device, we read the identifier in it.");
    expect(PRIVACY).toContain("We also advertise to parents in ChatGPT, and the OpenAI tools above are how we measure that.");
  });

  it("lists OpenAI among the recipients, linking its own privacy policy for where the data is held", () => {
    const html = readFileSync(join(ROOT, "redesign/privacy/index.html"), "utf8");
    expect(html).toContain(
      '<th scope="row">OpenAI</th><td data-label="What they do for us">OpenAI Ads Measurement Pixel and Conversions API</td><td data-label="Where">as described in <a href="https://openai.com/policies/privacy-policy/" rel="noopener">OpenAI’s privacy policy</a></td>',
    );
  });

  /* "Last updated" is the founder's date (D055 item 8, D067). It moved to the day he approved this wording (13 November
     2026, D069) and to 8 December 2026 for the email refusal code sentence (D079, K-242: proposed, pending his sign-off),
     then to 26 December 2026 (D113) and to 29 December 2026 for the two Meta sentences he approved that day (D118),
     and to 2 January 2027 for the Meta Pixel's "when you start a pre-order" (D119);
     the other three legal pages keep their own dates. */
  const updated = (page: string) =>
    /<p class="updated reveal">([^<]*)<\/p>/.exec(readFileSync(join(ROOT, `redesign/${page}/index.html`), "utf8"))?.[1];
  it("is last updated on 2 January 2027 (D119: the Meta Pixel sentence), and /terms on 26 December 2026 (K-281, D113)", () => {
    expect(updated("privacy"), "privacy").toBe("Last updated: 2 January 2027");
    expect(updated("terms"), "terms").toBe("Last updated: 26 December 2026");
  });
  it("leaves the other two legal pages on 14 October 2026", () => {
    for (const page of ["refund", "shipping"]) expect(updated(page), page).toBe("Last updated: 14 October 2026");
  });

  /* The founder's three follow-up fixes (D069, 2026-11-13): the summary card, the retention list's cookie item and its
     OpenAI item, as a parent reads them on the served page. */
  it("tells the summary's reader about the Meta Pixel, OpenAI's signed-in recognition and Google's signed-in linking, still linking 'named below'", () => {
    const html = readFileSync(join(ROOT, "redesign/privacy/index.html"), "utf8");
    expect(html).toContain(
      '<h3>This website measures visits.</h3><p>We use analytics and advertising tools, all <a href="#measuring">named below</a>. The Meta Pixel follows visits to other sites. If you’re signed in to ChatGPT in the same browser, OpenAI may be able to recognise you through its pixel, and if you’re signed in to Google with ad personalisation on, Google links your visits to your Google account. There is no cookie banner today.</p>',
    );
    expect(PRIVACY).not.toContain("One of them, the Meta Pixel");
  });

  it("lists kh_oppref among the session cookies and gives OpenAI its own retention item, linked to OpenAI's privacy policy", () => {
    const html = readFileSync(join(ROOT, "redesign/privacy/index.html"), "utf8");
    expect(html).toContain(
      '<li><strong>Meta</strong> keeps what it receives under its own policy.</li>\n  <li><strong>OpenAI</strong> keeps what it receives as described in <a href="https://openai.com/policies/privacy-policy/" rel="noopener">OpenAI’s privacy policy</a>.</li>\n  <li><strong>Our cookies:</strong> kh_utm, kh_fbclid and kh_oppref for as long as your visit lasts; kh_order for 2 hours.</li>',
    );
    expect(PRIVACY).toContain("Our cookies: kh_utm, kh_fbclid and kh_oppref for as long as your visit lasts; kh_order for 2 hours.");
    expect(PRIVACY).not.toContain("kh_utm and kh_fbclid for as long as your visit lasts");
  });

  it("gives the browser pixel no user object: init is called with the pixel ID, the click and debug only", () => {
    const loader = readFileSync(join(ROOT, "src/lib/ads/openai-pixel.ts"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
    expect(loader).not.toMatch(/\buser\s*:/);
    expect(loader).not.toMatch(/oaiq!?\(\s*["']consent["']/);
  });
});

/* GOOGLE SIGNALS (GA4). The GA4 setting is the founder's, not the code's, so the sentence that tells a parent what it does
   is pinned here: it sits in the Google Analytics block, after the retention sentence it extends, and the existing Google
   Analytics assertions above are untouched. The wording is pending the founder's sign-off (wiki/log.md). */
describe("Google Analytics block discloses Google signals", () => {
  it("says Google signals are on, what Google then does with a signed-in visitor, what we receive, and where to turn it off", () => {
    const ga = tool("Google Analytics");
    expect(ga).toContain(
      "We've also turned on Google signals: if you're signed in to Google with ad personalisation on, Google links your visits to your Google account through its cookies and gives us totals such as age range, gender and interests, never who you are, and you can turn this off in your Google ad settings.",
    );
    expect(ga.indexOf("Google keeps this data for 14 months.")).toBeLessThan(ga.indexOf("We've also turned on Google signals"));
  });
});
