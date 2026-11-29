// @vitest-environment jsdom
import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { clientesDeEjemplo } from "../services/clientes.mock-data";
import { clientesService } from "../services/clientes.service";
import { useBusquedaClientes } from "./useBusquedaClientes";

afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe("useBusquedaClientes", () => {
  it("espera 250 ms antes de buscar lo que se escribió", async () => {
    vi.useFakeTimers();
    const buscar = vi.spyOn(clientesService, "buscar").mockResolvedValue(clientesDeEjemplo);
    const { result } = renderHook(() => useBusquedaClientes());

    act(() => result.current.setBusqueda("tecno"));
    await act(async () => vi.advanceTimersByTimeAsync(249));
    expect(buscar).not.toHaveBeenCalledWith("tecno", expect.any(AbortSignal));

    await act(async () => vi.advanceTimersByTimeAsync(1));

    expect(buscar).toHaveBeenCalledWith("tecno", expect.any(AbortSignal));
    expect(result.current.resultados).toEqual(clientesDeEjemplo);
  });

  it("descarta la respuesta vieja cuando cambia la búsqueda", async () => {
    vi.useFakeTimers();
    let resolverAnterior: ((clientes: typeof clientesDeEjemplo) => void) | undefined;
    vi.spyOn(clientesService, "buscar")
      .mockResolvedValueOnce(clientesDeEjemplo)
      .mockImplementationOnce(
        () =>
          new Promise((resolve) => {
            resolverAnterior = resolve;
          }),
      )
      .mockResolvedValueOnce([clientesDeEjemplo[0]]);
    const { result } = renderHook(() => useBusquedaClientes());

    act(() => result.current.setBusqueda("primera"));
    await act(async () => vi.advanceTimersByTimeAsync(250));
    act(() => result.current.setBusqueda("segunda"));
    await act(async () => vi.advanceTimersByTimeAsync(250));
    await act(async () => resolverAnterior?.(clientesDeEjemplo.slice(1)));

    expect(result.current.resultados).toEqual([clientesDeEjemplo[0]]);
  });

  it("aplica el filtro sobre los resultados sin volver a buscar", async () => {
    vi.useFakeTimers();
    const buscar = vi.spyOn(clientesService, "buscar").mockResolvedValue(clientesDeEjemplo);
    const { result } = renderHook(() => useBusquedaClientes());
    await act(async () => vi.advanceTimersByTimeAsync(0));

    act(() => result.current.setFiltro("Deshabilitados"));

    expect(result.current.clientes.map((cliente) => cliente.estado)).toEqual([
      "Inactivo",
      "Inactivo",
    ]);
    expect(result.current.resultados).toHaveLength(clientesDeEjemplo.length);
    expect(buscar).toHaveBeenCalledTimes(1);
  });

  it("informa el error del servidor", async () => {
    vi.useFakeTimers();
    vi.spyOn(clientesService, "buscar").mockRejectedValue(new Error("falló"));
    const { result } = renderHook(() => useBusquedaClientes());

    await act(async () => vi.advanceTimersByTimeAsync(0));

    expect(result.current.error).toBeTruthy();
    expect(result.current.clientes).toEqual([]);
  });

  it("recarga con el mismo término", async () => {
    vi.useFakeTimers();
    const buscar = vi.spyOn(clientesService, "buscar").mockResolvedValue(clientesDeEjemplo);
    const { result } = renderHook(() => useBusquedaClientes());
    await act(async () => vi.advanceTimersByTimeAsync(0));

    await act(async () => {
      await result.current.recargar();
    });

    expect(buscar).toHaveBeenCalledTimes(2);
  });
});
