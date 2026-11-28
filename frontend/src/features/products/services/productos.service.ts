import type { ProductoDTO } from "../models/ProductoDTO";
import { coincideBusqueda } from "../utils/productos.utils";
import { productosDeEjemplo } from "./productos.mock-data";

export interface IProductosService {
  buscar: (busqueda?: string) => Promise<ProductoDTO[]>;
}

const esperarRespuesta = () => new Promise<void>((resolve) => setTimeout(resolve, 350));

export const productosMockService: IProductosService = {
  buscar: async (busqueda = ""): Promise<ProductoDTO[]> => {
    await esperarRespuesta();

    return productosDeEjemplo
      .filter((producto) => coincideBusqueda(producto, busqueda))
      .sort((a, b) => a.nombre.localeCompare(b.nombre, "es", { sensitivity: "base" }))
      .slice(0, 20);
  },
};

export const productosService: IProductosService = productosMockService;
