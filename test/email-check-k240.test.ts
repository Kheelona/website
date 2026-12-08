import { describe, expect, it } from "vitest";
import { hasErrors, normaliseEmail, validateContact, type ContactInput } from "@/features/preorder/lib/validate";

/* D078 (K-240): the store form's email check cleans what a phone adds (an invisible character from a paste, a space the
   keyboard put next to the @ or a dot, a full stop at the end) and, when it still has to refuse, says what to fix instead
   of one line that reads as if the field were empty. `looksLikeEmail` and its regex are unchanged, so the server accepts
   exactly what it accepted before. These assertions live here because the frozen validate.test.ts takes literal-only
   patches. Every expectation is a literal written from output/2026-W47/engineering/K240-spec.md, never computed by the
   code under test. Invisible characters are written as \u escapes so the source shows what they are. */

const EMPTY = "We need an email address, so we can send your confirmation.";
const SPACE = "Please remove the space from your email address.";
const ONE_AT = "An email address has one @ in it, like name@gmail.com.";
const CHECK = "Please check your email address. It should look like name@gmail.com.";

const good: ContactInput = {
  parentName: "Priya Menon",
  phone: "9187546483",
  email: "priya@example.com",
  childAge: "3",
  accepted: true,
};

/** The email error `validateContact` gives a value, as the form runs it: the value is normalised first. */
const formError = (raw: string) => validateContact({ ...good, email: normaliseEmail(raw) }).email;
/** The same, as the server runs it: `str(...).trim().toLowerCase()`, then `validateContact`. */
const serverError = (value: string) => validateContact({ ...good, email: value.trim().toLowerCase() }).email;

/** Raw value, then the value that is sent, stored and handed to Razorpay. */
const ACCEPTED: ReadonlyArray<readonly [string, string, string]> = [
  ["leading and trailing spaces", "  priya@example.com ", "priya@example.com"],
  ["a zero-width space in front (ZWSP, a paste)", "\u200Bpriya@example.com", "priya@example.com"],
  ["left-to-right embedding and pop (U+202A, U+202C)", "\u202Apriya@example.com\u202C", "priya@example.com"],
  ["a byte order mark (BOM, U+FEFF)", "\uFEFFpriya@example.com", "priya@example.com"],
  ["a space before the @ (autocorrect)", "priya @example.com", "priya@example.com"],
  ["a space after the @", "priya@ example.com", "priya@example.com"],
  ["a space after the dot", "priya@example. com", "priya@example.com"],
  ["a space before a dot", "priya@example .co.in", "priya@example.co.in"],
  ["a full stop at the end (double-space shortcut)", "priya@example.com.", "priya@example.com"],
  ["capital letters", "Priya@Example.COM", "priya@example.com"],
  ["a + tag and a two-part domain", "priya+khelu@mail.co.in", "priya+khelu@mail.co.in"],
  ["hyphen, underscore, digit and a subdomain", "priya-menon_2@sub.my-domain.in", "priya-menon_2@sub.my-domain.in"],
  // more of the same family
  ["a soft hyphen (U+00AD)", "priya\u00AD@example.com", "priya@example.com"],
  ["a Mongolian vowel separator (U+180E)", "priya@exam\u180Eple.com", "priya@example.com"],
  ["a zero-width joiner and a left-to-right mark in a paste", "priya@example.com\u200D\u200E", "priya@example.com"],
  ["a word joiner and an invisible plus (U+2060, U+2064)", "\u2060priya@example\u2064.com", "priya@example.com"],
  ["isolate marks (U+2066, U+2069)", "\u2066priya@example.com\u2069", "priya@example.com"],
  ["a right-to-left override (U+202E)", "\u202Epriya@example.com", "priya@example.com"],
  ["a no-break space and an ideographic space around it", "\u00A0priya@example.com\u3000", "priya@example.com"],
  ["a no-break space next to the @", "priya\u00A0@\u00A0example.com", "priya@example.com"],
  ["several full stops at the end", "priya@example.com...", "priya@example.com"],
  ["a space and then a full stop at the end", "priya@example.com .", "priya@example.com"],
  ["spaces on both sides of a dot", "priya@example . co . in", "priya@example.co.in"],
  ["an invisible character beside a space beside the @", "priya \u200B@example.com", "priya@example.com"],
  ["everything at once", "  \u200BPriya @ Example . COM . ", "priya@example.com"],
];

