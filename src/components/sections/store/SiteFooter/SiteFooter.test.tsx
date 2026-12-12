import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { MARKETING_ORIGIN } from "@/config/env";
import { buildOffer } from "@/lib/offer/offer";
import { SiteFooter } from "./SiteFooter";

/* SiteFooter (K-272, D081; spec section 5 rows 42 to 46): the kheelona.com footer on the store, without the brain line. */

const token = buildOffer("token");

describe("SiteFooter", () => {
  it("has no 'develop brains' line, and nothing like it", () => {
    const { container } = render(<SiteFooter offer={token} />);
    expect(container.textContent).not.toMatch(/develop brains|AI toys that/i);
  });

  it("the Pre-order Khelu button scrolls to the checkout, and the price line is the offer's", () => {
    render(<SiteFooter offer={token} />);
    const cta = screen.getByRole("link", { name: /Pre-order Khelu/ });
    expect(cta).toHaveAttribute("href", "#checkout");
    expect(document.querySelector(".ks-rd-foot__price")!.textContent).toBe("₹499 today, refundable. ₹4,999 in total.");
    expect(render(<SiteFooter offer={buildOffer("full")} />).container.textContent).toContain("₹7,999 in total, paid in full when you order.");
  });

  it("the three columns and their eleven links, each absolute to the marketing site", () => {
    render(<SiteFooter offer={token} />);
    const nav = screen.getByRole("navigation", { name: "Footer" });
    const links = Array.from(nav.querySelectorAll("a")).map((a) => [a.textContent, a.getAttribute("href")]);
    expect(links).toEqual([
      ["Meet Khelu", `${MARKETING_ORIGIN}/products/khelu`],
      ["Safety", `${MARKETING_ORIGIN}/safety`],
      ["Setup", `${MARKETING_ORIGIN}/setup`],
      ["Stories", `${MARKETING_ORIGIN}/stories`],
      ["Choosing an AI toy", `${MARKETING_ORIGIN}/ai-toys-for-kids-in-india`],
      ["Team", `${MARKETING_ORIGIN}/team`],
      ["Contact", `${MARKETING_ORIGIN}/contact`],
      ["Shipping", `${MARKETING_ORIGIN}/shipping`],
      ["Refunds", `${MARKETING_ORIGIN}/refund`],
      ["Terms", `${MARKETING_ORIGIN}/terms`],
      ["Privacy", `${MARKETING_ORIGIN}/privacy`],
    ]);
    expect(Array.from(nav.querySelectorAll(".ks-rd-foot__label")).map((p) => p.textContent)).toEqual(["Khelu", "Read", "Help"]);
  });

  it("the legal line, the address, the reach line and the decorative word", () => {
    const { container } = render(<SiteFooter offer={token} />);
    const legal = container.querySelector(".ks-rd-foot__legal")!;
    expect(legal.textContent).toContain("© 2026 Kheelona Robotics Private Limited · Made in India");
    expect(legal.textContent).toContain("5th Floor, No 51 (Old Site No 1), Kokarya Business Synergy Center, 5th Main, 5th Block Jayanagar, Bengaluru 560041, Karnataka, India");
    expect(legal.querySelector('a[href="mailto:hello@kheelona.com"]')).not.toBeNull();
    expect(legal.querySelector(`a[href="${MARKETING_ORIGIN}/contact#grievance"]`)!.textContent).toBe("Grievance officer");
    expect(container.querySelector(".ks-rd-foot__word")).toHaveAttribute("aria-hidden", "true");
  });
});
