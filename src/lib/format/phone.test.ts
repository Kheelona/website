import { describe, expect, it } from "vitest";
import { groupedPhone } from "./phone";

describe("groupedPhone", () => {
  it("groups the ten stored digits as +91 and two fives", () => {
    expect(groupedPhone("9876543210")).toBe("+91 98765 43210");
    expect(groupedPhone("9187546483")).toBe("+91 91875 46483");
  });

  it("returns anything else unchanged, never dropping a digit", () => {
    for (const value of ["", "12345", "+919876543210", "98765 43210", "09876543210", "98765432101"]) {
      expect(groupedPhone(value)).toBe(value);
    }
  });
});
