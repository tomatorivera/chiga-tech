// @vitest-environment jsdom
import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { productosDeEjemplo } from "../services/productos.mock-data";
import { formularioDe, formularioVacio } from "../utils/productos.utils";
import { useFormularioProducto } from "./useFormularioProducto";

const [ryzen] = productosDeEjemplo;
const deRyzen = { form: formularioDe(ryzen), codigos: ryzen.codigosBarras };
const vacio = { form: formularioVacio, codigos: [] };

const abrir = (inicial = deRyzen) => renderHook(() => useFormularioProducto(inicial));

describe("useFormularioProducto", () => {
  it("arranca con los datos iniciales y sin cambios", () => {
    const { result } = abrir();

    expect(result.current.form).toEqual(deRyzen.form);
    expect(result.current.codigos).toEqual(ryzen.codigosBarras);
    expect(result.current.hayCambios).toBe(false);
  });

  it("detecta los cambios y deja de detectarlos al volver al valor inicial", () => {
    const { result } = abrir();

    act(() => result.current.cambiar("nombre")("Ryzen 5 7600X"));
    expect(result.current.hayCambios).toBe(true);

    act(() => result.current.cambiar("nombre")(ryzen.nombre));
    expect(result.current.hayCambios).toBe(false);
  });

  it("cuenta como cambio un código agregado o quitado", () => {
    const { result } = abrir();

    act(() => result.current.cambiarCodigos([...ryzen.codigosBarras, "7791234500099"]));
    expect(result.current.hayCambios).toBe(true);

    act(() => result.current.cambiarCodigos(ryzen.codigosBarras));
    expect(result.current.hayCambios).toBe(false);
  });

  it("el formulario vacío no tiene cambios hasta que se escribe algo", () => {
    const { result } = abrir(vacio);
    expect(result.current.hayCambios).toBe(false);

    act(() => result.current.cambiar("codigo")("7791234500134"));
    expect(result.current.hayCambios).toBe(true);
  });

  it("reiniciar vuelve a los datos iniciales", () => {
    const { result } = abrir();
    act(() => result.current.cambiar("nombre")(" "));
    act(() => result.current.cambiarCodigos([]));

    act(() => result.current.reiniciar());

    expect(result.current.form).toEqual(deRyzen.form);
    expect(result.current.codigos).toEqual(ryzen.codigosBarras);
    expect(result.current.hayCambios).toBe(false);
  });
});
