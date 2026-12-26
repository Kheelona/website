import { describe, expect, it } from "vitest";
import type { Copy, FaqItem, Offer, ProseBlock } from "@/content/types";
import { isModeVariant } from "@/lib/content/mode";
import { toPlainText } from "@/lib/content/plain-text";
import { buildOffer } from "@/lib/offer/offer";
import {
  CLAIM_FIXES,
  type ClaimFixesSlug,
  CLOSES_ALIKE,
  type ClosesAlikeSlug,
  COPY_FIXES,
  type CopyFixesSlug,
  editsBeforeClaimFixes,
  FAQ_FIXES,
  type FaqFixesSlug,
  AFTER_SIX_MONTHS,
  LANGUAGES_FAQ,
  FOUNDER_ANSWERS,
  type FounderAnswersSlug,
  NOT_RIGHT_QUESTION,
  PRE_LAUNCH_TEST,
  PRODUCT_PRICE_ANSWER,
  RETURNS_QUESTION,
  SELLING_CLOSES,
  type SellingClosesSlug,
  SELLING_UPDATE,
  TEXT_DEVIATIONS,
  VISUAL_HIDDEN,
} from "../../../test/e2e/support/deviations";
import { withMockupFacts, withStoreName } from "../../../test/e2e/support/mockup-text";
import { readRepoFile } from "../../../test/e2e/support/repo";
import { findBanned } from "../../../test/guards/banned-phrases.data";
import { mockupFold } from "../../../test/support/mockup-compare";
import { factSentences, hiddenProblems, ruleReach, withFacts } from "../../../test/support/mockup-facts";
import { faqs, pickFaqs, type FaqId } from "./faqs";
import { films } from "./films";
import { product } from "./products/kheelu/product";

/* Every FAQ item of every page, once (architecture §6.1; task 2.1 acceptance 1): word for word as
 * the approved mockup prints it in token mode (architecture §6.3), the full-mode variants as the
 * copy pages word them (home.md fold 8, meet-kheelu.md fold 8, ai-toys-for-kids-in-india.md
 * questions, store.md fold 5), ids stable. The mockup is read with task 7.1b's copy fixes applied
 * (test/e2e/support/deviations.ts COPY_FIXES; deviations V18, V19): Home's age-3 sentence and refund
 * timing, /safety's age-3 lines and its pointer to the next question; then with task 8b.1's claim fixes
 * (CLAIM_FIXES; deviations V26-V31, D058): the age answers' mechanism in the live team's words, no
 * "or delete" in the first-week answer, and /safety's "Replies" line without the closed library; then with task 8c.4's
 * FAQ fixes (FAQ_FIXES; D061): Home's fourth question in the parent's words, and the product page's languages question;
 * and since task 8c.8 (the CMO's wave 8c review, m7, m8) the product page's sixth question in the same words as Home's,
 * and the languages answer's film name a link to that film's tile. */

const token = buildOffer("token");
const full = buildOffer("full");
const norm = (s: string | null | undefined) => (s ?? "").replace(/\s+/g, " ").trim();
const plain = (value: Copy, offer: Offer) => toPlainText(value, offer);

/** Each page's FAQ, in its order. Home's since task Q2.9 (the selling update, D064, D065; the D2C plan v2 §2 fold 10):
 *  the eight questions in the plan's order, decision questions first, "What is Kheelu?" the page's answer-first block. */
const PAGES: Readonly<Record<string, readonly FaqId[]>> = {
  home: ["what-is-kheelu", "not-right-for-us", "price-and-advance", "screen-time-in-disguise", "think-less", "what-ages", "when-arrive", "same-as-lumi"],
  "meet-kheelu": [
    "do-the-thinking",
    "talks-back",
    "right-for-a-three-year-old",
    "cost-and-advance",
    /* Home's question, fifth here since task Q2.13 (the D2C plan v2 §3 fold 11: "As Home's question 4"). */
    "screen-time-in-disguise",
    "returns-and-warranty",
    "after-the-first-week",
    "after-six-months",
    "languages",
    "speech",
  ],
  safety: ["age-three", "child-safety-groups"],
  /* The price question in Home's rewritten words since the selling update (task Q2.12; the D2C plan v2 §6 fold 5), Home's
     own entry since task Q2.13. */
  "ai-toys-for-kids-in-india": ["what-is-an-ai-toy", "ai-toy-or-tablet", "ai-toy-age", "wifi", "price-and-advance"],
  store: ["paying-today", "change-my-mind", "store-arrival", "how-to-pay"],
};
/** Items no page lists, kept for a machine file: the guide's approved price answer, which /pricing.md reads (task Q2.12
 *  took it off the guide; task Q2.8 lets a machine file keep "incl. GST"). */
const MACHINE_ONLY: readonly FaqId[] = ["how-much"];
/** Items two pages list, where the plan asks for the same question on both (task Q2.13): one entry, so the same words on
 *  both pages and in both FAQPages. Home's price question on the guide (the D2C plan v2 §6 fold 5 names
 *  `price-and-advance`) and Home's screen-time question on the product page (§3 fold 11, question 5: "As Home's question
 *  4"). Every other item is on exactly one page. */
