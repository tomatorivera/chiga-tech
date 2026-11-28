import type { ProductoDTO, UbicacionDTO } from "../models/ProductoDTO";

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

export type DialogoProducto =
  | { tipo: "alta" }
  | { tipo: "ajuste"; producto: ProductoDTO }
  | { tipo: "baja"; producto: ProductoDTO };

export type TipoMovimiento = "Ingreso" | "Ajuste";

export type SentidoAjuste = "Sumar" | "Restar";

export interface FormularioMovimiento {
  tipo: TipoMovimiento;
  sentido: SentidoAjuste;
  cantidad: string;
  proveedor: string;
  motivo: string;
}

export interface MovimientoStock {
  tipo: TipoMovimiento;
  delta: number;
  motivo: string;
  proveedor: string | null;
}

export interface FormularioProducto {
  codigo: string;
  nombre: string;
  categoria: string;
  costo: string;
  precio: string;
  minimo: string;
  sector: string;
  estante: string;
}

export type CampoObligatorioProducto =
  "codigos" | "nombre" | "categoria" | "costo" | "precio" | "minimo";

export interface DatosNuevoProducto {
  codigos: string[];
  nombre: string;
  familia: string;
  categoria: string;
  costoUnitario: number;
  precioUnitario: number;
  stockMinimo: number;
  ubicacion: UbicacionDTO | null;
}
