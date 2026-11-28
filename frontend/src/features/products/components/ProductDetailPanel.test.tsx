// @vitest-environment jsdom
import { act, cleanup, render, renderHook, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useEdicionProducto } from "../hooks/useEdicionProducto";
import { productosDeEjemplo } from "../services/productos.mock-data";
import { ProductDetailPanel } from "./ProductDetailPanel";

const [ryzen] = productosDeEjemplo;

describe("ProductDetailPanel", () => {
  afterEach(cleanup);

  it("la confirmación de descartar es un alertdialog con nombre y el foco en «Seguir editando»", () => {
    const { result } = renderHook(() => useEdicionProducto(ryzen, productosDeEjemplo));
    act(() => result.current.empezar());
    act(() => result.current.cambiar("nombre")("Otro"));
    act(() => result.current.salir());
    expect(result.current.descartando).toBe(true);

    const noop = vi.fn();
    const panel = {
      selectedId: ryzen.id,
      shown: ryzen,
      open: true,
      focusOnOpen: true,
      toggle: noop,
      close: noop,
      clear: noop,
    };
    render(
      <ProductDetailPanel
        panel={panel}
        edicion={result.current}
        onEditar={noop}
        onCancelarEdicion={noop}
        onGuardado={noop}
        onAjustarStock={noop}
        onDarDeBaja={noop}
        onReactivar={noop}
      />,
    );

    expect(screen.getByRole("alertdialog", { name: "¿Descartar los cambios?" })).not.toBeNull();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Seguir editando" }));
  });
});