const SHARED: Readonly<Partial<Record<FaqId, readonly string[]>>> = {
  "price-and-advance": ["home", "ai-toys-for-kids-in-india"],
  "screen-time-in-disguise": ["home", "meet-kheelu"],
};
/** The pages that list an item, in PAGES's order. */
const pagesOf = (id: FaqId) => Object.entries(PAGES).filter(([, ids]) => ids.includes(id)).map(([slug]) => slug);

/** P15's default (open questions §P; applied by task 4.7, deviation V6): the shared answer to "What if it isn’t right
 *  for us, or stops working?" gives D033's remedy for a faulty Kheelu, a replacement or a full refund (Rule 7(4)), as
 *  /refund does, where the approved mockup said "we replace it" (meet-kheelu.html:357). The one sentence that differs. */
const P15 = {
  id: "returns-and-warranty",
  mockup: "Tell us within 7 days and we replace it.",
  build: "Tell us within 7 days for a replacement or a full refund.",
} as const;

/** A prose block as the visible text it renders. */
function blockText(block: ProseBlock, offer: Offer): string[] {
  switch (block.kind) {
    case "p":
      return [[block.lead, block.text].filter(Boolean).map((t) => plain(t!, offer)).join(" ")];
    case "list":
      return block.items.map((item) =>
        typeof item === "string" ? plain(item, offer) : [item.lead, item.text].filter(Boolean).map((t) => plain(t!, offer)).join(" "),
      );
    default:
      throw new Error(`FAQ detail block ${block.kind} has no rule in this test`);
  }
}

/** Words as the answer-length guard counts them: markers out, an amount is one word. */
const words = (text: string) => text.replace(/\[\d+\]/g, " ").split(/\s+/).filter((w) => /[\p{L}\p{N}₹]/u.test(w)).length;

describe("ids", () => {
  it("are each item's own stable kebab-case id", () => {
    for (const [key, item] of Object.entries(faqs)) {
      expect(item.id).toBe(key);
      expect(key).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    }
  });

  it("cover every page's FAQ, each item on exactly one page but the plan's shared ones, or kept for a machine file alone", () => {
    const listed = [...new Set(Object.values(PAGES).flat())];
    for (const ids of Object.values(PAGES)) expect(new Set(ids).size).toBe(ids.length);
    expect(Object.fromEntries(listed.filter((id) => pagesOf(id).length > 1).map((id) => [id, pagesOf(id)]))).toEqual(SHARED);
    expect(listed.filter((id) => MACHINE_ONLY.includes(id))).toEqual([]);
    expect([...listed, ...MACHINE_ONLY].sort()).toEqual(Object.keys(faqs).sort());
  });

  it("are picked in the order a page lists them", () => {
    expect(pickFaqs(["wifi", "how-much"]).map((f) => f.id)).toEqual(["wifi", "how-much"]);
  });
});

/** A page's approved FAQ items: its mockup's <main> with that page's copy fixes of task 7.1b, then its claim fixes of
 *  task 8b.1, then its FAQ fixes of task 8c.4, then the selling update's questions (task Q2.10, the product page), if any,
 *  applied. */
function approvedItems(slug: string): Element[] {
  const main = new DOMParser().parseFromString(readRepoFile(`mockup/${slug}.html`), "text/html").querySelector("main")!;
  const fixes = Object.hasOwn(COPY_FIXES, slug) ? COPY_FIXES[slug as CopyFixesSlug].edits : [];
  // The claim fixes start from the page as its earlier rules left it, so they apply in a pass of their own; only those
  // inside the questions (the rest need the page facts, which no FAQ reads). The FAQ fixes start from the page as the
  // claim fixes leave it (the first-week answer without "or delete"), so they take a pass of their own too.
  const claims = Object.hasOwn(CLAIM_FIXES, slug) ? CLAIM_FIXES[slug as ClaimFixesSlug].edits.filter((e) => /faq|^li$/.test(e.at)) : [];
  const later = Object.hasOwn(FAQ_FIXES, slug) ? FAQ_FIXES[slug as FaqFixesSlug].edits : [];
  // The selling update's questions start from the page as every earlier rule leaves it; only their edits inside the
  // questions: task Q2.12's closes (the guide's price question) and task Q2.10's (the product page; the languages question
  // after the first-week one). The two cover different pages.
  const selling = [
    ...(Object.hasOwn(SELLING_CLOSES, slug) ? SELLING_CLOSES[slug as SellingClosesSlug].edits : []),
    ...(Object.hasOwn(SELLING_UPDATE, slug) ? SELLING_UPDATE[slug as keyof typeof SELLING_UPDATE].edits : []),
  ].filter((e) => /faq/.test(e.at));
  // Then the consistency review's, inside the questions (task Q2.15: /safety's first question's hyphens, QAP-6).
  const alike = (Object.hasOwn(CLOSES_ALIKE, slug) ? CLOSES_ALIKE[slug as ClosesAlikeSlug].edits : []).filter((e) => /faq/.test(e.at));
  // Then the founder's answers, inside the questions (task Q2.17: /safety's "Replies" line without the pre-launch test,
  // D066 item 6), the claim fixes' "li" form.
  const answers = (Object.hasOwn(FOUNDER_ANSWERS, slug) ? FOUNDER_ANSWERS[slug as FounderAnswersSlug].edits : []).filter((e) => /faq|^li$/.test(e.at));
  return Array.from(
    withFacts(withFacts(withFacts(withFacts(withFacts(withFacts(main, fixes), claims), later), selling), alike), answers).querySelectorAll(".kh-faq__item"),
  );
}

