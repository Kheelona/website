import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { StoreSteps } from "./StoreSteps";

/* StoreSteps (K-272, D081; spec section 5 rows 16 and 17): Phone, Pay and the amount, Delivery. */

describe("StoreSteps", () => {
  it("is a list named Checkout steps, with the three steps in order and the amount on the second", () => {
    render(<StoreSteps current={1} amount="₹499" />);
    const list = screen.getByRole("list", { name: "Checkout steps" });
    expect(Array.from(list.querySelectorAll("li")).map((li) => li.querySelector("span")!.textContent)).toEqual(["Phone", "Pay ₹499", "Delivery"]);
  });

  it("marks the current step for assistive technology and by class, the earlier ones done", () => {
    render(<StoreSteps current={3} amount="₹499" />);
    const items = screen.getAllByRole("listitem");
    expect(items.map((li) => li.className)).toEqual(["is-done", "is-done", "is-now"]);
    expect(items.map((li) => li.getAttribute("aria-current"))).toEqual([null, null, "step"]);
    expect(items[0].querySelector("i")!.textContent).toBe(""); // a done step shows its tick (CSS), not its number
    expect(items[2].querySelector("i")!.textContent).toBe("3");
  });

  it("done: all three complete and none current", () => {
    render(<StoreSteps current="done" amount="₹499" />);
    const items = screen.getAllByRole("listitem");
    expect(items.map((li) => li.className)).toEqual(["is-done", "is-done", "is-done"]);
    expect(items.some((li) => li.hasAttribute("aria-current"))).toBe(false);
  });

  it("the first step is current on the store's first screen", () => {
    render(<StoreSteps current={1} amount="₹7,999" />);
    const items = screen.getAllByRole("listitem");
    expect(items.map((li) => li.className)).toEqual(["is-now", "", ""]);
    expect(items[1].textContent).toContain("Pay ₹7,999");
  });
});
