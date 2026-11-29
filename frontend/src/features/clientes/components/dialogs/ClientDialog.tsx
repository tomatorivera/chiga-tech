import type { ClienteDTO } from "../../models/ClienteDTO";
import type { DialogoCliente } from "../../types/clientes.types";
import { AgregarClienteDialog } from "./AgregarClienteDialog";

interface ClientDialogProps {
  dialogo: DialogoCliente | null;
  onClose: () => void;
  onAgregado: (cliente: ClienteDTO) => Promise<void>;
}

export function ClientDialog({ dialogo, onClose, onAgregado }: ClientDialogProps) {
  if (dialogo?.tipo === "alta") {
    return <AgregarClienteDialog onClose={onClose} onAgregado={onAgregado} />;
  }
  return null;
}
