import { render } from "@testing-library/react";
import { createElement } from "react";
import { describe, expect, it } from "vitest";
import { StorePaymentsLine } from "@/components/sections/store/StorePaymentsLine/StorePaymentsLine";
import { HOSTS } from "@/config/env";
import { CLAIM_FIXES, K272_STORE, PARITY_ELSEWHERE, SELLING_CLOSES, TEXT_DEVIATIONS, VISUAL_HIDDEN, hiddenCss, parityElsewhere } from "../../../../test/e2e/support/deviations";
import { htmlToText } from "../../../../test/e2e/support/mockup-text";
import { sentences } from "../../../../test/e2e/support/parity";
import { readRepoFile } from "../../../../test/e2e/support/repo";
import { navigation } from "../navigation";
import { inAppNote } from "./in-app-note";
import { paymentsLine } from "./payments-line";

/* The store's and /thanks's approved parity deviations (task 4.8 item 1; wiki/qa/deviations.md V1): what the visual
 * pass hides on each side, and which sentences the text pass accepts, each read from content and held to exactly the
 * lines it names, so a rule can never excuse a sentence it was not written for.
 *
 * The in-app note's rules: V4 ("built but off") retired in task 7.1c, when the note shipped (D056 item 3, V25), and V25
 * retired in C2 (D073, V73), when the note was switched off for every browser. The note is built but off, so the build
 * shows no fold 2 in any browser, the parity browser's plain Chromium included: the same two rules, now under V73. */
const IN_APP_ONLY = /V73, D073/;
/** The order summary's small print (task 8b.1, V34): D058's Kheelona+ sentence and "Kheelu's price is", proven with the
 *  other pages' claim fixes (src/content/en-IN/pages/parity-deviations.test.ts). */
const CLAIMS = CLAIM_FIXES.store.approvedBy;
/** The first screen's eyebrow and the films fold's heading (task Q2.12; D065 item 1, D057 item 2), proven with the other
 *  pages' selling closes (src/content/en-IN/pages/parity-deviations.test.ts). */
const SELLING = SELLING_CLOSES.store.approvedBy;
const [EYEBROW, FILMS_HEADING] = SELLING_CLOSES.store.hidden.both;

const textOf = (el: Element) => sentences(htmlToText(el.outerHTML));
const mockupDoc = (slug: string) => new DOMParser().parseFromString(readRepoFile(`mockup/${slug}.html`), "text/html");
const mockupMain = (slug: string) => mockupDoc(slug).querySelector("main")!;

/** The note as the mockup prints it (fold 2, `.mk-inapp`): the alert's lines, its review note left out. */
const noteSentences = () => textOf(mockupMain("store").querySelector(".mk-inapp .kh-alert")!);
/** The payments line's words, and the new-tab note the build's line adds after its link (innerText puts the visually
 *  hidden span on a line of its own: it is absolutely positioned). */
const WORDS = sentences(`${paymentsLine.text} ${paymentsLine.link.label}`);
const NEW_TAB = navigation.labels.newTabNote.trim();

/** The payments line where each side prints it: the mockups' store footer, the build's main. */
const MOCKUP_LINE = 'footer p:has(> a[href$="#chargeback"])';

