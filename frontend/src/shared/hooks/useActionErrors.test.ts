// @vitest-environment jsdom
import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { ActionStatus } from "../types/action.types";
import { useActionErrors } from "./useActionErrors";

type Campo = "nombre" | "precio";

const idle: ActionStatus<Campo> = { status: "idle" };
const conErrores = (): ActionStatus<Campo> => ({
  status: "error",
  message: "No se pudo guardar.",
  fieldErrors: { nombre: "Escribí el nombre.", precio: "Escribí el precio." },
});

const abrir = (inicial: ActionStatus<Campo> = idle) =>
  renderHook(({ state }) => useActionErrors(state), { initialProps: { state: inicial } });

describe("useActionErrors", () => {
  it("devuelve los errores y el mensaje del último envío", () => {
    const { result, rerender } = abrir();

    rerender({ state: conErrores() });

    expect(result.current.fieldErrors).toEqual({
      nombre: "Escribí el nombre.",
      precio: "Escribí el precio.",
    });
    expect(result.current.message).toBe("No se pudo guardar.");
  });

  it("oculta el error de un campo editado hasta el próximo envío", () => {
    const { result, rerender } = abrir();
    rerender({ state: conErrores() });

    act(() => result.current.markEdited("nombre"));
    expect(result.current.fieldErrors).toEqual({ precio: "Escribí el precio." });

    rerender({ state: conErrores() });
    expect(result.current.fieldErrors).toHaveProperty("nombre", "Escribí el nombre.");
  });

  it("ignora los errores que ya estaban al montarse", () => {
    const { result } = abrir(conErrores());

    expect(result.current.fieldErrors).toEqual({});
    expect(result.current.message).toBeUndefined();
  });
});
