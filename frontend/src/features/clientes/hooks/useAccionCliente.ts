import { useAccionDeFormulario } from "../../../shared/hooks/useAccionDeFormulario";
import type { ClienteDTO } from "../models/ClienteDTO";
import type { EstadoAccionCliente } from "../types/clientes.types";

type AccionCliente<TCampo extends string> = (
  prev: EstadoAccionCliente<TCampo>,
  formData: FormData,
) => Promise<EstadoAccionCliente<TCampo>>;

export function useAccionCliente<TCampo extends string>(
  accion: AccionCliente<TCampo>,
  onExito: (cliente: ClienteDTO) => Promise<void>,
) {
  return useAccionDeFormulario<EstadoAccionCliente<TCampo>>(
    accion,
    { status: "idle" },
    ({ cliente }) => onExito(cliente),
  );
}
