import type { MovimientoStockCrearDTO } from "../models/MovimientoStockCrearDTO";
import { productosService } from "../services/productos.service";
import type { EstadoAccionProducto, FormularioMovimiento } from "../types/productos.types";
import { movimientoInicial, validarMovimiento } from "../utils/stock.utils";
import { errorDelServidor } from "../../../shared/lib/error-del-servidor";

type CampoMovimiento = "cantidad" | "proveedor" | "motivo";
export type EstadoAjustarStock = EstadoAccionProducto<CampoMovimiento>;

const campoDe: Partial<Record<keyof MovimientoStockCrearDTO, CampoMovimiento>> = {
  cantidad: "cantidad",
  proveedorId: "proveedor",
  motivo: "motivo",
};

export async function ajustarStockAction(
  id: number,
  _prev: EstadoAjustarStock,
  formData: FormData,
): Promise<EstadoAjustarStock> {
  const form: FormularioMovimiento = {
    ...movimientoInicial,
    ...(Object.fromEntries(formData) as Partial<FormularioMovimiento>),
  };
  const { valido, movimiento } = validarMovimiento(form);

  if (!movimiento) {
    const fieldErrors: Partial<Record<CampoMovimiento, string>> = {};
    if (!valido.cantidad) fieldErrors.cantidad = "Escribí un número entero mayor que cero.";
    if (!valido.motivo) fieldErrors.motivo = "Escribí el motivo del movimiento.";
    return { status: "error", fieldErrors };
  }

  try {
    return { status: "ok", producto: await productosService.registrarMovimiento(id, movimiento) };
  } catch (error) {
    return errorDelServidor(error, campoDe);
  }
}
