import postcss from "postcss";
import { describe, expect, it } from "vitest";
import { readRepoFile } from "./e2e/support/repo";

/**
 * K-272 (D081, round 3 of 12 December): the store page scrolled sideways at 320 px (an iPhone with Display Zoom): the document was
 * 355 px wide, and every phone-step field ran 40 to 355. The cause was the form's grid, not the card: `.ks-rd .ks-form` was `display:
 * grid` with the implicit `auto` track, whose minimum is its items' min-content, and a text input's min-content is its intrinsic
 * width (about 315 px with this padding and letter spacing). The fix is one track that may shrink (`minmax(0, 1fr)`) and `min-width:
 * 0` on the fields. Playwright is not in CI, so this holds the rules; the measurement (scrollWidth equal to clientWidth at 320, 360,
 * 390 and 414) is the evidence kit's overflow script, and test/e2e/no-sideways.spec.ts when the store is served. The films rail also
 * keeps a sideways swipe at its end from handing the bounce to the page (`overscroll-behavior-x: contain`, as the site's rail has).
 */

const css = postcss.parse(readRepoFile("src/components/sections/store/StoreRedesign/store-redesign.css"));

/** The declarations of every top-level rule whose selector is exactly `selector`. */
function declared(selector: string): Record<string, string> {
  const out: Record<string, string> = {};
  css.walkRules((rule) => {
    if (rule.parent?.type !== "root" || rule.selector !== selector) return;
    rule.walkDecls((decl) => {
      out[decl.prop] = decl.value;
    });
  });
  return out;
}

/** The declarations of every rule with exactly this selector inside the given media query. */
function declaredIn(media: string, selector: string): Record<string, string> {
  const out: Record<string, string> = {};
  css.walkAtRules("media", (at) => {
    if (at.params !== media) return;
    at.walkRules((rule) => {
      if (rule.selector !== selector) return;
      rule.walkDecls((decl) => {
        out[decl.prop] = decl.value;
      });
    });
  });
  return out;
}

describe("the product card keeps its children inside it from 900 px (K-272 round 3: they stuck out 30 to 60 px at 900 to 1279)", () => {
  it("its single column may shrink: minmax(0, 1fr), never a bare 1fr whose minimum is the picture's width", () => {
    expect(declaredIn("(min-width: 900px)", ".ks-rd-prod")["grid-template-columns"]).toBe("minmax(0, 1fr)");
  });

  it("and every child may shrink below its content's width", () => {
    expect(declared(".ks-rd-prod > *")["min-width"]).toBe("0");
  });
});

describe("a two-column row of fields keeps each input its own height", () => {
  it("the rows align to the top, so the name input does not stretch beside the email's hint", () => {
    expect(declared(".ks-rd-grid2, .ks-rd-grid3")["align-items"]).toBe("start");
  });
});

describe("the store's forms cannot be wider than the card", () => {
  it("the form is one shrinkable track, so a field's intrinsic width never sets the page's width", () => {
    expect(declared(".ks-rd .ks-form")).toMatchObject({ display: "grid", "grid-template-columns": "minmax(0, 1fr)" });
  });

  it("the fields and their inputs may shrink below their intrinsic width", () => {
    expect(declared(".ks-rd .kh-field")["min-width"]).toBe("0");
    expect(declared(".ks-rd .kh-field__input")["min-width"]).toBe("0");
    expect(declared(".ks-rd-co")["min-width"]).toBe("0");
  });

  it("no blanket overflow-x on the page or the body hides a wider box", () => {
    const offenders: string[] = [];
    css.walkDecls(/^overflow(-x)?$/, (decl) => {
      const selector = (decl.parent as postcss.Rule).selector ?? "";
      // `html.reels-open` is the film viewer's scroll lock while it is open, not a cover for a wide box.
      if (/^(html|body|:root)\b/.test(selector) && !/\.reels-open/.test(selector)) offenders.push(`${selector} { ${decl.prop}: ${decl.value} }`);
    });
    expect(offenders).toEqual([]);
  });

  it("the films rail keeps its sideways swipe from handing the bounce to the page", () => {
    expect(declared(".ks-rd-rail")["overscroll-behavior-x"]).toBe("contain");
  });
});
