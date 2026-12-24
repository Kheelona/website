import { describe, expect, it } from "vitest";
import { SHIP_DATE_TEXT } from "@/config/site";
import { readRepoFile } from "../../../test/e2e/support/repo";
import { MOCKUP_DELIVERY, MOCKUP_SLUGS, withDeliveryDate } from "../../../test/e2e/support/mockup-text";
import * as delivery from "./delivery";
import { DELIVERY_TEXT } from "./delivery";

/* The delivery values for new orders (architecture §6.1; D023, D037; task 2.1 acceptance 2): one
 * visible line, rendered wherever a delivery line appears, and one schema date behind it. */

const norm = (s: string | null | undefined) => (s ?? "").replace(/\s+/g, " ").trim();

describe("the visible delivery line (D023)", () => {
  /* The frozen mockups (D046) still print the old line, "Deliveries start mid-November"; the founder's decision of
     2026-11-10 (D068, deviations.md V69) moved the build's, so each mockup line is read with that date fact applied. */
  it("is what every delivery line of every approved mockup prints, read with D068's date fact", () => {
    let lines = 0;
    for (const slug of MOCKUP_SLUGS) {
      const doc = new DOMParser().parseFromString(readRepoFile(`mockup/${slug}.html`), "text/html");
      for (const span of Array.from(doc.querySelectorAll('[data-src="DELIVERY_TEXT"]'))) {
        lines += 1;
        expect(norm(span.textContent), slug).toBe(MOCKUP_DELIVERY);
        expect(withDeliveryDate(norm(span.textContent)), slug).toBe(DELIVERY_TEXT);
      }
    }
    expect(lines).toBeGreaterThan(20);
  });

  it("names the one delivery date, 21 February 2027 (D111, after D082's no-date line), and no transit time", () => {
    expect(DELIVERY_TEXT).toBe("Lot 1 arrives before 21 February 2027");
    /* D111: the one date is the one kheelona.com and the legal pages print (D107); no other month, no transit time. */
    expect(DELIVERY_TEXT.replace("Lot 1", "").replace("21 February 2027", "")).not.toMatch(/\d/);
    expect(DELIVERY_TEXT).not.toMatch(/January|March|April|May|June|July|August|September|October|November|December/);
    expect(DELIVERY_TEXT).not.toMatch(/\bdays?\b|\bweeks?\b/i);
    expect(DELIVERY_TEXT).not.toContain(SHIP_DATE_TEXT);
  });
});

describe("the schema date (D037, retired by D082)", () => {
  it("is gone: no date stands behind the line", () => {
    expect(Object.keys(delivery)).toEqual(["DELIVERY_TEXT"]);
  });
});
