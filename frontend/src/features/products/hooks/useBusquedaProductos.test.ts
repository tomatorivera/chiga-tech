// @vitest-environment jsdom
import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { productosDeEjemplo } from "../services/productos.mock-data";
import { productosService } from "../services/productos.service";
import { useBusquedaProductos } from "./useBusquedaProductos";

afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe("useBusquedaProductos", () => {
  it("espera 250 ms antes de buscar lo que se escribió", async () => {
    vi.useFakeTimers();
    const buscar = vi.spyOn(productosService, "buscar").mockResolvedValue(productosDeEjemplo);
    const { result } = renderHook(() => useBusquedaProductos());

    act(() => result.current.setBusqueda("ryzen"));
    await act(async () => vi.advanceTimersByTimeAsync(249));
    expect(buscar).not.toHaveBeenCalledWith("ryzen", expect.any(AbortSignal));

    await act(async () => vi.advanceTimersByTimeAsync(1));

    expect(buscar).toHaveBeenCalledWith("ryzen", expect.any(AbortSignal));
    expect(result.current.productos).toEqual(productosDeEjemplo);
  });

  it("ignora una respuesta anterior cuando cambia la búsqueda", async () => {
    vi.useFakeTimers();
    let resolverAnterior: ((productos: typeof productosDeEjemplo) => void) | undefined;
    const buscar = vi
      .spyOn(productosService, "buscar")
      .mockResolvedValueOnce(productosDeEjemplo)
      .mockImplementationOnce(
        () =>
          new Promise((resolve) => {
            resolverAnterior = resolve;
          }),
      )
      .mockResolvedValueOnce([productosDeEjemplo[0]]);
    const { result } = renderHook(() => useBusquedaProductos());

    act(() => result.current.setBusqueda("primera"));
    await act(async () => vi.advanceTimersByTimeAsync(250));

    act(() => result.current.setBusqueda("segunda"));
    await act(async () => vi.advanceTimersByTimeAsync(250));

    await act(async () => resolverAnterior?.(productosDeEjemplo.slice(1)));
    expect(result.current.productos).toEqual([productosDeEjemplo[0]]);
    expect(buscar).toHaveBeenCalledTimes(3);
  });

  it("conserva como catálogo la última respuesta sin búsqueda", async () => {
    vi.useFakeTimers();
    vi.spyOn(productosService, "buscar")
      .mockResolvedValueOnce(productosDeEjemplo)
      .mockResolvedValueOnce([productosDeEjemplo[0]]);
    const { result } = renderHook(() => useBusquedaProductos());

    await act(async () => vi.advanceTimersByTimeAsync(0));
    expect(result.current.primeraCarga).toBe(false);

    act(() => result.current.setBusqueda("ryzen"));
    await act(async () => vi.advanceTimersByTimeAsync(250));

    expect(result.current.productos).toEqual([productosDeEjemplo[0]]);
    expect(result.current.catalogo).toEqual(productosDeEjemplo);
  });

  it("cancela la búsqueda anterior al cambiar el término y la pendiente al desmontarse", async () => {
    vi.useFakeTimers();
    const buscar = vi
      .spyOn(productosService, "buscar")
      .mockImplementation(() => new Promise(() => undefined));
    const { result, unmount } = renderHook(() => useBusquedaProductos());
    await act(async () => vi.advanceTimersByTimeAsync(0));
    const [, inicial] = buscar.mock.calls[0];

    act(() => result.current.setBusqueda("ryzen"));
    await act(async () => vi.advanceTimersByTimeAsync(250));
    const [, deRyzen] = buscar.mock.lastCall ?? [];

    expect(inicial?.aborted).toBe(true);
    expect(deRyzen?.aborted).toBe(false);

    unmount();
    expect(deRyzen?.aborted).toBe(true);
  });

  it("no muestra como error una búsqueda cancelada", async () => {
    vi.useFakeTimers();
    vi.spyOn(productosService, "buscar").mockImplementation((busqueda, signal) =>
      busqueda
        ? new Promise((_resolve, reject) =>
            signal?.addEventListener("abort", () =>
              setTimeout(() => reject(new Error("canceled"))),
            ),
          )
        : Promise.resolve(productosDeEjemplo),
    );
    const { result } = renderHook(() => useBusquedaProductos());
    act(() => result.current.setBusqueda("ryzen"));
    await act(async () => vi.advanceTimersByTimeAsync(250));

    act(() => result.current.setBusqueda(""));
    await act(async () => vi.advanceTimersByTimeAsync(10));

    expect(result.current.cargando).toBe(false);
    expect(result.current.error).toBeNull();
    expect(result.current.productos).toEqual(productosDeEjemplo);
  });

  it("recarga la búsqueda vigente y el catálogo después de un cambio", async () => {
    vi.useFakeTimers();
    const buscar = vi.spyOn(productosService, "buscar").mockResolvedValue(productosDeEjemplo);
    const { result } = renderHook(() => useBusquedaProductos());
    act(() => result.current.setBusqueda("ryzen"));
    await act(async () => vi.advanceTimersByTimeAsync(250));
    buscar.mockClear();
    buscar.mockResolvedValue([productosDeEjemplo[0]]);

    await act(() => result.current.recargar());

    expect(buscar).toHaveBeenCalledWith("ryzen", expect.any(AbortSignal));
    expect(buscar).toHaveBeenCalledWith();
    expect(result.current.productos).toEqual([productosDeEjemplo[0]]);
    expect(result.current.catalogo).toEqual([productosDeEjemplo[0]]);
  });
});
