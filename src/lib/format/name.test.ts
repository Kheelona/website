import { describe, expect, it } from "vitest";
import { firstName } from "./name";

describe("firstName", () => {
  it("takes the first word and capitalises it", () => {
    expect(firstName("priya menon")).toBe("Priya");
    expect(firstName("  Asha  ")).toBe("Asha");
    expect(firstName("Priya Menon Nair")).toBe("Priya");
  });

  it("gives nothing for an empty name", () => {
    expect(firstName("")).toBe("");
    expect(firstName("   ")).toBe("");
  });
});