/** The pages whose FAQ is still the approved mockup's: Home's left it with the selling update (task Q2.9), compared with
 *  the D2C plan v2 below instead. */
const MOCKUP_PAGES = Object.entries(PAGES).filter(([slug]) => slug !== "home");

describe.each(MOCKUP_PAGES)("mockup %s, token mode, word for word", (slug, ids) => {
  const items = approvedItems(slug);

  it("has the same number of questions", () => {
    expect(items.length).toBe(ids.length);
  });

  it.each(ids.map((id, i) => [id, i] as const))("%s", (id, i) => {
    const item: FaqItem = faqs[id];
    const shown = items[i];
    /* The store's mockup keeps Gate A's "Kheelu"; the store's FAQs print "Khelu" (deviations.md V71, D070 / C1). The other
       pages' FAQs are not served and keep the mockup's name. */
    const named = slug === "store" ? withStoreName : (text: string) => text;
    expect(plain(item.question, token)).toBe(named(norm(shown.querySelector(".kh-faq__q span")?.textContent)));
    /* The frozen mockups (D046) keep the old delivery line; the build prints D068's (deviations.md V69). */
    const paragraphs = Array.from(shown.querySelectorAll(".kh-faq__a > p, .kh-faq__a > ul > li")).map((el) => named(withMockupFacts(norm(el.textContent))));
    const rendered = [plain(item.answer, token), ...(item.detail ?? []).flatMap((b) => blockText(b, token))];
    if (id === P15.id) {
      // The approved answer, with P15's one sentence (the replacement is never vacuous: the mockup has the old line).
      expect(paragraphs[0]).toContain(P15.mockup);
      expect(rendered).toEqual([paragraphs[0].replace(P15.mockup, P15.build), ...paragraphs.slice(1)]);
      return;
    }
    expect(rendered).toEqual(paragraphs);
  });
});

/* Task Q2.15 (the consistency review's QAP-6): /safety's first question, open by default, broke at its hyphen on phones
   ("Is Kheelu OK for a 3-year-" over "old?"), where the product page's never does: the age in a question is written
   with non-breaking hyphens (U+2011), so it stays whole on its line. */
describe("task Q2.15: an age in a question never breaks at its hyphens (QAP-6)", () => {
  it("writes /safety's first question with non-breaking hyphens, as the product page's", () => {
    expect(faqs["age-three"].question).toBe("Is Kheelu OK for a 3\u2011year\u2011old?");
    expect(faqs["right-for-a-three-year-old"].question).toBe("Is Kheelu right for a 3\u2011year\u2011old?");
  });

  it("leaves no breaking hyphen in an age in any question", () => {
    const ages = Object.values(faqs).map((item) => plain(item.question, token)).filter((q) => /\d-year-old/.test(q));
    expect(ages).toEqual([]);
  });
});

describe("P15: the shared answer gives D033's remedy for a faulty Kheelu (deviation V6)", () => {
  const answer = () => plain(faqs[P15.id].answer, token);

  it("says “a replacement or a full refund”, as /refund does, and no longer “we replace it”", () => {
    expect(answer()).toContain(`Arrived faulty? ${P15.build}`);
    expect(answer()).not.toContain(P15.mockup);
  });

  it("changes only that sentence: every other word is the approved mockup's", () => {
    // The mockup's item by its approved question (task 8c.8 rewords the question, RETURNS_QUESTION; the answer stays).
    const doc = new DOMParser().parseFromString(readRepoFile("mockup/meet-kheelu.html"), "text/html");
    const item = Array.from(doc.querySelectorAll(".kh-faq__item")).find((el) => norm(el.querySelector(".kh-faq__q span")?.textContent) === RETURNS_QUESTION.mockup);
    expect(item).toBeDefined();
    expect(answer()).toBe(norm(item?.querySelector(".kh-faq__a > p")?.textContent).replace(P15.mockup, P15.build));
  });

  it("stays within 60 words in both modes (answer-length)", () => {
    expect(words(answer())).toBe(60);
    expect(words(plain(faqs[P15.id].answer, full))).toBe(60);
  });
});

describe("task 7.1b's copy fixes in the shared answers (deviations V18, V19)", () => {
  it("advise a grown-up nearby at 3 in the site's one wording, never “we advise” or “while they play”, on Home and /safety", () => {
    expect(plain(faqs["what-ages"].answer, token)).toContain(" It is not a toy for children under 3. If your child is 3, keep a grown-up nearby. ");
    expect(plain(faqs["age-three"].answer, token)).toContain(" and it is not a toy for children under 3. If your child is 3, keep a grown-up nearby. ");
    const detail = faqs["child-safety-groups"].detail.flatMap((b) => blockText(b, token));
    expect(detail.at(-1)).toBe("At 3: keep a grown-up nearby.");
    for (const id of ["what-ages", "age-three"] as const) expect(plain(faqs[id].answer, token), id).not.toMatch(/we advise|while they play/);
  });

  it("keep /safety's open answer at the copy page's 50 words less D089's two (aged 3+), 48, with the one wording (CMO copy review 7.1b, minor 1)", () => {
    expect(words(plain(faqs["age-three"].answer, token))).toBe(48);
  });

  it("say the refund reaches you within 7 working days of the return reaching us, as /refund does (D056 item 4)", () => {
    expect(plain(faqs["not-right-for-us"].answer, token)).toContain("Once it reaches us and qualifies for return, your refund reaches you within 7 working days.");
  });

  it("point /safety's open answer to the next question, where the answer is (CMO A M4)", () => {
    expect(plain(faqs["age-three"].answer, token)).toMatch(/Its advice in full, and our answer, are in the next question\.$/);
  });
});

