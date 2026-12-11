import { describe, expect, it } from "vitest";
import { normaliseMobile, validateJeecupApply } from "./jeecupApply";

describe("normaliseMobile", () => {
  it("keeps digits only", () => {
    expect(normaliseMobile("98765 43210")).toBe("9876543210");
    expect(normaliseMobile("98765-432a10")).toBe("9876543210");
  });
  it("drops a pasted +91 or 0 prefix", () => {
    expect(normaliseMobile("+91 98765 43210")).toBe("9876543210");
    expect(normaliseMobile("919876543210")).toBe("9876543210");
    expect(normaliseMobile("09876543210")).toBe("9876543210");
  });
  it("does not strip a real number that starts with 91", () => {
    expect(normaliseMobile("9198765432")).toBe("9198765432");
  });
  it("caps at 10 digits", () => {
    expect(normaliseMobile("98765432109")).toBe("9876543210");
  });
});

describe("validateJeecupApply", () => {
  it("accepts a good name and number", () => {
    expect(validateJeecupApply("Aarav Yadav", "9876543210", false)).toEqual({});
    expect(validateJeecupApply("आरव यादव", "6123456789", true)).toEqual({});
  });
  it("rejects a short or symbol-laden name", () => {
    expect(validateJeecupApply("A", "9876543210", false).name).toBeTruthy();
    expect(validateJeecupApply("Aarav <script>", "9876543210", false).name).toBeTruthy();
  });
  it("rejects numbers that are not Indian mobiles", () => {
    for (const p of ["", "12345", "5876543210", "0876543210", "98765432"]) {
      expect(validateJeecupApply("Aarav", p, false).phone, p).toBeTruthy();
    }
  });
  it("rejects a number of one repeated digit", () => {
    expect(validateJeecupApply("Aarav", "9999999999", false).phone).toBeTruthy();
  });
});