/** Refused: raw value, the exact message the parent sees, and why (for a failing test's name). */
const REFUSED: ReadonlyArray<readonly [string, string, string]> = [
  ["", EMPTY, "empty"],
  ["   ", EMPTY, "spaces only"],
  ["priya menon@example.com", SPACE, "a space inside the name"],
  ["priya@exa mple.com", SPACE, "a space inside the domain"],
  ["priya menon@@example.com", SPACE, "a space AND two @ (the space is said first)"],
  ["priya.example.com", ONE_AT, "no @"],
  ["priya@@example.com", ONE_AT, "two @ in a row"],
  ["priya@a@example.com", ONE_AT, "two @ apart"],
  ["@@", ONE_AT, "only @ signs"],
  ["priya@example", CHECK, "no dot after the @"],
  ["priya@example..com", CHECK, "two dots in a row"],
  ["@example.com", CHECK, "nothing before the @"],
  ["priya@.com", CHECK, "nothing between the @ and the dot"],
  ["\u200B@example.com", CHECK, "only an invisible character before the @"],
  ["priya@", CHECK, "nothing after the @"],
  [".priya@example", CHECK, "a leading dot and no dot in the domain"],
];

describe("normaliseEmail", () => {
  it.each(ACCEPTED)("cleans %s", (_label, raw, expected) => {
    expect(normaliseEmail(raw)).toBe(expected);
  });

  it("returns an empty string for an empty or blank value, and for one made only of invisible characters and dots", () => {
    for (const raw of ["", " ", "   ", "\u200B", "\uFEFF\u200B\u202A", "...", " . . "]) {
      expect(normaliseEmail(raw), JSON.stringify(raw)).toBe("");
    }
  });

  it("is idempotent: a cleaned value is left alone", () => {
    const everything = [...ACCEPTED.map(([, raw]) => raw), ...REFUSED.map(([raw]) => raw)];
    for (const raw of everything) {
      const once = normaliseEmail(raw);
      expect(normaliseEmail(once), JSON.stringify(raw)).toBe(once);
    }
  });

  it("leaves nothing the server's own trim().toLowerCase() would change (so the server stores exactly what was checked)", () => {
    for (const [, raw] of ACCEPTED) {
      const once = normaliseEmail(raw);
      expect(once.trim().toLowerCase(), JSON.stringify(raw)).toBe(once);
    }
  });

  it("keeps the characters of a real address: case folds, everything else stays", () => {
    // Lower-casing is what the route has always done; a non-ASCII name and a dot or plus inside the name are left alone.
    expect(normaliseEmail("Priya.Menon+Khelu@Mail.Example.IN")).toBe("priya.menon+khelu@mail.example.in");
    expect(normaliseEmail("o'brien@example.com")).toBe("o'brien@example.com");
    expect(normaliseEmail("p\u0930\u093F\u092F\u093E@example.com")).toBe("p\u0930\u093F\u092F\u093E@example.com");
  });

  it("never throws and always returns a string, for any mix of the characters it handles", () => {
    // A deterministic walk over the pieces a phone adds, so the properties below hold for far more than the tables.
    const pieces = ["priya", "Menon", "@", ".", " ", "  ", "\u00A0", "\u3000", "\u200B", "\u200D", "\u202E", "\uFEFF", "\u00AD", "+", "-", "_", "com", "co", "in", "1"];
    let seed = 24;
    const next = () => (seed = (seed * 1664525 + 1013904223) % 4294967296);
    for (let i = 0; i < 2000; i += 1) {
      let raw = "";
      for (let k = 0, n = 1 + (next() % 9); k < n; k += 1) raw += pieces[next() % pieces.length];
      const once = normaliseEmail(raw);
      expect(typeof once).toBe("string");
      expect(normaliseEmail(once), JSON.stringify(raw)).toBe(once);
      expect(once, JSON.stringify(raw)).toBe(once.trim().toLowerCase());
      expect(once, JSON.stringify(raw)).not.toMatch(/[\u00AD\u180E\u200B-\u200F\u202A-\u202E\u2060-\u2064\u2066-\u2069\uFEFF]/);
      expect(once, JSON.stringify(raw)).not.toMatch(/\s[@.]|[@.]\s|\.$/);
    }
  });
});