/* Task 8b.1 (D058; the live team's code check of 12 October): the answers follow the code check. The approved mockups keep
   the withdrawn lines; the claim fixes above (CLAIM_FIXES) turn them into these, and the copy pages count the words. */
describe("task 8b.1's claim fixes in the shared answers (D058; deviations V26-V31)", () => {
  const all = () =>
    (Object.values(faqs) as FaqItem[]).flatMap((f) => [plain(f.answer, token), plain(f.answer, full), ...(f.detail ?? []).flatMap((b) => blockText(b, token))]);

  it("say none of the claims D058 withdraws: one-tap delete, the closed library, the age-graded layer (D113 lifts only \"with our own safety layer on top\")", () => {
    expect(all().filter((t) => /one tap|closed (?:content )?library|curated|age-graded|(?:(?<!with our own )|(?!safety layer on top\b))(?:(?<!with a )|(?!safety layer that helps keep conversations on track\b))safety layer|read or delete|servers in India/.test(t))).toEqual([]);
  });

  it("give the age answers' mechanism in the live team's words, at the copy pages' word counts", () => {
    const mechanism = "At setup, you enter your child’s age in the parent app. You can change it later. The AI model gets child-safety rules for that age, with our own safety layer on top.";
    for (const [id, n] of [["what-ages", 57], ["right-for-a-three-year-old", 58]] /* D089: "aged 3+" is two words shorter than "aged 3 to 7"; D113: "our own safety layer" is one word longer than "Google’s safety filters" */ as const) {
      expect(plain(faqs[id].answer, token).endsWith(`If your child is 3, keep a grown-up nearby. ${mechanism}`), id).toBe(true);
      expect(words(plain(faqs[id].answer, token)), id).toBe(n);
    }
    expect(plain(faqs["ai-toy-age"].answer, token)).toContain(
      "You enter your child’s age in the parent app, and Kheelu’s AI is given child-safety rules and that age on every conversation.",
    );
    expect(words(plain(faqs["ai-toy-age"].answer, token))).toBe(57); // D089: two words fewer
  });

  /* The "Replies" line without its pre-launch test sentence since task Q2.17: the founder ruled it not true (D066 item 6,
     G29; deviations.ts FOUNDER_ANSWERS.safety). "When it doesn’t know something, it says so." stays (D065 item 8). */
  it("read the first-week answer without “or delete” (42 words) and /safety's “Replies” line in the live words, without the pre-launch test", () => {
    expect(plain(faqs["after-the-first-week"].answer, token)).toMatch(/ You can read any conversation in the parent app\.$/);
    expect(words(plain(faqs["after-the-first-week"].answer, token))).toBe(42);
    const replies = faqs["child-safety-groups"].detail.flatMap((b) => blockText(b, token)).find((line) => line.startsWith("Replies:"));
    expect(replies).toBe(
      "Replies: its answers are generated by an AI model that is given child-safety rules and your child’s age, with our own safety layer on top. It can’t browse or search the web. When it doesn’t know something, it says so. You can read every conversation.",
    );
    expect(replies).not.toContain(PRE_LAUNCH_TEST.answer);
    for (const faq of Object.values(faqs)) expect(JSON.stringify(faq), faq.id).not.toMatch(/before launch|make it say/i);
  });
});

/* Task 8c.4 (D061; the CMO's review of the advisor's proposal, AP-30): Home's fourth question in the parent's own words,
   its answer unchanged; and the product page answers "Which languages does Kheelu speak?", which no question on Home or
   the product page answered, from facts.md's languages row: the named languages and the ceiling read from product.ts,
   switching mid-sentence as D017 approved it, in AI mode as film 6's caption says. Both depart from the frozen mockups
   (D046), so each is a deviation the founder signs at Gate B (D015): test/e2e/support/deviations.ts FAQ_FIXES. */
