import { describe, expect, it } from "vitest";
import {
  describirAlerta,
  describirStock,
  obtenerTextoStock,
  presentarStock,
  tieneStockBajo,
} from "./stock.utils";

const activo = (stockActual: number, stockMinimo = 2) => ({
  estado: "Activo" as const,
  stockActual,
  stockMinimo,
});

describe("tieneStockBajo", () => {
  it("marca los activos en el mínimo o por debajo, nunca los inactivos", () => {
    expect(tieneStockBajo(activo(2))).toBe(true);
    expect(tieneStockBajo(activo(3))).toBe(false);
    expect(tieneStockBajo({ ...activo(0), estado: "Inactivo" })).toBe(false);
  });
});

describe("presentarStock", () => {
  it.each([
    [-1, "negativo", "text-danger-ink"],
    [0, "sinStock", "text-danger-ink"],
    [1, "bajo", "text-warning-ink"],
    [2, "bajo", "text-warning-ink"],
    [3, "normal", "text-ink"],
  ] as const)("clasifica stock %i con mínimo 2", (stock, estado, color) => {
    expect(presentarStock(activo(stock))).toMatchObject({ estado, colorClassName: color });
  });

  it("apaga el color y la alerta de un producto inactivo", () => {
    expect(presentarStock({ ...activo(0), estado: "Inactivo" })).toMatchObject({
      alerta: false,
      colorClassName: "text-muted",
    });
  });
});

describe("textos de stock", () => {
  it.each([
    [-3, "Faltan 3", "Faltan 3 unidades"],
    [-1, "Falta 1", "Falta 1 unidad"],
    [0, "Sin stock", "Sin stock"],
    [1, "Queda 1", "1 unidad"],
    [4, "Quedan 4", "4 unidades"],
  ])("describe el stock %i en palabras", (stock, corto, largo) => {
    expect(obtenerTextoStock(stock)).toBe(corto);
    expect(describirStock(stock)).toBe(largo);
  });

  it.each([
    [-1, "Se vendió 1 unidad más de las que había."],
    [-3, "Se vendieron 3 unidades más de las que había."],
    [0, "No quedan unidades y el mínimo es 2 unidades."],
    [1, "Queda 1 unidad y el mínimo es 2 unidades."],
    [2, "Quedan 2 unidades y el mínimo es 2 unidades."],
  ])("explica la alerta con stock %i", (stock, texto) => {
    const producto = activo(stock);
    expect(describirAlerta(producto, presentarStock(producto).estado).texto).toBe(texto);
  });
});
