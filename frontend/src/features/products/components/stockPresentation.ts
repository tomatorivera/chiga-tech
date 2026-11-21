import type { ProductoDTO } from "../models/ProductoDTO";
import { obtenerEstadoStock } from "../utils/productos.utils";

export interface PresentacionStock {
  alerta: boolean;
  agotado: boolean;
  colorClassName: string;
}

export function presentarStock(producto: ProductoDTO): PresentacionStock {
  const estado = obtenerEstadoStock(producto.stockActual, producto.stockMinimo);
  const inactivo = producto.estado === "Inactivo";
  const agotado = estado === "sinStock" || estado === "negativo";
  const alerta = !inactivo && estado !== "normal";

  let colorClassName = "text-ink";
  if (inactivo) colorClassName = "text-muted";
  else if (agotado) colorClassName = "text-danger-ink";
  else if (alerta) colorClassName = "text-warning-ink";

  return { alerta, agotado, colorClassName };
}
