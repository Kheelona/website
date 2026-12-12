import { describe, expect, it } from "vitest";
import { addressText } from "./address";

describe("addressText", () => {
  const base = { line1: "12 Test Road", line2: "Near the park", city: "Bengaluru", state: "Karnataka", pincode: "560076" };

  it("joins the house, the landmark and the city, then the state and the PIN code", () => {
    expect(addressText(base)).toBe("12 Test Road, Near the park, Bengaluru, Karnataka 560076");
  });

  it("leaves out an empty landmark", () => {
    expect(addressText({ ...base, line2: "" })).toBe("12 Test Road, Bengaluru, Karnataka 560076");
  });
});
