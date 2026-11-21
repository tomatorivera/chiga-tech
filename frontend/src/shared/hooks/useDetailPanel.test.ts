// @vitest-environment jsdom
import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useDetailPanel } from "./useDetailPanel";

const items = [{ id: 1 }, { id: 2 }];

const crearBoton = (): HTMLButtonElement =>
  document.body.appendChild(document.createElement("button"));

describe("useDetailPanel", () => {
  afterEach(() => {
    document.body.innerHTML = "";
  });

  it("abre el elemento elegido y lo cierra si se lo vuelve a elegir", () => {
    const { result } = renderHook(() => useDetailPanel(items));

    act(() => result.current.toggle(items[0], crearBoton()));
    expect(result.current).toMatchObject({ open: true, focusOnOpen: true, selectedId: 1 });

    act(() => result.current.toggle(items[0], crearBoton()));
    expect(result.current).toMatchObject({ open: false, selectedId: null, shown: items[0] });
  });

  it("al cerrar devuelve el foco al botón que lo abrió", () => {
    const boton = crearBoton();
    const { result } = renderHook(() => useDetailPanel(items));

    act(() => result.current.toggle(items[1], boton));
    act(() => result.current.close());

    expect(document.activeElement).toBe(boton);
  });

  it("se cierra si el elemento queda oculto, enfoca el respaldo y no se reabre", () => {
    const boton = crearBoton();
    const respaldo = { current: crearBoton() };
    const { result, rerender } = renderHook(
      ({ visibles }) => useDetailPanel(visibles, { fallbackFocus: respaldo }),
      { initialProps: { visibles: items } },
    );

    act(() => result.current.toggle(items[0], boton));
    boton.remove();
    rerender({ visibles: [items[1]] });

    expect(result.current.open).toBe(false);
    expect(document.activeElement).toBe(respaldo.current);
    rerender({ visibles: items });
    expect(result.current.open).toBe(false);
  });

  it("abre lo seleccionado automáticamente sin enfocarlo y avisa al cerrarlo", () => {
    const onClose = vi.fn();
    const { result } = renderHook(() => useDetailPanel(items, { autoSelected: items[1], onClose }));

    expect(result.current).toMatchObject({ open: true, focusOnOpen: false, selectedId: 2 });

    act(() => result.current.close());
    expect(onClose).toHaveBeenCalledOnce();
  });
});
