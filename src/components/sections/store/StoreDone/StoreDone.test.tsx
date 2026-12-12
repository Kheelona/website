import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { StoreDone, type DoneRow } from "./StoreDone";

/* StoreDone (K-272, D081, round 3 of 12 December): the top of the done screen, "All set, {first name}.", the lede and the summary rows.
   The page draws it and hands it to AddressForm as `summary`, which adds the two buttons. */

const rows: DoneRow[] = [
  { term: "Order", value: "KH-A2B3-C4D5" },
  { term: "Paid today", value: "₹499", note: "refundable until dispatch" },
  { term: "Before delivery", value: "Nothing. You have paid in full" },
];

describe("StoreDone", () => {
  it("names the parent and says where the confirmation is going (by email only)", () => {
    render(<StoreDone firstName="Priya" email="priya@example.com" rows={rows} />);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("All set, Priya.");
    expect(screen.getByText("Khelu is reserved for you. Your confirmation is on its way to priya@example.com.")).toBeInTheDocument();
    expect(screen.queryByText(/WhatsApp and email|sent the details to WhatsApp/)).toBeNull();
  });

  it("greets nobody by name when there is none", () => {
    render(<StoreDone firstName="" email="priya@example.com" rows={rows} />);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("All set.");
  });

  it("prints the summary rows as a description list, a row's note under its value, and a decorative tick", () => {
    const { container } = render(<StoreDone firstName="Asha" email="asha@example.com" rows={rows} />);
    expect(Array.from(container.querySelectorAll("dl > div")).map((row) => [row.querySelector("dt")!.textContent, row.querySelector("dd")!.textContent])).toEqual([
      ["Order", "KH-A2B3-C4D5"],
      ["Paid today", "₹499refundable until dispatch"],
      ["Before delivery", "Nothing. You have paid in full"],
    ]);
    expect(container.querySelector("dd small")!.textContent).toBe("refundable until dispatch");
    expect(container.querySelector(".ks-rd-done__badge")).toHaveAttribute("aria-hidden", "true");
  });

  it("prints the email as text, never as markup", () => {
    const { container } = render(<StoreDone firstName="Asha" email="<b>a@example.com</b>" rows={rows} />);
    expect(container.querySelector("b")).toBeNull();
  });
});
