import postcss from "postcss";
import { describe, expect, it } from "vitest";
import { readRepoFile } from "./e2e/support/repo";

/**
 * K-272 round 5 (D081; the founder: "your order details as well is way too big", 12 December 2026): below 900 px the done screen's summary table is at the
 * "Your order" box's scale, and the in-card "Your order" box of the confirming state has about 16 px above and below it. Desktop is unchanged. jsdom applies no
 * stylesheet, so the rules are read; the CMO's kit measures the heights (the table at most 260 px at 390 px).
 */

const css = postcss.parse(readRepoFile("src/components/sections/store/StoreRedesign/store-redesign.css"));
const PHONE = "(max-width: 899px)";
function declared(selector: string, media?: string): Record<string, string> {
  const out: Record<string, string> = {};
  css.walkRules((rule) => {
    const parent = rule.parent;
    const where = parent?.type === "atrule" ? (parent as postcss.AtRule).params : undefined;
    if (rule.selector !== selector || where !== media) return;
    rule.walkDecls((decl) => {
      out[decl.prop] = decl.value;
    });
  });
  return out;
}

describe("the done screen's summary table, below 900 px", () => {
  it("labels and values are 14 px, the label column is narrower and the gap and row padding smaller", () => {
    expect(declared(".ks-rd-sum", PHONE)).toMatchObject({ "font-size": "0.875rem", "line-height": "1.35", "margin-bottom": "1.25rem" });
    expect(declared(".ks-rd-sum div", PHONE)).toMatchObject({ "grid-template-columns": "5.5rem minmax(0, 1fr)", gap: "0.5rem", padding: "0.4375rem 0.875rem" });
    expect(declared(".ks-rd-sum dt", PHONE)["font-size"]).toBe("0.875rem");
    expect(declared(".ks-rd-sum dd", PHONE)).toMatchObject({ "font-size": "0.875rem", "font-weight": "600" });
  });

  it("the notes under a value are 13 px, regular and muted", () => {
    expect(declared(".ks-rd-sum dd small", PHONE)).toMatchObject({ "font-size": "0.8125rem", "font-weight": "400", color: "var(--text-muted)" });
  });

  it("the desktop rules are exactly as they were (15 px, a 7.5rem label column, 0.75rem gap, 0.75rem 1rem rows, the notes at the value's size)", () => {
    expect(declared(".ks-rd-sum")).toEqual({ margin: "0 0 1.5rem", "border-radius": "1.125rem", background: "var(--surface)", "font-size": "0.9375rem" });
    expect(declared(".ks-rd-sum div")).toEqual({ display: "grid", "grid-template-columns": "7.5rem minmax(0, 1fr)", gap: "0.75rem", padding: "0.75rem 1rem" });
    expect(declared(".ks-rd-sum div + div")).toEqual({ "border-top": "1px solid var(--rd-line)" });
    expect(declared(".ks-rd-sum dd small")).toEqual({ display: "block", "font-size": "inherit", "font-weight": "400" });
  });

  it("round 5b: at every width the in-card box has 16 px above it (so it never touches the paragraph above), and keeps its 20 px below from the base rule", () => {
    expect(declared(".ks-rd .ks-rd-co .ks-order")).toEqual({ "margin-top": "1rem" });
    expect(declared(".ks-rd .ks-order").margin).toBe("0 0 1.25rem");
  });

  it("round 5b: the \"Your order\" rows have a 6rem label column (\"Order number\" needs 92 px and stays on one line) and a 0.5rem gap on phones; the done table keeps 5.5rem", () => {
    expect(declared(".ks-rd .ks-thanks .ks-order__rows > div", PHONE)).toMatchObject({ "grid-template-columns": "6rem minmax(0, 1fr)", gap: "0.5rem" });
    expect(declared(".ks-rd-sum div", PHONE)["grid-template-columns"]).toBe("5.5rem minmax(0, 1fr)");
  });
});

describe("the \"Your order\" box inside the card (the confirming state), below 900 px", () => {
  it("has 16 px above and below it, after round 4's `margin: 0` for the box under the card", () => {
    expect(declared(".ks-rd .ks-rd-co .ks-order", PHONE)).toEqual({ "margin-block": "1rem" });
    expect(declared(".ks-rd .ks-thanks .ks-order", PHONE).margin).toBe("0"); // the box under the card keeps round 4's spacing (the column gap)
    // the later rule of equal specificity wins: round 5's comes after round 4's in the file
    const text = readRepoFile("src/components/sections/store/StoreRedesign/store-redesign.css");
    expect(text.indexOf(".ks-rd .ks-rd-co .ks-order { margin-block: 1rem; }")).toBeGreaterThan(text.indexOf(".ks-rd .ks-thanks .ks-order { margin: 0;"));
  });
});
