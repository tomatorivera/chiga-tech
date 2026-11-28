// @vitest-environment jsdom
import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { productosDeEjemplo } from "../services/productos.mock-data";
import { useProductPanel } from "./useProductPanel";

const [ryzen, , i5] = productosDeEjemplo;
const codigoRyzen = ryzen.codigosBarras[0];
const inputRef = { current: null };

const abrirPanel = (busqueda = "", visibles = productosDeEjemplo) =>
  renderHook(
    (props) => useProductPanel(props.visibles, productosDeEjemplo, props.busqueda, inputRef),
    { initialProps: { visibles, busqueda } },
  );

describe("useProductPanel", () => {
  it("elegir una fila abre el panel y un clic en la misma fila lo cierra", () => {
    const { result } = abrirPanel();
    const fila = document.createElement("button");

    act(() => result.current.toggle(i5, fila));
    expect(result.current).toMatchObject({ open: true, selectedId: i5.id });

    act(() => result.current.toggle(i5, fila));
    expect(result.current.open).toBe(false);
  });

  it("si la búsqueda es un código exacto abre ese producto sin tomar el foco", () => {
    const { result } = abrirPanel(` ${codigoRyzen} `);

    expect(result.current).toMatchObject({ open: true, selectedId: ryzen.id, focusOnOpen: false });
  });

  it("no abre nada si la búsqueda no coincide exacto con un código", () => {
    const { result } = abrirPanel(codigoRyzen.slice(0, -1));

    expect(result.current.open).toBe(false);
  });

  it("cerrado el panel no se reabre para la misma búsqueda, pero sí para otra", () => {
    const { result, rerender } = abrirPanel(codigoRyzen);

    act(() => result.current.close());
    expect(result.current.open).toBe(false);

    rerender({ visibles: productosDeEjemplo, busqueda: i5.codigosBarras[0] });
    expect(result.current).toMatchObject({ open: true, selectedId: i5.id });
  });

  it("reiniciar permite que el mismo código vuelva a abrir el panel", () => {
    const { result } = abrirPanel(codigoRyzen);
    act(() => result.current.close());

    act(() => result.current.reiniciar());

    expect(result.current).toMatchObject({ open: true, selectedId: ryzen.id });
  });

  it("si el producto elegido sale de los resultados el panel se cierra", () => {
    const { result, rerender } = abrirPanel();
    act(() => result.current.toggle(i5, document.createElement("button")));

    rerender({ visibles: [ryzen], busqueda: "" });

    expect(result.current.open).toBe(false);
  });
});