describe("task 8c.4: the FAQ wording and the languages answer (D061)", () => {
  const answer = () => plain(faqs.languages.answer, token);
  const names = product.languages.map((l) => l.name);
  const filmSix = films.find((f) => f.id === "a-story-in-two-languages")!;

  it("asks Home's fourth question in the parent's words (AP-30), in both offer modes", () => {
    expect(NOT_RIGHT_QUESTION).toEqual({ mockup: "What if it isn’t right for us?", build: "What if my child doesn’t like it?" });
    expect(plain(faqs["not-right-for-us"].question, token)).toBe(NOT_RIGHT_QUESTION.build);
    expect(plain(faqs["not-right-for-us"].question, full)).toBe(NOT_RIGHT_QUESTION.build);
  });

  it("keeps that question's answer word for word: the approved one, with V18's refund timing", () => {
    expect(plain(faqs["not-right-for-us"].answer, token)).toBe(
      "Return it within 7 days of delivery, no questions asked. Opened is fine: just send back everything that came in the box, undamaged. We arrange the pickup, free. Once it reaches us and qualifies for return, your refund reaches you within 7 working days. Until we dispatch it, everything you’ve paid is refundable in full.",
    );
  });

  it("answers which languages Kheelu speaks in the words FAQ_FIXES pins, the same in both offer modes", () => {
    expect(plain(faqs.languages.question, token)).toBe("Which languages does Kheelu speak?");
    expect(plain(faqs.languages.question, token)).toBe(LANGUAGES_FAQ.question);
    expect(answer()).toBe(LANGUAGES_FAQ.answer);
    expect(plain(faqs.languages.answer, full)).toBe(answer());
  });

  it("names every announced language and the ceiling as product.ts holds them, in their order", () => {
    expect(answer()).toContain(`up to ${product.languageCeiling} languages at launch, including ${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}.`);
    expect(names).toHaveLength(8);
  });

  it("types no language name and no ceiling in faqs.ts: they render from the languages source", () => {
    const source = readRepoFile("src/content/en-IN/faqs.ts");
    for (const name of names) expect(source, name).not.toMatch(new RegExp(`\\b${name}\\b`));
    expect(source).not.toMatch(/\bup to (?:10|ten)\b/i);
    expect(source).not.toContain(filmSix.chip);
  });

  it("says only facts.md's languages row: switching mid-sentence (D017), in AI mode as film 6's caption says, with that film named", () => {
    expect(filmSix.caption).toBe("In AI mode, Arha switches to English, and Khelu switches with her.");
    expect(answer()).toContain("In AI mode, it can switch between them mid-sentence: when your child changes language, Kheelu changes with them.");
    expect(answer()).toMatch(new RegExp(`You can watch it happen in the film “${filmSix.chip}”\\.$`));
    // No language the facts do not name (D058 item 7: not Marathi, not Punjabi), and no count but the ceiling.
    expect(answer()).not.toMatch(/Marathi|Punjabi|Gujarati|Malayalam|\b(?:eight|8|seven|7) (?:Indian )?languages\b/i);
  });

  it("is an answer-first block of 40-60 words that the banned-phrases guard passes", () => {
    expect(words(answer())).toBeGreaterThanOrEqual(40);
    expect(words(answer())).toBeLessThanOrEqual(60);
    expect(findBanned(`${plain(faqs.languages.question, token)}\n${answer()}`)).toEqual([]);
    expect(findBanned(plain(faqs["not-right-for-us"].question, token))).toEqual([]);
  });
});

/* Task 8c.8 (the CMO's review of wave 8c on the beta, m7 and m8; the main session's rulings, 2026-10-15): the product page
   asked "What if it isn’t right for us, or stops working?" while Home asks the parent's own fear (V41), so the two selling
   pages disagreed: the product page's question takes Home's words and keeps its second half, the answer unchanged; it
   renders on the page, in the FAQPage JSON-LD and in /llms.txt from this one item. And the languages answer named a film
   about 12,000 px above it that the reader could not reach from the answer: the film's name is now an in-page link to that
   film's tile in the strip (the tile carries the film's id), which the strip's island plays as a quote's "Watch the film"
   plays it; the words, and so the JSON-LD and /llms.txt, are unchanged. */
describe("task 8c.8: the product page's sixth question and the languages answer's film (CMO wave 8c m7, m8)", () => {
  const filmSix = films.find((f) => f.id === "a-story-in-two-languages")!;

  it("asks Home's question with the product page's second half, the answer unchanged, in both offer modes", () => {
    expect(RETURNS_QUESTION).toEqual({
      mockup: "What if it isn’t right for us, or stops working?",
      build: "What if my child doesn’t like it, or it stops working?",
    });
    expect(plain(faqs["returns-and-warranty"].question, token)).toBe(RETURNS_QUESTION.build);
    expect(plain(faqs["returns-and-warranty"].question, full)).toBe(RETURNS_QUESTION.build);
    expect(RETURNS_QUESTION.build.startsWith(NOT_RIGHT_QUESTION.build.replace(/\?$/, ","))).toBe(true);
  });

  it("links the film's name in the languages answer to that film's tile, the words unchanged", () => {
    expect(faqs.languages.answer).toContain(`[“${filmSix.chip}”](#${filmSix.id})`);
    expect(LANGUAGES_FAQ.film).toEqual({ name: `“${filmSix.chip}”`, href: `#${filmSix.id}` });
    expect(plain(faqs.languages.answer, token)).toBe(LANGUAGES_FAQ.answer);
  });
});

