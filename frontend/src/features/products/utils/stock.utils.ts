import { plural } from "../../../shared/utils/format";
import type { ProductoDTO } from "../models/ProductoDTO";

type EstadoStock = "normal" | "bajo" | "sinStock" | "negativo";
type StockProducto = Pick<ProductoDTO, "estado" | "stockActual" | "stockMinimo">;

const unidades = (cantidad: number) => plural(cantidad, "unidad", "unidades");

export function tieneStockBajo({ estado, stockActual, stockMinimo }: StockProducto): boolean {
  return estado === "Activo" && stockActual <= stockMinimo;
}

function obtenerEstadoStock(stock: number, minimo: number): EstadoStock {
  if (stock < 0) return "negativo";
  if (stock === 0) return "sinStock";
  if (stock <= minimo) return "bajo";
  return "normal";
}

export function presentarStock(producto: StockProducto) {
  const estado = obtenerEstadoStock(producto.stockActual, producto.stockMinimo);
  const agotado = estado === "sinStock" || estado === "negativo";
  const alerta = tieneStockBajo(producto);

  let colorClassName = "text-ink";
  if (producto.estado === "Inactivo") colorClassName = "text-muted";
  else if (agotado) colorClassName = "text-danger-ink";
  else if (alerta) colorClassName = "text-warning-ink";

  return { estado, agotado, alerta, colorClassName };
}

export function obtenerTextoStock(stock: number): string {
  if (stock === -1) return "Falta 1";
  if (stock < 0) return `Faltan ${-stock}`;
  if (stock === 0) return "Sin stock";
  if (stock === 1) return "Queda 1";
  return `Quedan ${stock}`;
}

export function describirStock(stock: number): string {
  if (stock === -1) return "Falta 1 unidad";
  if (stock < 0) return `Faltan ${unidades(-stock)}`;
  if (stock === 0) return "Sin stock";
  return unidades(stock);
}

export function describirStockMinimo(minimo: number): string {
  return `Stock mínimo: ${unidades(minimo)}`;
}

export function describirAlerta(
  { stockActual, stockMinimo }: StockProducto,
  estado: EstadoStock,
): { titulo: string; texto: string } {
  const minimo = `el mínimo es ${unidades(stockMinimo)}.`;

  if (estado === "negativo") {
    const vendidas =
      stockActual === -1 ? "Se vendió 1 unidad" : `Se vendieron ${unidades(-stockActual)}`;
    return { titulo: "Stock negativo", texto: `${vendidas} más de las que había.` };
  }
  if (estado === "sinStock")
    return { titulo: "Sin stock", texto: `No quedan unidades y ${minimo}` };

  const quedan = stockActual === 1 ? "Queda 1 unidad" : `Quedan ${unidades(stockActual)}`;
  return { titulo: "Stock bajo", texto: `${quedan} y ${minimo}` };
}