describe("store parity deviations: the visual pass (D073, V1)", () => {
  it("store: hides the mockup's in-app note (switched off for every browser, D073) and the payments line on both sides, the mockup's footer line and the build's line in main (V1), then the small print (V34), then the eyebrow and the films heading (task Q2.12)", () => {
    expect([EYEBROW, FILMS_HEADING]).toEqual(['section[aria-labelledby="store-title"] .kh-eyebrow', 'section[aria-labelledby="ask-title"] .kh-heading']);
    expect(VISUAL_HIDDEN.store).toEqual([
      expect.objectContaining({ side: "mockup", selector: ".mk-inapp", approvedBy: expect.stringMatching(IN_APP_ONLY) }),
      expect.objectContaining({ side: "mockup", selector: MOCKUP_LINE, approvedBy: expect.stringContaining("V1") }),
      expect.objectContaining({ side: "build", selector: ".ks-store-payments", approvedBy: expect.stringContaining("V1") }),
      expect.objectContaining({ side: "mockup", selector: ".mk-agree__fine", approvedBy: CLAIMS }),
      expect.objectContaining({ side: "build", selector: ".ks-agree__fine", approvedBy: CLAIMS }),
      expect.objectContaining({ side: "mockup", selector: EYEBROW, approvedBy: SELLING }),
      expect.objectContaining({ side: "mockup", selector: FILMS_HEADING, approvedBy: SELLING }),
      expect.objectContaining({ side: "build", selector: EYEBROW, approvedBy: SELLING }),
      expect.objectContaining({ side: "build", selector: FILMS_HEADING, approvedBy: SELLING }),
    ]);
  });

  it("/thanks: the payments line on both sides only (V1; the paid-state composition and the route)", () => {
    expect(VISUAL_HIDDEN["store-confirmation"]).toEqual([
      expect.objectContaining({ side: "mockup", selector: MOCKUP_LINE, approvedBy: expect.stringContaining("V1") }),
      expect.objectContaining({ side: "build", selector: ".ks-store-payments", approvedBy: expect.stringContaining("V1") }),
    ]);
  });

  it("names elements that exist, one each: the mockup's note fold, each mockup's footer payments line, the build line's root", () => {
    expect(mockupMain("store").querySelectorAll(".mk-inapp")).toHaveLength(1);
    for (const slug of ["store", "store-confirmation"]) {
      const lines = mockupDoc(slug).querySelectorAll(MOCKUP_LINE);
      expect(lines, slug).toHaveLength(1);
      expect(lines[0].textContent, slug).toBe(`${paymentsLine.text} ${paymentsLine.link.label}${navigation.labels.newTabNote}`);
    }
    const { container } = render(createElement(StorePaymentsLine, { content: paymentsLine, newTabNote: navigation.labels.newTabNote }));
    expect(container.firstElementChild!.matches(".ks-store-payments")).toBe(true);
  });

  it("each side's style hides that side's selectors only, and nothing on a page without a rule", () => {
    expect(hiddenCss("store", "mockup")).toBe(`.mk-inapp, ${MOCKUP_LINE}, .mk-agree__fine, ${EYEBROW}, ${FILMS_HEADING} { display: none !important; }`);
    expect(hiddenCss("store", "build")).toBe(`.ks-store-payments, .ks-agree__fine, ${EYEBROW}, ${FILMS_HEADING} { display: none !important; }`);
    expect(hiddenCss("store-confirmation", "mockup")).toBe(`${MOCKUP_LINE} { display: none !important; }`);
    expect(hiddenCss("store-confirmation", "build")).toBe(".ks-store-payments { display: none !important; }");
    expect(hiddenCss("story-talking-toys-and-late-talkers", "build")).toBe("");
  });

  it("every rule gives its reason", () => {
    for (const rule of Object.values(VISUAL_HIDDEN).flat()) expect(rule.reason.length, rule.selector).toBeGreaterThan(20);
  });

  it("V4 and V25 are retired: no store rule cites either, and the note's rule says why the build lacks it now (switched off for every browser)", () => {
    for (const rule of [...(VISUAL_HIDDEN.store ?? []), ...(TEXT_DEVIATIONS.store ?? [])]) expect(rule.approvedBy).not.toMatch(/\bV(?:4|25)\b/);
    const [note] = VISUAL_HIDDEN.store ?? [];
    expect(note.reason).toMatch(/switched off for every browser/);
    expect(note.reason).not.toMatch(/Instagram, Facebook or WhatsApp browser|built but off|device check/);
  });
});

