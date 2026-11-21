import type { ProductoDTO, UbicacionDTO } from "../models/ProductoDTO";
import type {
  FiltroProductos,
  FiltrosProductos,
  GrupoFamiliaProductos,
} from "../types/productos.types";
import { tieneStockBajo } from "./stock.utils";

const compararNombres = ([a]: [string, unknown], [b]: [string, unknown]) =>
  a.localeCompare(b, "es", { sensitivity: "base" });

export function formatearUbicacion(ubicacion: UbicacionDTO | null): string | null {
  return ubicacion && `${ubicacion.sector} · ${ubicacion.estante}`;
}

function coincideEstado(producto: ProductoDTO, estado: FiltroProductos): boolean {
  if (estado === "Stock bajo") return tieneStockBajo(producto);
  if (estado === "Inactivos") return producto.estado === "Inactivo";
  return true;
}

export function filtrarProductos(
  productos: readonly ProductoDTO[],
  { familia, estado }: FiltrosProductos,
): ProductoDTO[] {
  return productos.filter(
    (producto) => (!familia || producto.familia === familia) && coincideEstado(producto, estado),
  );
}

export function agruparPorFamilia(productos: readonly ProductoDTO[]): GrupoFamiliaProductos[] {
  const familias = new Map<string, Map<string, ProductoDTO[]>>();

  for (const producto of productos) {
    const categorias = familias.get(producto.familia) ?? new Map<string, ProductoDTO[]>();
    categorias.set(producto.categoria, [...(categorias.get(producto.categoria) ?? []), producto]);
    familias.set(producto.familia, categorias);
  }

  return [...familias.entries()].sort(compararNombres).map(([nombre, categorias]) => ({
    nombre,
    cantidadProductos: [...categorias.values()].reduce((total, lista) => total + lista.length, 0),
    categorias: [...categorias.entries()].sort(compararNombres).map(([nombreCategoria, lista]) => ({
      nombre: nombreCategoria,
      productos: lista,
      cantidadStockBajo: lista.filter(tieneStockBajo).length,
    })),
  }));
}
