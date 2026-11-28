// @vitest-environment jsdom
import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { productosDeEjemplo } from "../services/productos.mock-data";
import { useCambiosProductos } from "./useCambiosProductos";

const [ryzen] = productosDeEjemplo;

describe("useCambiosProductos", () => {
  it("editar actualiza el producto en la lista y en el catálogo sin tocar su stock", () => {
    const { result } = renderHook(() =>
      useCambiosProductos(productosDeEjemplo, productosDeEjemplo, ""),
    );

    act(() => result.current.ajustarStock(ryzen.id, 4));
    act(() =>
      result.current.editar(ryzen.id, {
        codigos: ["7791234500011", "7791234500099"],
        nombre: "Ryzen 5 7600X",
        familia: "Hardware",
        categoria: "GPUs",
        costoUnitario: 260000,
        precioUnitario: 330000,
        stockMinimo: 5,
        ubicacion: null,
      }),
    );

    for (const lista of [result.current.productos, result.current.catalogo]) {
      expect(lista.find((producto) => producto.id === ryzen.id)).toMatchObject({
        nombre: "Ryzen 5 7600X",
        categoria: "GPUs",
        codigosBarras: ["7791234500011", "7791234500099"],
        precioUnitario: 330000,
        stockMinimo: 5,
        ubicacion: null,
        stockActual: ryzen.stockActual + 4,
      });
    }
  });

  it("deja igual a los productos que no se editaron", () => {
    const { result } = renderHook(() =>
      useCambiosProductos(productosDeEjemplo, productosDeEjemplo, ""),
    );

    act(() => result.current.darDeBaja(ryzen.id, "Discontinuado"));

    expect(result.current.productos[1]).toBe(productosDeEjemplo[1]);
  });
});
