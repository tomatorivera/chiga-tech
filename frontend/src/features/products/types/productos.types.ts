import type { ProductoDTO } from "../models/ProductoDTO";

export type FiltroProductos = "Todos" | "Stock bajo" | "Inactivos";

export interface FiltrosProductos {
  familia: string;
  estado: FiltroProductos;
}

export interface GrupoCategoriaProductos {
  nombre: string;
  productos: ProductoDTO[];
  cantidadStockBajo: number;
}

export interface GrupoFamiliaProductos {
  nombre: string;
  categorias: GrupoCategoriaProductos[];
  cantidadProductos: number;
}
