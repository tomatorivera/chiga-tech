import { productosService } from "../services/productos.service";
import type { EstadoAccionProducto } from "../types/productos.types";
import { motivoValido } from "../../../shared/utils/motivo";
import { errorDelServidor } from "../../../shared/lib/error-del-servidor";

export type EstadoDarDeBaja = EstadoAccionProducto<"motivo">;

export async function darDeBajaAction(
  id: number,
  _prev: EstadoDarDeBaja,
  formData: FormData,
): Promise<EstadoDarDeBaja> {
  const motivo = (formData.get("motivo") as string | null) ?? "";

  if (!motivoValido(motivo)) {
    return { status: "error", fieldErrors: { motivo: "Escribí el motivo de la baja." } };
  }

  try {
    return { status: "ok", producto: await productosService.darDeBaja(id, motivo.trim()) };
  } catch (error) {
    return errorDelServidor(error, { motivo: "motivo" });
  }
}
