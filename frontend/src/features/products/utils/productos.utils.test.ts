import { describe, expect, it } from "vitest";
import { productosDeEjemplo } from "../services/productos.mock-data";
import {
  agruparPorFamilia,
  codigosExistentesDe,
  filtrarProductos,
  formatearUbicacion,
  formularioDe,
  parsearMonto,
  precioBajoCosto,
  validarFormularioProducto,
} from "./productos.utils";

describe("filtrarProductos", () => {
  it("combina familia y estado, y no incluye productos inactivos en stock bajo", () => {
    const productos = filtrarProductos(productosDeEjemplo, {
      familia: "Hardware",
      estado: "Stock bajo",
    });

    expect(productos.map((producto) => producto.nombre)).toEqual([
      "AMD Radeon RX 7600",
      "Corsair Vengeance 32GB DDR5",
      "Kingston NV3 2TB",
      "Fuente Cooler Master 650W",
    ]);
  });

  it("filtra productos inactivos sin depender del stock", () => {
    const productos = filtrarProductos(productosDeEjemplo, {
      familia: "",
      estado: "Inactivos",
    });

    expect(productos.map((producto) => producto.nombre)).toEqual([
      "Intel Core i3-12100F",
      "Mouse Genius DX-110",
    ]);
  });
});

describe("agruparPorFamilia", () => {
  it("ordena familias y categorías, y cuenta productos y stock bajo activo", () => {
    const grupos = agruparPorFamilia(productosDeEjemplo);

    expect(grupos.map(({ nombre }) => nombre)).toEqual(["Hardware", "Periféricos"]);
    expect(grupos[0].cantidadProductos).toBe(11);
    expect(grupos[0].categorias.map(({ nombre }) => nombre)).toEqual([
      "Almacenamiento",
      "CPUs",
      "Fuentes",
      "Gabinetes",
      "GPUs",
      "Memorias RAM",
    ]);
    expect(grupos[0].categorias.map(({ cantidadStockBajo }) => cantidadStockBajo)).toEqual([
      1, 0, 1, 0, 1, 1,
    ]);
  });
});

describe("formatearUbicacion", () => {
  it("une sector y estante, o devuelve null si no hay ubicación", () => {
    expect(formatearUbicacion({ sector: "A", estante: "3" })).toBe("A · 3");
    expect(formatearUbicacion(null)).toBeNull();
  });
});

describe("parsearMonto", () => {
  it("interpreta el formato local con puntos de miles y coma decimal", () => {
    expect(parsearMonto("21.000")).toBe(21000);
    expect(parsearMonto(" 21,5 ")).toBe(21.5);
    expect(parsearMonto("0")).toBe(0);
  });

  it("rechaza lo vacío y lo que no es un número", () => {
    expect(parsearMonto("")).toBeNull();
    expect(parsearMonto("abc")).toBeNull();
    expect(parsearMonto("-5")).toBeNull();
    expect(parsearMonto("1e3")).toBeNull();
  });
});

describe("validarFormularioProducto", () => {
  const familias = agruparPorFamilia(productosDeEjemplo);
  const completo = {
    codigo: "",
    nombre: " Mouse Logitech G305 ",
    categoria: "Mouses",
    costo: "38.000",
    precio: "54.000,5",
    minimo: "3",
    sector: "",
    estante: "1",
  };

  it("arma los datos con la familia de la categoría y sin ubicación si no hay sector", () => {
    const { datos } = validarFormularioProducto(completo, ["7791234500134"], {}, familias);

    expect(datos).toEqual({
      codigos: ["7791234500134"],
      nombre: "Mouse Logitech G305",
      familia: "Periféricos",
      categoria: "Mouses",
      costoUnitario: 38000,
      precioUnitario: 54000.5,
      stockMinimo: 3,
      ubicacion: null,
    });
  });

  it("suma el código escrito sin Enter y rechaza uno que ya es de otro producto", () => {
    const conPendiente = { ...completo, codigo: "7791234500135" };

    expect(validarFormularioProducto(conPendiente, [], {}, familias).datos?.codigos).toEqual([
      "7791234500135",
    ]);

    const { valido, datos } = validarFormularioProducto(
      conPendiente,
      ["7791234500134"],
      { "7791234500135": "AMD Ryzen 5 7600" },
      familias,
    );
    expect(valido.codigos).toBe(false);
    expect(datos).toBeNull();
  });

  it("marca inválidos los montos mal escritos, el mínimo no entero y la categoría inexistente", () => {
    const { valido, datos } = validarFormularioProducto(
      { ...completo, costo: "abc", precio: "", minimo: "1,5", categoria: "Inexistente" },
      ["7791234500134"],
      {},
      familias,
    );

    expect(valido).toEqual({
      codigos: true,
      nombre: true,
      categoria: false,
      costo: false,
      precio: false,
      minimo: false,
    });
    expect(datos).toBeNull();
  });
});

describe("formularioDe", () => {
  it("arma el formulario con los montos en formato local y la ubicación sin su prefijo", () => {
    const [ryzen] = productosDeEjemplo;

    expect(formularioDe({ ...ryzen, costoUnitario: 21000.5 })).toEqual({
      codigo: "",
      nombre: "AMD Ryzen 5 7600",
      categoria: "CPUs",
      costo: "21.000,5",
      precio: "320.000",
      minimo: "2",
      sector: "A",
      estante: "1",
    });
  });

  it("deja el sector vacío cuando el producto no tiene ubicación", () => {
    const formulario = formularioDe({ ...productosDeEjemplo[0], ubicacion: null });

    expect(formulario).toMatchObject({ sector: "", estante: "1" });
  });

  it("devuelve montos que parsearMonto vuelve a leer igual", () => {
    for (const producto of productosDeEjemplo) {
      const { costo, precio } = formularioDe(producto);

      expect(parsearMonto(costo)).toBe(producto.costoUnitario);
      expect(parsearMonto(precio)).toBe(producto.precioUnitario);
    }
  });
});

describe("precioBajoCosto", () => {
  it("avisa solo cuando el precio es menor que el costo", () => {
    expect(precioBajoCosto({ costo: "38.000", precio: "30.000" })).toBe(true);
    expect(precioBajoCosto({ costo: "38.000", precio: "38.000" })).toBe(false);
    expect(precioBajoCosto({ costo: "38.000", precio: "54.000" })).toBe(false);
  });

  it("no avisa mientras falta un monto o está mal escrito", () => {
    expect(precioBajoCosto({ costo: "", precio: "30.000" })).toBe(false);
    expect(precioBajoCosto({ costo: "38.000", precio: "abc" })).toBe(false);
  });
});

describe("codigosExistentesDe", () => {
  it("mapea cada código al producto y deja afuera al producto excluido", () => {
    const todos = codigosExistentesDe(productosDeEjemplo);
    const sinRyzen = codigosExistentesDe(productosDeEjemplo, 1);

    expect(todos["7791234500011"]).toBe("AMD Ryzen 5 7600");
    expect(sinRyzen["7791234500011"]).toBeUndefined();
    expect(sinRyzen["7791234500013"]).toBe("Intel Core i5-14400F");
  });
});
