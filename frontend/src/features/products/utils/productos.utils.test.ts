import { describe, expect, it } from "vitest";
import { productosDeEjemplo } from "../services/productos.mock-data";
import { agruparPorFamilia, filtrarProductos, formatearUbicacion } from "./productos.utils";

describe("filtrarProductos", () => {
  it("combina familia y estado, y no incluye productos inactivos en stock bajo", () => {
    const productos = filtrarProductos(productosDeEjemplo, {
      familia: "Hardware",
      estado: "Stock bajo",
    });

    expect(productos.map((producto) => producto.nombre)).toEqual([
      "AMD Radeon RX 7600",
      "Corsair Vengeance 32GB DDR5",
      "Kingston NV3 2TB",
      "Fuente Cooler Master 650W",
    ]);
  });

  it("filtra productos inactivos sin depender del stock", () => {
    const productos = filtrarProductos(productosDeEjemplo, {
      familia: "",
      estado: "Inactivos",
    });

    expect(productos.map((producto) => producto.nombre)).toEqual([
      "Intel Core i3-12100F",
      "Mouse Genius DX-110",
    ]);
  });
});

describe("agruparPorFamilia", () => {
  it("ordena familias y categorías, y cuenta productos y stock bajo activo", () => {
    const grupos = agruparPorFamilia(productosDeEjemplo);

    expect(grupos.map(({ nombre }) => nombre)).toEqual(["Hardware", "Periféricos"]);
    expect(grupos[0].cantidadProductos).toBe(11);
    expect(grupos[0].categorias.map(({ nombre }) => nombre)).toEqual([
      "Almacenamiento",
      "CPUs",
      "Fuentes",
      "Gabinetes",
      "GPUs",
      "Memorias RAM",
    ]);
    expect(grupos[0].categorias.map(({ cantidadStockBajo }) => cantidadStockBajo)).toEqual([
      1, 0, 1, 0, 1, 1,
    ]);
  });
});

describe("formatearUbicacion", () => {
  it("une sector y estante, o devuelve null si no hay ubicación", () => {
    expect(formatearUbicacion({ sector: "A", estante: "3" })).toBe("A · 3");
    expect(formatearUbicacion(null)).toBeNull();
  });
});
