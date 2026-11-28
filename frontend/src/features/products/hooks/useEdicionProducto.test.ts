// @vitest-environment jsdom
import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { ProductoDTO } from "../models/ProductoDTO";
import { productosDeEjemplo } from "../services/productos.mock-data";
import { useEdicionProducto } from "./useEdicionProducto";

const [ryzen, , i5] = productosDeEjemplo;

const abrir = (producto: ProductoDTO | null = ryzen) =>
  renderHook(({ actual }) => useEdicionProducto(actual, productosDeEjemplo), {
    initialProps: { actual: producto },
  });

const editar = (producto: ProductoDTO | null = ryzen) => {
  const hook = abrir(producto);
  act(() => hook.result.current.empezar());
  return hook;
};

describe("useEdicionProducto", () => {
  it("no edita hasta empezar, y empieza con los datos del producto", () => {
    const { result } = abrir();
    expect(result.current.editando).toBe(false);

    act(() => result.current.empezar());

    expect(result.current.editando).toBe(true);
    expect(result.current.form).toMatchObject({
      nombre: "AMD Ryzen 5 7600",
      categoria: "CPUs",
      costo: "250.000",
      precio: "320.000",
      sector: "A",
    });
    expect(result.current.hayCambios).toBe(false);
  });

  it("no cuenta los códigos del propio producto como duplicados, pero sí los de otro", () => {
    const { result } = editar();

    expect(result.current.codigosExistentes).not.toHaveProperty("7791234500011");
    expect(result.current.codigosExistentes).toHaveProperty(
      i5.codigosBarras[0],
      "Intel Core i5-14400F",
    );
  });

  it("sin cambios sale directo", () => {
    const { result } = editar();
    const accion = vi.fn();

    act(() => result.current.salir(accion));

    expect(accion).toHaveBeenCalledOnce();
    expect(result.current.editando).toBe(false);
    expect(result.current.descartando).toBe(false);
  });

  it("con cambios espera la confirmación y descarta recién al confirmar", () => {
    const { result } = editar();
    const accion = vi.fn();
    act(() => result.current.cambiar("nombre")("Otro"));

    act(() => result.current.salir(accion));
    expect(accion).not.toHaveBeenCalled();
    expect(result.current.descartando).toBe(true);
    expect(result.current.editando).toBe(true);

    act(() => result.current.descartar());
    expect(accion).toHaveBeenCalledOnce();
    expect(result.current.editando).toBe(false);
    expect(result.current.descartando).toBe(false);
  });

  it("seguir editando conserva el borrador y no ejecuta la salida", () => {
    const { result } = editar();
    const accion = vi.fn();
    act(() => result.current.cambiar("nombre")("Otro"));
    act(() => result.current.salir(accion));

    act(() => result.current.seguirEditando());

    expect(accion).not.toHaveBeenCalled();
    expect(result.current.descartando).toBe(false);
    expect(result.current.form.nombre).toBe("Otro");
  });

  it("al volver a empezar parte de los datos del producto, no del borrador anterior", () => {
    const { result } = editar();
    act(() => result.current.cambiar("nombre")("Otro"));
    act(() => result.current.cancelar());

    act(() => result.current.empezar());

    expect(result.current.form.nombre).toBe("AMD Ryzen 5 7600");
    expect(result.current.hayCambios).toBe(false);
  });

  it("deja de editar si el panel pasa a otro producto", () => {
    const { result, rerender } = editar();
    act(() => result.current.cambiar("nombre")("Otro"));

    rerender({ actual: i5 });

    expect(result.current.editando).toBe(false);
    expect(result.current.hayCambios).toBe(false);

    act(() => result.current.empezar());
    expect(result.current.form.nombre).toBe("Intel Core i5-14400F");
  });
});
