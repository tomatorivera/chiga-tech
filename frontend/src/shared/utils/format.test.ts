import { describe, expect, it } from "vitest";
import { formatPrice, plural } from "./format";

describe("plural", () => {
  it("usa el singular solo para una unidad", () => {
    expect(plural(1, "producto", "productos")).toBe("1 producto");
    expect(plural(0, "producto", "productos")).toBe("0 productos");
    expect(plural(3, "producto", "productos")).toBe("3 productos");
  });
});

describe("formatPrice", () => {
  it("omite decimales en importes enteros y conserva los centavos", () => {
    expect(formatPrice(320000)).toContain("320.000");
    expect(formatPrice(320000)).not.toContain(",00");
    expect(formatPrice(1500.5)).toContain("1.500,50");
  });
});
