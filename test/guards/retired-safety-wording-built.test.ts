import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { ROOT, listFiles } from "../e2e/support/repo";
import { findBanned } from "./banned-phrases.data";

/* retired-safety-wording-built (D113, 26 Dec 2026; the founder confirmed that Khelu runs on Kheelona's own voice system
 * with its own safety layer).
 *
 * "Google's safety filters on top" is the wording D058 gave the safety line; D113 replaced it with "our own safety layer
 * on top". The old words are refused on the BUILT output only, not in banned-phrases.data.ts: findBanned also reads every
 * dashboard post in the journal sync, and a post still holds the old words until the exact-text rules in
 * redesign/pages/_shell/facts.json rewrite them at build time, so a ban there would stop every production build.
 *
 * Read here: every built page, the articles under /stories/<slug>/ included (the facts rules rewrite them), the 404 page,
 * llms.txt and pricing.md, as raw HTML or text, so the JSON-LD and the FAQPage copies count too. The sources under
 * redesign/pages/ are not built output: a post's source page is generated from the dashboard's text and may still carry
 * the old words, which the build rewrites. */

/** The retired phrase, with either apostrophe (a curly one in pages, a straight one in llms.txt and pricing.md) or an
 *  HTML-escaped one. */
export const RETIRED_SAFETY_WORDS: readonly RegExp[] = [/Google(?:['’]|&#0?39;|&rsquo;|&apos;)s\s+safety\s+filters?/i];

/** The retired safety words a text contains. */
export function retiredIn(text: string): string[] {
  return RETIRED_SAFETY_WORDS.filter((re) => re.test(text)).map((re) => re.source);
}

const BUILT = listFiles([
  "redesign/index.html",
  "redesign/404.html",
  "redesign/llms.txt",
  "redesign/pricing.md",
  "redesign/**/index.html",
]).filter((p) => !p.startsWith("redesign/pages/"));

describe("the retired wording, as the site printed it", () => {
  it.each([
    "The AI model gets child-safety rules for that age, with Google’s safety filters on top.",
    "The AI model gets child-safety rules for that age, with Google's safety filters on top.",
    "The model is given child-safety rules and your child’s age on every conversation, with Google&#39;s safety filters on top.",
    "<li>Every reply comes from an AI model given child-safety rules, with Google&rsquo;s safety filters on top.</li>",
    "with Google’s\nsafety filters on top",
  ])("is red on “%s”", (line) => {
    expect(retiredIn(line)).toEqual([RETIRED_SAFETY_WORDS[0].source]);
  });

  it.each([
    "The AI model gets child-safety rules for that age, with our own safety layer on top.",
    "Khelu’s replies come from an AI model given child-safety rules and the age you enter in the parent app, with our own safety layer on top.",
    "Khelu uses our own voice layer, crafted for children, with a safety layer that helps keep conversations on track.",
    "Google’s Gemini is one of the companies that run Khelu and the parent app for us.",
    "We back up to Google Cloud.",
  ])("passes “%s”", (line) => {
    expect(retiredIn(line)).toEqual([]);
  });

  it("is the guard's own wording that decides which safety-layer lines pass (banned-phrases.data.ts, D113)", () => {
    expect(findBanned("The AI model gets child-safety rules for that age, with our own safety layer on top.")).toEqual([]);
    expect(findBanned("Khelu uses our own voice layer, crafted for children, with a safety layer that helps keep conversations on track.")).toEqual([]);
    expect(findBanned("Khelu has a safety layer.").map((h) => h.id)).toEqual(["safety-layer"]);
  });
});

describe("the built pages, the articles, llms.txt and pricing.md print no retired safety wording", () => {
  it("reads the home page, the product page, /safety, /privacy, /terms, /setup, the pillar, an article, llms.txt and pricing.md", () => {
    for (const path of [
      "redesign/index.html",
      "redesign/products/khelu/index.html",
      "redesign/safety/index.html",
      "redesign/privacy/index.html",
      "redesign/terms/index.html",
      "redesign/setup/index.html",
      "redesign/ai-toys-for-kids-in-india/index.html",
      "redesign/stories/what-to-look-for-in-a-safe-ai-toy/index.html",
      "redesign/stories/should-kids-use-ai/index.html",
      "redesign/stories/questions-parents-ask-about-ai-toys/index.html",
      "redesign/llms.txt",
      "redesign/pricing.md",
    ]) {
      expect(BUILT, path).toContain(path);
    }
    expect(BUILT.some((p) => p.startsWith("redesign/pages/"))).toBe(false);
  });

  it.each(BUILT)("%s", (path) => {
    expect(retiredIn(readFileSync(join(ROOT, path), "utf8")), path).toEqual([]);
  });
});
