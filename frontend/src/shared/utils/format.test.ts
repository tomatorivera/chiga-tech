import { describe, expect, it } from "vitest";
import { formatPrice, parsearMonto, plural } from "./format";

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

describe("parsearMonto", () => {
  it("interpreta el formato local con puntos de miles y coma decimal", () => {
    expect(parsearMonto("21.000")).toBe(21000);
    expect(parsearMonto(" 21,5 ")).toBe(21.5);
    expect(parsearMonto("0")).toBe(0);
  });

  it("rechaza lo vacío y lo que no es un número", () => {
    expect(parsearMonto("")).toBeNull();
    expect(parsearMonto("abc")).toBeNull();
    expect(parsearMonto("-5")).toBeNull();
    expect(parsearMonto("1e3")).toBeNull();
  });
});
