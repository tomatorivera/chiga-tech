import { errorDelServidor } from "../../../shared/lib/error-del-servidor";
import { motivoValido } from "../../../shared/utils/motivo";
import { clientesService } from "../services/clientes.service";
import type { EstadoAccionCliente } from "../types/clientes.types";

export type EstadoDarDeBaja = EstadoAccionCliente<"motivo">;

export async function darDeBajaAction(
  id: number,
  _prev: EstadoDarDeBaja,
  formData: FormData,
): Promise<EstadoDarDeBaja> {
  const motivo = formData.get("motivo");
  if (typeof motivo !== "string" || !motivoValido(motivo)) {
    return { status: "error", fieldErrors: { motivo: "Escribí el motivo de la baja." } };
  }

  try {
    return { status: "ok", cliente: await clientesService.darDeBaja(id, motivo.trim()) };
  } catch (error) {
    return errorDelServidor(error, { motivo: "motivo" });
  }
}
