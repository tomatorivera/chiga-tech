import { beforeEach, describe, expect, it, vi } from "vitest";
import { errorDeApi, NO_CONNECTION_MSG } from "../../../shared/lib/http";
import { categoriasDeEjemplo, productosDeEjemplo } from "../services/productos.mock-data";
import { productosService } from "../services/productos.service";
import { agregarProductoAction, editarProductoAction } from "./guardar-producto.action";

const [ryzen] = productosDeEjemplo;

const completo: Record<string, string> = {
  codigo: "",
  nombre: " Mouse Logitech G305 ",
  categoria: "Mouses",
  costo: "38.000",
  precio: "54.000",
  minimo: "3",
  sector: "B",
  estante: "2",
};

function formulario(campos: Record<string, string> = {}, codigos = ["7791234500134"]) {
  const formData = new FormData();
  for (const [campo, valor] of Object.entries({ ...completo, ...campos })) {
    formData.set(campo, valor);
  }
  for (const codigo of codigos) formData.append("codigosBarras", codigo);
  return formData;
}

const agregar = (formData: FormData) =>
  agregarProductoAction(categoriasDeEjemplo, { status: "idle" }, formData);

describe("agregarProductoAction", () => {
  const crear = vi.spyOn(productosService, "crear");

  beforeEach(() => {
    crear.mockReset();
    crear.mockResolvedValue(ryzen);
  });

  it("crea el producto con el id de su categoría y devuelve el producto guardado", async () => {
    const resultado = await agregar(formulario());

    expect(crear).toHaveBeenCalledWith({
      nombre: "Mouse Logitech G305",
      categoriaId: 7,
      codigosBarras: ["7791234500134"],
      costoUnitario: 38000,
      precioUnitario: 54000,
      stockMinimo: 3,
      ubicacion: { sector: "Sector B", estante: "Estante 2" },
    });
    expect(resultado).toEqual({ status: "ok", producto: ryzen });
  });

  it("suma el código que quedó escrito sin Enter", async () => {
    await agregar(formulario({ codigo: "7791234500135" }));

    expect(crear).toHaveBeenCalledWith(
      expect.objectContaining({ codigosBarras: ["7791234500134", "7791234500135"] }),
    );
  });

  it("deja guardar un precio por debajo del costo", async () => {
    const resultado = await agregar(formulario({ precio: "30.000" }));

    expect(resultado.status).toBe("ok");
  });

  it("marca cada campo obligatorio sin llamar al servicio", async () => {
    const vacio = { nombre: "", categoria: "", costo: "", precio: "", minimo: "", sector: "" };

    const resultado = await agregar(formulario(vacio, []));

    expect(resultado).toEqual({
      status: "error",
      fieldErrors: {
        codigos: "Escaneá o escribí al menos un código de barras.",
        nombre: "Escribí el nombre del producto.",
        categoria: "Elegí la categoría.",
        costo: "Escribí el costo en números, por ejemplo 21.000.",
        precio: "Escribí el precio en números, por ejemplo 30.000.",
        minimo: "Escribí un número entero, 0 o más.",
      },
    });
    expect(crear).not.toHaveBeenCalled();
  });

  it("rechaza sin llamar al servicio un nombre de más de 150 caracteres", async () => {
    const resultado = await agregar(formulario({ nombre: "a".repeat(151) }));

    expect(resultado).toEqual({
      status: "error",
      fieldErrors: { nombre: "Escribí el nombre del producto." },
    });
    expect(crear).not.toHaveBeenCalled();
  });

  it("lleva cada error del servidor a su campo", async () => {
    crear.mockRejectedValue(
      errorDeApi(400, {
        errors: {
          codigosBarras: ["El código ya es de otro producto."],
          categoriaId: ["La categoría no existe."],
          precioUnitario: ["El precio no puede ser negativo."],
        },
      }),
    );

    const resultado = await agregar(formulario());

    expect(resultado).toEqual({
      status: "error",
      fieldErrors: {
        codigos: "El código ya es de otro producto.",
        categoria: "La categoría no existe.",
        precio: "El precio no puede ser negativo.",
      },
    });
  });

  it("devuelve como mensaje general un error del servidor sin campo que lo muestre", async () => {
    crear.mockRejectedValue(
      errorDeApi(400, { detail: "Ubicación inválida.", errors: { ubicacion: ["No existe."] } }),
    );

    expect(await agregar(formulario())).toEqual({
      status: "error",
      message: "Ubicación inválida.",
    });
  });

  it("avisa si no se pudo conectar con el servidor", async () => {
    crear.mockRejectedValue(errorDeApi(503, {}));

    expect(await agregar(formulario())).toEqual({ status: "error", message: NO_CONNECTION_MSG });
  });
});

describe("editarProductoAction", () => {
  const actualizar = vi.spyOn(productosService, "actualizar");

  beforeEach(() => {
    actualizar.mockReset();
    actualizar.mockResolvedValue(ryzen);
  });

  it("actualiza el producto indicado y devuelve el producto guardado", async () => {
    const resultado = await editarProductoAction(
      ryzen.id,
      categoriasDeEjemplo,
      { status: "idle" },
      formulario({ sector: "" }),
    );

    expect(actualizar).toHaveBeenCalledWith(
      ryzen.id,
      expect.objectContaining({ nombre: "Mouse Logitech G305", ubicacion: null }),
    );
    expect(resultado).toEqual({ status: "ok", producto: ryzen });
  });

  it("no llama al servicio si un campo es inválido", async () => {
    const resultado = await editarProductoAction(
      ryzen.id,
      categoriasDeEjemplo,
      { status: "idle" },
      formulario({ minimo: "1,5" }),
    );

    expect(resultado).toEqual({
      status: "error",
      fieldErrors: { minimo: "Escribí un número entero, 0 o más." },
    });
    expect(actualizar).not.toHaveBeenCalled();
  });

  it("devuelve el detail de un producto que ya no existe", async () => {
    actualizar.mockRejectedValue(errorDeApi(404, { detail: "No existe el producto." }));

    const resultado = await editarProductoAction(
      999,
      categoriasDeEjemplo,
      { status: "idle" },
      formulario(),
    );

    expect(resultado).toEqual({ status: "error", message: "No existe el producto." });
  });
});
