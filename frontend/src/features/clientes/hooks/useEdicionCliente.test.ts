// @vitest-environment jsdom
import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { ClienteDTO } from "../models/ClienteDTO";
import { clientesDeEjemplo } from "../services/clientes.mock-data";
import { useEdicionCliente } from "./useEdicionCliente";

const [consumidorFinal, , , , maria] = clientesDeEjemplo;

const abrir = (cliente: ClienteDTO | null = maria) =>
  renderHook(({ actual }) => useEdicionCliente(actual), { initialProps: { actual: cliente } });

const editar = (cliente: ClienteDTO | null = maria) => {
  const hook = abrir(cliente);
  act(() => hook.result.current.empezar());
  return hook;
};

describe("useEdicionCliente", () => {
  it("no edita hasta empezar, y empieza con los datos del cliente", () => {
    const { result } = abrir();
    expect(result.current.editando).toBe(false);

    act(() => result.current.empezar());

    expect(result.current.editando).toBe(true);
    expect(result.current.form).toMatchObject({
      nombre: "María Gómez",
      nroDocumento: "27333444556",
      limiteCredito: "500.000",
    });
    expect(result.current.hayCambios).toBe(false);
  });

  it("detecta los cambios y deja de detectarlos al volver al valor original", () => {
    const { result } = editar();

    act(() => result.current.cambiar("nombre", "María G."));
    expect(result.current.hayCambios).toBe(true);

    act(() => result.current.cambiar("nombre", "María Gómez"));
    expect(result.current.hayCambios).toBe(false);
  });

  it("con cambios espera la confirmación y descarta recién al confirmar", () => {
    const { result } = editar();
    const accion = vi.fn();
    act(() => result.current.cambiar("limiteCredito", "1"));

    act(() => result.current.salir(accion));
    expect(accion).not.toHaveBeenCalled();
    expect(result.current.descartando).toBe(true);

    act(() => result.current.descartar());
    expect(accion).toHaveBeenCalledOnce();
    expect(result.current.editando).toBe(false);
  });

  it("seguir editando conserva el borrador", () => {
    const { result } = editar();
    act(() => result.current.cambiar("nombre", "Otro"));
    act(() => result.current.salir(vi.fn()));

    act(() => result.current.seguirEditando());

    expect(result.current.descartando).toBe(false);
    expect(result.current.form.nombre).toBe("Otro");
  });

  it("deja de editar si el panel pasa a otro cliente", () => {
    const hook = editar();

    hook.rerender({ actual: clientesDeEjemplo[3] });

    expect(hook.result.current.editando).toBe(false);
  });

  it("no empieza a editar a Consumidor Final", () => {
    const { result } = abrir(consumidorFinal);

    act(() => result.current.empezar());

    expect(result.current.editando).toBe(false);
  });
});
