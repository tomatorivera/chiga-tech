import { describe, expect, it } from "vitest";
import { getErrorMessage, getFieldErrors } from "../../../shared/lib/http";
import type { ProductoDTO } from "../models/ProductoDTO";
import type { ProductoGuardarDTO } from "../models/ProductoGuardarDTO";
import { crearProductosMockService } from "./productos.mock";
import { productosDeEjemplo } from "./productos.mock-data";

const [ryzen] = productosDeEjemplo;

const crear = (productos: ProductoDTO[] = structuredClone(productosDeEjemplo)) =>
  crearProductosMockService(productos, () => Promise.resolve());

const nuevo: ProductoGuardarDTO = {
  nombre: "Mouse Logitech G305",
  categoriaId: 7,
  codigosBarras: ["7791234500134"],
  costoUnitario: 38000,
  precioUnitario: 54000,
  stockMinimo: 3,
  ubicacion: null,
};

const datosDe = ({ nombre, codigosBarras, ubicacion }: ProductoDTO): ProductoGuardarDTO => ({
  ...nuevo,
  nombre,
  codigosBarras,
  ubicacion,
  categoriaId: 1,
});

describe("productosMockService", () => {
  it("busca como mucho 20 productos, ordenados por nombre", async () => {
    const muchos = Array.from({ length: 25 }, (_, indice) => ({
      ...ryzen,
      id: indice + 1,
      nombre: `Producto ${String(25 - indice).padStart(2, "0")}`,
      codigosBarras: [`${indice}`],
    }));

    const productos = await crear(muchos).buscar();

    expect(productos).toHaveLength(20);
    expect(productos[0].nombre).toBe("Producto 01");
    expect(productos[19].nombre).toBe("Producto 20");
  });

  it("devuelve 404 con un código inexistente", async () => {
    const error: unknown = await crear()
      .obtenerPorCodigo("0000000000000")
      .catch((cause: unknown) => cause);

    expect(getErrorMessage(error)).toBe("No hay un producto con ese código.");
    expect(error).toMatchObject({ response: { status: 404 } });
  });

  it("devuelve 404 al cambiar un producto inexistente", async () => {
    await expect(crear().reactivar(999)).rejects.toMatchObject({ response: { status: 404 } });
  });

  it("rechaza un código de barras de otro producto con el error en el campo", async () => {
    const error: unknown = await crear()
      .crear({ ...nuevo, codigosBarras: ["7791234500134", ryzen.codigosBarras[0]] })
      .catch((cause: unknown) => cause);

    expect(error).toMatchObject({ response: { status: 400 } });
    expect(getFieldErrors(error)).toEqual({
      codigosBarras: "El código 7791234500011 ya es de «AMD Ryzen 5 7600».",
    });
  });

  it("da de alta sin stock, activo y con la familia de su categoría, y lo encuentra después", async () => {
    const servicio = crear();

    const creado = await servicio.crear(nuevo);

    expect(creado).toMatchObject({
      id: 16,
      familia: "Periféricos",
      categoria: "Mouses",
      stockActual: 0,
      estado: "Activo",
      motivoBaja: null,
    });
    expect(await servicio.buscar("7791234500134")).toEqual([creado]);
  });

  it("al editar acepta los códigos propios", async () => {
    const actualizado = await crear().actualizar(ryzen.id, {
      ...datosDe(ryzen),
      nombre: "AMD Ryzen 5 7600X",
    });

    expect(actualizado).toMatchObject({ nombre: "AMD Ryzen 5 7600X", categoria: "CPUs" });
  });

  it("suma cada movimiento al stock, aunque lleguen seguidos", async () => {
    const servicio = crear();

    await Promise.all([
      servicio.registrarMovimiento(ryzen.id, {
        tipo: "Ingreso",
        cantidad: 5,
        proveedorId: 1,
        motivo: "Remito 12",
      }),
      servicio.registrarMovimiento(ryzen.id, {
        tipo: "Ajuste",
        cantidad: -2,
        proveedorId: null,
        motivo: "Rotura",
      }),
    ]);

    const [producto] = await servicio.buscar(ryzen.codigosBarras[0]);
    expect(producto.stockActual).toBe(ryzen.stockActual + 3);
  });

  it("da de baja con el motivo y reactiva", async () => {
    const servicio = crear();

    expect(await servicio.darDeBaja(ryzen.id, "Discontinuado.")).toMatchObject({
      estado: "Inactivo",
      motivoBaja: "Discontinuado.",
    });
    expect(await servicio.reactivar(ryzen.id)).toMatchObject({
      estado: "Activo",
      motivoBaja: null,
    });
  });

  it("no comparte su estado con los productos que devuelve", async () => {
    const servicio = crear();
    const [primero] = await servicio.buscar();

    primero.stockActual = 999;

    const [deNuevo] = await servicio.buscar();
    expect(deNuevo.stockActual).not.toBe(999);
  });
});