describe.each(Object.keys(FAQ_FIXES) as FaqFixesSlug[])("%s: task 8c.4's FAQ fixes (D061) as a parity deviation", (slug) => {
  const fixes = FAQ_FIXES[slug];
  /* The mockup as the page's earlier rules leave it: its page facts and copy fixes, then task 8b.1's claim fixes. */
  const base = withFacts(withFacts(mockupFold(slug, "main"), editsBeforeClaimFixes(slug)), CLAIM_FIXES[slug].edits);
  const once = (lines: readonly string[]) => [...new Set(lines)];

  it("lists exactly the sentences the edits change, against the mockup with the page's earlier rules applied", () => {
    expect(factSentences(base, fixes.edits)).toEqual({ missing: [...fixes.mockup], extra: [...fixes.build] });
    expect(fixes.build.length).toBeGreaterThan(0);
  });

  it("is one rule of the page, after task 8b.1's claim fixes, which excuses and accepts exactly those sentences and no other line", () => {
    const rules = TEXT_DEVIATIONS[slug] ?? [];
    const mine = rules.filter((r) => r.approvedBy === fixes.approvedBy);
    expect(mine).toHaveLength(1);
    expect(rules.indexOf(mine[0])).toBeGreaterThan(rules.findIndex((r) => r.approvedBy === CLAIM_FIXES[slug].approvedBy));
    expect(ruleReach(base, fixes.edits, mine[0])).toEqual({ excused: once(fixes.mockup), accepted: once(fixes.build) });
    expect(mine[0].jsOff).toBeUndefined();
  });

  it("hides for the pixels the blocks it lists, in VISUAL_HIDDEN in its order, each found once on its side and holding a sentence its edits change", () => {
    expect(hiddenProblems(base, fixes)).toEqual([]);
    const rules = (VISUAL_HIDDEN[slug] ?? []).filter((r) => r.approvedBy === fixes.approvedBy);
    const sel = (side: string) => rules.filter((r) => r.side === side).map((r) => r.selector);
    expect(sel("mockup")).toEqual([...fixes.hidden.both, ...fixes.hidden.mockup]);
    expect(sel("build")).toEqual([...fixes.hidden.both, ...fixes.hidden.build]);
  });

  /* D061 lists the FAQ wording among the main session's rulings, each signed as a deviation row for the founder's
   * information; the founder signs the rows at Gate B (D015). The row numbers are the main session's to assign. */
  it("names its deviations.md row, the main session's D061 ruling (AP-30), the founder's Gate B signature and this task", () => {
    expect(fixes.approvedBy).toMatch(
      /^deviations\.md V\d+ \(the main session's D061 ruling \(AP-30\), for the founder's signature at Gate B \(D015\), 2026-10-15; .*task 8c\.4(?:; amended by task 8c\.8 \(CMO wave 8c review m\d+(?:, m\d+)*\))?\)$/,
    );
  });
});

/* Task Q2.9 (the selling update, D064, D065; the D2C plan v2 §2 fold 10, with the CMO's m1 and m2): Home's eight
   questions, decision questions first. "What is Kheelu?" is the built answer-first lead of the old fold 4 under a new id;
   "Isn’t this just screen time in disguise?" is new; the price answer is rewritten without GST, the MRP, "first 500" or
   the balance's amount (D065 items 3-4), and without the refund sentence question 2 and the trust line carry (m2). The
   other five are built, unchanged. Every amount a token, every policy number from policies.ts. */
describe("Home's questions (task Q2.9; the D2C plan v2 §2 fold 10)", () => {
  const PLAN = {
    "what-is-kheelu": {
      question: "What is Kheelu?",
      answer:
        "Kheelu by Kheelona is a screen-free plush rabbit that talks with children aged 3+. It answers your child, then asks a question back. It has AI mode for open conversation on home Wi‑Fi, and Story mode for stories, poems and jingles with no Wi‑Fi needed.",
    },
    "screen-time-in-disguise": {
      question: "Isn’t this just screen time in disguise?",
      answer:
        "No. There’s no screen to watch: your child talks, listens and does the thinking. Each Kheelu has a daily limit on how long it talks, and in the parent app you can see how long your child talked each day.",
    },
  } as const;

  it("lists the eight in the plan's order, the new two right after the price question in faqs.ts", () => {
    expect(PAGES.home).toHaveLength(8);
    const ids = Object.keys(faqs);
    expect(ids.slice(ids.indexOf("price-and-advance"), ids.indexOf("price-and-advance") + 3)).toEqual([
      "price-and-advance",
      "what-is-kheelu",
      "screen-time-in-disguise",
    ]);
  });

  it.each(Object.entries(PLAN))("asks and answers %s in the plan's words, the same in both modes", (id, { question, answer }) => {
    const item: FaqItem = faqs[id as FaqId];
    for (const offer of [token, full]) {
      expect(plain(item.question, offer)).toBe(question);
      expect(plain(item.answer, offer)).toBe(answer);
    }
  });

  it("answers the price question in the plan's token words: the total first, the refundable advance, no GST, MRP, cap or balance amount", () => {
    expect(plain(faqs["price-and-advance"].question, token)).toBe("How much is Kheelu, and how does the advance work?");
    expect(plain(faqs["price-and-advance"].answer, token)).toBe(
      "Kheelu is ₹4,999 in total, with delivery anywhere in India included. A refundable ₹499 reserves yours today, and the rest is due before delivery, by a payment link we send you. You can pay by UPI, card or net banking.",
    );
    for (const offer of [token, full]) {
      expect(plain(faqs["price-and-advance"].answer, offer)).not.toMatch(/GST|MRP|first 500|₹4,500|refundable in full/);
    }
  });

  it("keeps the other five built answers word for word (the age and refund ones as their own tests hold them)", () => {
    expect(PAGES.home.filter((id) => !(id in PLAN) && id !== "price-and-advance")).toEqual(["not-right-for-us", "think-less", "what-ages", "when-arrive", "same-as-lumi"]);
    expect(plain(faqs["think-less"].answer, token)).toContain("when it doesn’t know something, it says so instead of guessing.");
  });

  it("is an answer-first block of 40-60 words each (the eight of Home's FAQPage), and passes the claims guard", () => {
    for (const id of PAGES.home) {
      for (const offer of [token, full]) {
        const n = words(plain(faqs[id].answer, offer));
        expect(n, `${id} ${offer.mode}`).toBeGreaterThanOrEqual(40);
        expect(n, `${id} ${offer.mode}`).toBeLessThanOrEqual(60);
        expect(findBanned(`${plain(faqs[id].question, offer)}\n${plain(faqs[id].answer, offer)}`), `${id} ${offer.mode}`).toEqual([]);
      }
    }
    // The plan counts 58 and 40; this file's counter (the answer-length guard's) read the plan's "3 to 7" as three words, so 59,
    // and reads D089's "3+" (13 Dec 2026) as one, so 57; D112 (24 Dec 2026) took Bluetooth mode out of the answer, so 45.
    expect(words(plain(faqs["what-is-kheelu"].answer, token))).toBe(45);
    expect(words(plain(faqs["screen-time-in-disguise"].answer, token))).toBe(40);
  });

  it("never says a parent sets the daily limit (D065 item 5)", () => {
    expect(plain(faqs["screen-time-in-disguise"].answer, token)).not.toMatch(/\byou (?:can )?set\b.*limit|limit you set/i);
  });
});

