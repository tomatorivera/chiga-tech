import { errorDeApi } from "../../../shared/lib/http";
import type { ProductoDTO } from "../models/ProductoDTO";
import type { ProductoGuardarDTO } from "../models/ProductoGuardarDTO";
import { coincideBusqueda } from "../utils/productos.utils";
import { categoriasDeEjemplo, productosDeEjemplo } from "./productos.mock-data";
import type { IProductosService } from "./productos.service";

const LIMITE_BUSQUEDA = 20;

const esperarRespuesta = () =>
  new Promise<void>((resolve) => setTimeout(resolve, 300 + Math.random() * 300));

const noEncontrado = (detail: string) => errorDeApi(404, { title: "Not Found", detail });

const errorDeValidacion = (campo: keyof ProductoGuardarDTO, mensaje: string) =>
  errorDeApi(400, {
    title: "One or more validation errors occurred.",
    errors: { [campo]: [mensaje] },
  });

// Imita al backend en memoria: cada instancia tiene su propia copia de los productos.
export function crearProductosMockService(
  productos: ProductoDTO[] = structuredClone(productosDeEjemplo),
  esperar: () => Promise<void> = esperarRespuesta,
): IProductosService {
  const obtener = (id: number) => {
    const producto = productos.find((actual) => actual.id === id);
    if (!producto) throw noEncontrado("No existe el producto.");
    return producto;
  };

  const datosDe = ({ categoriaId, ...dto }: ProductoGuardarDTO, id?: number) => {
    const categoria = categoriasDeEjemplo.find((actual) => actual.id === categoriaId);
    if (!categoria) throw errorDeValidacion("categoriaId", "La categoría no existe.");

    for (const otro of productos.filter((actual) => actual.id !== id)) {
      const repetido = otro.codigosBarras.find((codigo) => dto.codigosBarras.includes(codigo));
      if (repetido) {
        throw errorDeValidacion(
          "codigosBarras",
          `El código ${repetido} ya es de «${otro.nombre}».`,
        );
      }
    }
    return { ...dto, familia: categoria.familia, categoria: categoria.nombre };
  };

  const cambiar = async (id: number, cambio: (producto: ProductoDTO) => void) => {
    await esperar();
    const producto = obtener(id);
    cambio(producto);
    return structuredClone(producto);
  };

  return {
    buscar: async (busqueda = "") => {
      await esperar();
      return structuredClone(
        productos
          .filter((producto) => coincideBusqueda(producto, busqueda))
          .sort((a, b) => a.nombre.localeCompare(b.nombre, "es", { sensitivity: "base" }))
          .slice(0, LIMITE_BUSQUEDA),
      );
    },

    obtenerPorCodigo: async (codigo) => {
      await esperar();
      const producto = productos.find((actual) => actual.codigosBarras.includes(codigo));
      if (!producto) throw noEncontrado("No hay un producto con ese código.");
      return structuredClone(producto);
    },

    listarCategorias: async () => {
      await esperar();
      return structuredClone(categoriasDeEjemplo);
    },

    crear: async (dto) => {
      await esperar();
      const nuevo: ProductoDTO = {
        ...datosDe(dto),
        id: Math.max(0, ...productos.map((producto) => producto.id)) + 1,
        stockActual: 0,
        estado: "Activo",
        motivoBaja: null,
      };
      productos.push(nuevo);
      return structuredClone(nuevo);
    },

    actualizar: (id, dto) => cambiar(id, (producto) => Object.assign(producto, datosDe(dto, id))),

    registrarMovimiento: (id, { cantidad }) =>
      cambiar(id, (producto) => {
        producto.stockActual += cantidad;
      }),

    darDeBaja: (id, motivo) =>
      cambiar(id, (producto) =>
        Object.assign(producto, { estado: "Inactivo", motivoBaja: motivo }),
      ),

    reactivar: (id) =>
      cambiar(id, (producto) => Object.assign(producto, { estado: "Activo", motivoBaja: null })),
  };
}

export const productosMockService = crearProductosMockService();