describe("validateContact, the email field (what the form does: normalise, then check)", () => {
  it.each(ACCEPTED)("accepts %s", (_label, raw) => {
    expect(formError(raw)).toBeUndefined();
    expect(hasErrors(validateContact({ ...good, email: normaliseEmail(raw) }))).toBe(false);
  });

  it.each(REFUSED)("refuses %j with the exact line for its reason (%s)", (raw, message) => {
    expect(formError(raw)).toBe(message);
  });

  it("reports only the email field for a good contact with a bad email", () => {
    expect(Object.keys(validateContact({ ...good, email: "priya@example" }))).toEqual(["email"]);
  });
});

describe("validateContact, the email field when the value arrives as it is (the server, which does not normalise)", () => {
  it("gives the same line for the same reason, so a request made without the form is told the same thing", () => {
    // These values have no invisible character, no padding and no capitals, so the server's own trim().toLowerCase() leaves them as they are.
    const plain = REFUSED.filter(([raw]) => raw === raw.trim().toLowerCase() && !/[\u200B-\u200F\uFEFF]/.test(raw));
    expect(plain.length).toBeGreaterThanOrEqual(12);
    for (const [raw, message] of plain) {
      expect(serverError(raw), JSON.stringify(raw)).toBe(message);
    }
  });

  it("still refuses a trailing dot and an inside space the way it always did (the server is unchanged: only the form cleans them)", () => {
    expect(serverError("priya@example.com.")).toBe(CHECK);
    expect(serverError("priya @example.com")).toBe(SPACE);
    expect(serverError("priya@example. com")).toBe(SPACE);
  });

  it("an empty value after the server's trim gets the unchanged empty line", () => {
    expect(serverError("")).toBe(EMPTY);
    expect(serverError("   ")).toBe(EMPTY);
    expect(serverError("\u00A0\u3000")).toBe(EMPTY);
  });
});

describe("the server's pipeline agrees with the form's, for every accepted case", () => {
  it.each(ACCEPTED)("%s", (_label, raw, expected) => {
    // The route does str(...).trim().toLowerCase() and then validateContact: on the form's value that is the identity.
    const sent = normaliseEmail(raw);
    expect(sent.trim().toLowerCase()).toBe(expected);
    expect(validateContact({ ...good, email: sent.trim().toLowerCase() }).email).toBeUndefined();
  });
});

/** Every shape the OLD check accepted: `/^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/` on the trimmed value. */
const OLD_REGEX = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/;
const OLD_ACCEPTED = [
  "a@b.co",
  "x@y.z",
  "priya@example.com",
  "PRIYA@EXAMPLE.COM",
  "priya.menon@example.com",
  "priya+khelu@mail.co.in",
  "priya-menon_2@sub.my-domain.in",
  "p@q.r.s.t",
  "a@1.2",
  "o'brien@example.com",
  "a!b#c$d%e&f*g=h?i^j{k|l}m~n@example.com",
  "first.last@dept.example.co.uk",
  "12345@example.com",
  "p\u0930\u093F\u092F\u093E@example.com",
  "priya@b\u00FCcher.de",
  "  priya@example.com  ",
  "\u00A0priya@example.com\u00A0",
  "priya@example.com\n",
  "a@b.c-d",
  "a@-b.com",
];

describe("every value the old check accepted is still accepted", () => {
  it("the list really is accepted by the old regex (the test's own premise)", () => {
    for (const value of OLD_ACCEPTED) expect(OLD_REGEX.test(value.trim()), JSON.stringify(value)).toBe(true);
  });

  it.each(OLD_ACCEPTED)("%j: accepted as the server gets it, and accepted after the form cleans it", (value) => {
    expect(serverError(value), "server, unchanged").toBeUndefined();
    expect(formError(value), "form").toBeUndefined();
  });

  it("a cleaned value is the same address, only without the padding, the capitals and the invisible characters", () => {
    for (const value of OLD_ACCEPTED) {
      expect(normaliseEmail(value), JSON.stringify(value)).toBe(value.trim().toLowerCase());
    }
  });
});
