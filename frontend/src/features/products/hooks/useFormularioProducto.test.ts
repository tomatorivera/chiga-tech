// @vitest-environment jsdom
import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { errorDeApi } from "../../../shared/lib/http";
import { categoriasDeEjemplo, productosDeEjemplo } from "../services/productos.mock-data";
import { formularioDe, formularioVacio } from "../utils/productos.utils";
import { useFormularioProducto } from "./useFormularioProducto";

const [ryzen] = productosDeEjemplo;
const deRyzen = { form: formularioDe(ryzen), codigos: ryzen.codigosBarras };
const vacio = { form: formularioVacio, codigos: [] };

const abrir = (inicial = deRyzen) =>
  renderHook(() => useFormularioProducto(inicial, categoriasDeEjemplo));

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

  it("muestra los errores recién después del primer intento", () => {
    const { result } = abrir(vacio);
    expect(result.current.error("nombre")).toBe(false);

    let datos: unknown;
    act(() => {
      datos = result.current.intentar();
    });

    expect(datos).toBeNull();
    expect(result.current.error("nombre")).toBe(true);
    expect(result.current.error("codigos")).toBe(true);
  });

  it("devuelve los datos con el id de la categoría cuando todo es válido", () => {
    const { result } = abrir();
    act(() => result.current.cambiar("categoria")("GPUs"));
    act(() => result.current.cambiar("precio")("330.000"));

    let datos: unknown;
    act(() => {
      datos = result.current.intentar();
    });

    expect(datos).toMatchObject({
      codigosBarras: ["7791234500011"],
      categoriaId: 2,
      precioUnitario: 330000,
    });
    expect(result.current.error("nombre")).toBe(false);
  });

  it("guarda el error de códigos del servicio hasta que cambian los códigos", () => {
    const { result } = abrir();

    act(() =>
      result.current.rechazar(errorDeApi(400, { errors: { codigosBarras: ["Ya es de otro."] } })),
    );
    expect(result.current.erroresApi).toEqual({ codigos: "Ya es de otro.", general: null });

    act(() => result.current.cambiarCodigos([]));
    expect(result.current.erroresApi).toEqual({ codigos: null, general: null });
  });

  it("muestra como error general uno del servicio que no es de los códigos", () => {
    const { result } = abrir();

    act(() => result.current.rechazar(errorDeApi(404, { detail: "No existe el producto." })));

    expect(result.current.erroresApi).toEqual({ codigos: null, general: "No existe el producto." });
  });

  it("reiniciar vuelve a los datos iniciales y borra los errores", () => {
    const { result } = abrir();
    act(() => result.current.cambiar("nombre")(" "));
    act(() => {
      result.current.intentar();
    });
    expect(result.current.error("nombre")).toBe(true);

    act(() => result.current.reiniciar());

    expect(result.current.form).toEqual(deRyzen.form);
    expect(result.current.hayCambios).toBe(false);
    expect(result.current.error("nombre")).toBe(false);
  });
});