/* Task Q2.10 (the selling update on the product page; the D2C plan v2 §3 fold 11, the CMO's M5; D065 items 3, 4 and 6):
   the price question's answer leads with the total and says no "incl. GST", no balance amount, no first 500 and no
   invoice (GST and the breakdown only at checkout); "When does delivery start?" leaves the page (the offer card and the
   trust line carry the date) and faqs.ts; and the page asks "Will Kheelona+ charge me after the 6 months?", in the
   founder's words for G30, after the first-week question. The words are the plan's, exactly (SELLING_UPDATE holds the
   same literals for the text pass). */
describe("task Q2.10: the product page's price answer and the Kheelona+ question (the D2C plan v2 §3 fold 11)", () => {
  it("answers the price question with the total, the advance and when the rest is due, in the plan's words", () => {
    expect(plain(faqs["cost-and-advance"].question, token)).toBe("What does Kheelu cost, and what is the advance for?");
    expect(plain(faqs["cost-and-advance"].answer, token)).toBe(PRODUCT_PRICE_ANSWER.build);
    expect(PRODUCT_PRICE_ANSWER.build).toBe(
      "Kheelu is ₹4,999 in total, with delivery anywhere in India included. The ₹499 is a refundable advance that reserves yours; the rest is due before delivery. Pay by UPI, card or net banking, with no payment fees.",
    );
  });

  it("says no GST, no balance amount, no first 500 and no invoice in either mode, and leads with the total (D028)", () => {
    for (const offer of [token, full]) {
      const answer = plain(faqs["cost-and-advance"].answer, offer);
      expect(answer).not.toMatch(/GST|invoice|first 500|₹4,500|remaining/);
      expect(answer.match(/₹[\d,]+/)?.[0]).toBe(offer.prices.headline);
    }
    expect(faqs["cost-and-advance"].answer.token).not.toContain("{price:balance}");
  });

  it("asks whether Kheelona+ charges after the 6 months, answered in the founder's words, the same in both modes", () => {
    expect(faqs["after-six-months"].id).toBe("after-six-months");
    expect(plain(faqs["after-six-months"].question, token)).toBe(AFTER_SIX_MONTHS.question);
    expect(plain(faqs["after-six-months"].answer, token)).toBe(AFTER_SIX_MONTHS.answer);
    expect(plain(faqs["after-six-months"].answer, full)).toBe(AFTER_SIX_MONTHS.answer);
    expect(AFTER_SIX_MONTHS.answer.endsWith("Nothing renews without you.")).toBe(true);
  });

  it("drops \"When does delivery start?\": no page lists it, so faqs.ts holds it no more", () => {
    expect(Object.keys(faqs)).not.toContain("delivery-start");
  });

  it("passes the claims guard on the new words", () => {
    for (const offer of [token, full]) {
      for (const id of ["cost-and-advance", "after-six-months"] as const) {
        expect(findBanned(`${plain(faqs[id].question, offer)}\n${plain(faqs[id].answer, offer)}`), id).toEqual([]);
      }
    }
  });
});