describe("store parity deviations: the text pass (D073, V1)", () => {
  const [note, payments] = TEXT_DEVIATIONS.store ?? [];

  it("four rules: the in-app note's lines missing in every browser (D073), the payments line moved (V1), the small print (V34), the marketing words (task Q2.12)", () => {
    expect(TEXT_DEVIATIONS.store).toHaveLength(4);
    expect(TEXT_DEVIATIONS.store[2].approvedBy).toBe(CLAIMS);
    expect(TEXT_DEVIATIONS.store[3].approvedBy).toBe(SELLING);
    expect(note.approvedBy).toMatch(IN_APP_ONLY);
    expect(note.reason).toMatch(/switched off for every browser/);
    expect(note.reason).not.toMatch(/Instagram, Facebook or WhatsApp browser/);
    expect(note.build).toBeUndefined();
    expect(payments.approvedBy).toContain("V1");
    expect(note.jsOff).toBeUndefined();
    expect(payments.jsOff).toBeUndefined();
  });

  it("the note's rule accepts exactly the note's lines as the mockup prints them, and no other line of the page", () => {
    const page = textOf(mockupMain("store"));
    expect(page.filter((s) => note.mockup.test(s))).toEqual(noteSentences());
    expect(noteSentences()).toEqual([
      "Paying by UPI?",
      "Open this page in Chrome or Safari.",
      "Do it first, so you don’t type your details twice.",
      `Copy the link and paste it into Chrome or Safari: ${HOSTS.production.store}`,
      "Copy link",
    ]);
  });

  it("reads the note's lines from in-app-note.ts, so it follows the content", () => {
    for (const s of [...sentences(inAppNote.title), ...sentences(inAppNote.body), inAppNote.copyLabel].filter((line) => !line.endsWith(":"))) {
      expect(note.mockup.test(s), s).toBe(true);
    }
  });

  it("the payments rule: the line's words on both sides, and the new-tab note only as the build's extra line", () => {
    expect(WORDS).toEqual(["No payment fees.", "Nothing recurring.", "Payments by Razorpay.", "How to raise a chargeback with your bank"]);
    for (const s of WORDS) {
      expect(payments.mockup.test(s), s).toBe(true);
      expect(payments.build!.test(s), s).toBe(true);
    }
    expect(payments.build!.test(NEW_TAB)).toBe(true);
    /* The store's trust links carry the same note in the mockup's main: the rule must never excuse one going missing. */
    expect(payments.mockup.test(NEW_TAB)).toBe(false);
    expect(payments.build!.test("No payment fees, ever.")).toBe(false);
  });

  it("the payments rule matches nothing in either mockup's main: the line is in their footer", () => {
    for (const slug of ["store", "store-confirmation"]) expect(textOf(mockupMain(slug)).filter((s) => payments.mockup.test(s)), slug).toEqual([]);
  });

  it("/thanks: the same payments rule, nothing else", () => {
    expect(TEXT_DEVIATIONS["store-confirmation"]).toEqual([payments]);
  });
});

describe("store parity deviations: a route proved elsewhere (V5, V74)", () => {
  it("the store and /thanks skip their route parity runs for the redesign (K-272, D081), and the suites that prove them exist", () => {
    expect(Object.keys(PARITY_ELSEWHERE)).toEqual(["store", "store-confirmation"]);
    for (const slug of ["store", "store-confirmation"]) {
      const rule = PARITY_ELSEWHERE[slug];
      expect(rule.approvedBy).toMatch(/V74/);
      for (const file of rule.provedBy.match(/(?:src|test)\/[\w./-]+\.test\.tsx?/g) ?? []) expect(readRepoFile(file).length, file).toBeGreaterThan(0);
      expect(rule.provedBy.match(/(?:src|test)\/[\w./-]+\.test\.tsx?/g)?.length).toBeGreaterThanOrEqual(2);
      expect(parityElsewhere(slug, "text-parity")).toMatch(new RegExp(`^text-parity: ${slug} is proved by `));
    }
    expect(PARITY_ELSEWHERE["store-confirmation"].approvedBy).toMatch(/V5/);
    expect(parityElsewhere("e2e-nothing-else", "text-parity")).toBeUndefined();
  });

  it("the paid-state spec is retired for the redesign and says why; the V74 row names what the tests set aside", () => {
    expect(readRepoFile("test/e2e/thanks-paid.spec.ts")).toMatch(/test\.skip\(true, "retired for the K-272 redesign \(deviations V74\)/);
    const row = /^\| V74 \|.*$/m.exec(readRepoFile("wiki/qa/deviations.md"))?.[0] ?? "";
    expect(row).toContain("Save and finish");
    expect(row).toContain("K272_STORE");
    expect(K272_STORE.thanksFold3.save).toEqual({ mockup: "Save my address", build: "Save and finish" });
  });
});

