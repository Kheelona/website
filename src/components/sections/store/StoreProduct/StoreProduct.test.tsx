import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { storePage } from "@/content/en-IN/store/store-page";
import { buildOffer } from "@/lib/offer/offer";
import { StoreProduct } from "./StoreProduct";

/* StoreProduct (K-272, D081; spec section 5 rows 4 to 15): the card of what is being bought. Every literal below is the
   founder's word-for-word list or the live string it names, written out, never computed by the component. */

const token = buildOffer("token");
const full = buildOffer("full");
/** The picture as a sized path (the test's next/image stand-in renders the width and height it is given; the real one reads
 *  them from the static import the page passes). */
const image = { src: "/media/kheelu-front.webp", width: 1080, height: 1324, alt: storePage.top.image.alt } as const;

describe("StoreProduct, token mode", () => {
  it("the eyebrow with Ages 3+, the page's one h1, the price, then the later price struck through (D084)", () => {
    const { container } = render(<StoreProduct offer={token} image={image} />);
    expect(container.querySelector(".ks-rd-eyebrow")!.textContent).toBe("Khelu by Kheelona · Ages 3+");
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Bring Khelu home.");
    const price = container.querySelector(".ks-rd-price")!;
    expect(price.textContent).toBe("₹4,999 Later price ₹7,999");
    expect(price.firstElementChild!.tagName).toBe("B"); // the price first, the struck later price after it
    const was = price.querySelector("s.ks-rd-was")!;
    expect(was.textContent).toBe("Later price ₹7,999");
    expect(was.querySelector(".kh-sr")!.textContent).toBe("Later price ");
    expect(price.querySelector("b")!.textContent).toBe("₹4,999");
    expect(container.textContent).not.toMatch(/in total|for the first 500 units/);
    expect(container.textContent).not.toMatch(/3 to 7/);
  });

  it("the split rows (today, refundable; before delivery), and no cap line (D084)", () => {
    const { container } = render(<StoreProduct offer={token} image={image} />);
    const rows = Array.from(container.querySelectorAll(".ks-rd-split li")).map((li) => li.textContent);
    expect(rows).toEqual(["Today, refundable₹499", "Before delivery₹4,500"]);
    expect(container.querySelector(".ks-rd-later")).toBeNull();
  });

  it("the sticker is decoration (hidden from assistive technology) and carries the headline price", () => {
    const { container } = render(<StoreProduct offer={token} image={image} />);
    const sticker = container.querySelector(".ks-rd-sticker")!;
    expect(sticker).toHaveAttribute("aria-hidden", "true");
    expect(sticker.textContent).toBe("First 500₹4,999");
  });

  it("the five perks: the offer's own delivery line first, then the box, delivery, Kheelona+ and Made in India", () => {
    const { container } = render(<StoreProduct offer={token} image={image} />);
    expect(Array.from(container.querySelectorAll(".ks-rd-perks li")).map((li) => li.textContent)).toEqual([
      `${token.delivery}. Pre-orders go out first.`,
      "In the box: Khelu, a charging cable and a quick-start guide",
      "Free delivery anywhere in India",
      "6 months of Kheelona+ included. Nothing renews without you.",
      "Made in India",
    ]);
  });

  it("the picture is the LCP: eager, fetchpriority high, with its own alt text and a small sizes", () => {
    render(<StoreProduct offer={token} image={image} />);
    const img = within(document.body).getByRole("img", { name: /Khelu by Kheelona: the cream plush rabbit/ });
    expect(img).toHaveAttribute("fetchpriority", "high");
    expect(img).toHaveAttribute("loading", "eager");
    expect(img.getAttribute("sizes")).toBe("(max-width: 899px) 120px, 240px");
    expect(img).toHaveAttribute("width");
    expect(img).toHaveAttribute("height");
  });
});

describe("StoreProduct, full mode", () => {
  it("shows the full price alone (nothing struck, no \"in total\") and its own sentence, with no split rows, cap line or sticker", () => {
    const { container } = render(<StoreProduct offer={full} image={image} />);
    expect(container.querySelector(".ks-rd-price")!.textContent).toBe("₹7,999");
    expect(container.querySelector(".ks-rd-was")).toBeNull();
    expect(container.querySelector(".ks-rd-fullline")!.textContent).toBe("₹7,999 (incl. GST), paid in full when you order.");
    expect(container.querySelector(".ks-rd-split")).toBeNull();
    expect(container.querySelector(".ks-rd-later")).toBeNull();
    expect(container.querySelector(".ks-rd-sticker")).toBeNull();
  });
});
