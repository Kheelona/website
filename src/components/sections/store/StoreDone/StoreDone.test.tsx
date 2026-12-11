import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { StoreDone } from "./StoreDone";

/* StoreDone (K-272, D081; spec section 5 rows 64 and 65): "All set, {first name}." and the live lede. */

describe("StoreDone", () => {
  it("names the parent and says where the confirmation is going", () => {
    render(
      <StoreDone firstName="Priya" email="priya@example.com">
        <p>the order card</p>
      </StoreDone>,
    );
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("All set, Priya.");
    expect(screen.getByText("Your Khelu is reserved. Your confirmation is on its way to priya@example.com.")).toBeInTheDocument();
    expect(screen.getByText("the order card")).toBeInTheDocument();
  });

  it("greets nobody by name when there is none", () => {
    render(
      <StoreDone firstName="" email="priya@example.com">
        <span />
      </StoreDone>,
    );
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("All set.");
  });

  it("is a region named by its h1, with a decorative tick", () => {
    const { container } = render(
      <StoreDone firstName="Asha" email="asha@example.com">
        <span />
      </StoreDone>,
    );
    expect(screen.getByRole("region", { name: "All set, Asha." })).toBeInTheDocument();
    expect(container.querySelector(".ks-rd-done__badge")).toHaveAttribute("aria-hidden", "true");
  });

  it("prints the email as text, never as markup", () => {
    const { container } = render(
      <StoreDone firstName="Asha" email="<b>a@example.com</b>">
        <span />
      </StoreDone>,
    );
    expect(container.querySelector("b")).toBeNull();
  });
});