describe("full mode (copy pages)", () => {
  /* Home's full-mode price answer since task Q2.9 (the D2C plan v2 §2 fold 10; D065 item 3: no GST on a selling page). */
  const homeFull =
    "Kheelu is ₹7,999 in total, paid in full when you order, with delivery anywhere in India included. You can pay by UPI, card or net banking. Lot 1 arrives before 21 February 2027. If it isn’t right for your family, you can return it within 7 days of delivery, no questions asked.";

  it("Home's price question becomes home.md's full-mode answer", () => {
    expect(plain(faqs["price-and-advance"].question, full)).toBe("How much is Kheelu?");
    expect(plain(faqs["price-and-advance"].answer, full)).toBe(homeFull);
  });

  it("the product page's price question becomes meet-kheelu.md's full-mode answer", () => {
    expect(plain(faqs["cost-and-advance"].question, full)).toBe("What does Kheelu cost?");
    // The D2C plan v2 §3 fold 11 (task Q2.10; D065 items 3-4): the total, no GST and no invoice line on a selling page.
    expect(plain(faqs["cost-and-advance"].answer, full)).toBe(
      "Kheelu is ₹7,999 in total, paid in full when you order, with delivery anywhere in India included. Pay by UPI, card or net banking, with no payment fees. Lot 1 arrives before 21 February 2027.",
    );
  });

  /* `how-much` keeps the full-mode answer Home had until task Q2.9, GST and all: /pricing.md and /llms.txt read it, and
     machine files may keep "incl. GST" (task Q2.8: they are not selling pages). The guide takes Home's answer (task Q2.12;
     Home's entry itself since task Q2.13). */
  it("/pricing.md's price answer (the guide's until task Q2.12) becomes Home's full-mode answer", () => {
    expect(plain(faqs["how-much"].question, full)).toBe("How much is Kheelu?");
    expect(plain(faqs["how-much"].answer, full)).toBe(
      "Kheelu is ₹7,999 (incl. GST), paid in full when you order, with delivery anywhere in India included. You can pay by UPI, card or net banking, and you get a GST invoice. Lot 1 arrives before 21 February 2027. If it isn’t right for your family, you can return it within 7 days of delivery, no questions asked.",
    );
    expect(homeFull).toBe(
      plain(faqs["how-much"].answer, full).replace(" (incl. GST)", " in total").replace(", and you get a GST invoice", ""),
    );
  });

  /* The D2C plan v2 §2 fold 10 question 3, which the guide takes since task Q2.13 by its id (§6 fold 5 names
     `price-and-advance`): the guide's own copy of it, `price-in-total` (task Q2.12), said the same words and left. */
  it("the guide's price question is Home's entry, so no second copy of its words stays in faqs.ts", () => {
    expect(PAGES["ai-toys-for-kids-in-india"].at(-1)).toBe("price-and-advance");
    expect(Object.keys(faqs)).not.toContain("price-in-total");
    const words = (id: FaqId, offer: Offer) => `${plain(faqs[id].question, offer)}\n${plain(faqs[id].answer, offer)}`;
    for (const offer of [token, full]) {
      const same = (Object.keys(faqs) as FaqId[]).filter((id) => words(id, offer) === words("price-and-advance", offer));
      expect(same, offer.mode).toEqual(["price-and-advance"]);
    }
  });

  it("the store's first answer pays the whole price; its delivery answer drops the balance sentence", () => {
    expect(plain(faqs["paying-today"].answer, full)).toBe(
      "The whole price: ₹7,999 (incl. GST), with delivery anywhere in India included. There is nothing more to pay before dispatch: no balance link, and nothing charged automatically. Until we dispatch your Khelu, all of it is refundable.",
    );
    expect(plain(faqs["store-arrival"].answer, full)).toBe(
      plain(faqs["store-arrival"].answer, token).replace(" A reserved Khelu is dispatched once the balance is paid.", ""),
    );
  });

  it("changes only the five price-bearing items; every other item reads the same in both modes", () => {
    const variant = Object.values(faqs)
      .filter((f) => isModeVariant(f.question) || isModeVariant(f.answer))
      .map((f) => f.id)
      .sort();
    expect(variant).toEqual(["cost-and-advance", "how-much", "paying-today", "price-and-advance", "store-arrival"]);
  });

  it("never mentions the advance, the balance or the cap in a full-mode answer", () => {
    for (const id of ["cost-and-advance", "how-much", "paying-today", "price-and-advance", "store-arrival"] as const) {
      const text = plain(faqs[id].answer, full);
      expect(text, id).not.toMatch(/₹499|₹4,500|advance|first 500|reserve/);
    }
  });
});

describe("answer lengths (architecture §9.5; the answer-length guard skips mode variants)", () => {
  /* The product page's two decision answers (task Q2.10) are approved short, in the D2C plan v2 §3 fold 11's words
     (checked by the claims guard and the CMO): the price answer leaves the refund to the trust line beside it (CMO m2),
     and what keeps working after the 6 months of Kheelona+ is not confirmed yet (F7). Main-session ruling at the wave
     q2b merge, 2026-10-15; the founder signs the copy at Gate B (D015). */
  it("keeps every token-mode answer at 40-60 words, apart from the product page's two approved short answers", () => {
    const out = Object.values(faqs)
      .map((f) => [f.id, words(plain(f.answer, token))] as const)
      .filter(([, n]) => n < 40 || n > 60);
    expect(out).toEqual([
      ["cost-and-advance", 37],
      ["after-six-months", 31],
    ]);
  });

  it("keeps every full-mode answer at 40-60 words, apart from the store's approved 37-word answer and the product page's two", () => {
    const out = Object.values(faqs)
      .map((f) => [f.id, words(plain(f.answer, full))] as const)
      .filter(([, n]) => n < 40 || n > 60);
    /* store.md fold 5, "Full mode": "What am I paying today?" is approved at 37 words (the store's
       answers are "each under 60 words"; the store is noindex, so no FAQPage reads it). */
    /* "cost-and-advance" carries {delivery} in full mode: two words longer since D068, one more since D082
       ("Lot 1 deliveries will start soon") and one more since D111 ("Lot 1 arrives before 21 February 2027"). */
    expect(out).toEqual([
      ["cost-and-advance", 35],
      ["after-six-months", 31],
      ["paying-today", 37],
    ]);
  });
});

describe("money", () => {
  it("never types a rupee amount: every amount is a {price:…} token", () => {
    expect(JSON.stringify(faqs)).not.toContain("₹");
  });
});
