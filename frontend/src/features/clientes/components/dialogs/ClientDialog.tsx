import type { ClienteDTO } from "../../models/ClienteDTO";
import type { DialogoCliente } from "../../types/clientes.types";
import { AgregarClienteDialog } from "./AgregarClienteDialog";
import { DarDeBajaClienteDialog } from "./DarDeBajaClienteDialog";

interface ClientDialogProps {
  dialogo: DialogoCliente | null;
  onClose: () => void;
  onAgregado: (cliente: ClienteDTO) => Promise<void>;
  onDadoDeBaja: (cliente: ClienteDTO) => Promise<void>;
}

export function ClientDialog({ dialogo, onClose, onAgregado, onDadoDeBaja }: ClientDialogProps) {
  if (dialogo?.tipo === "alta") {
    return <AgregarClienteDialog onClose={onClose} onAgregado={onAgregado} />;
  }
  if (dialogo?.tipo === "baja") {
    return (
      <DarDeBajaClienteDialog
        cliente={dialogo.cliente}
        onClose={onClose}
        onDadoDeBaja={() => onDadoDeBaja(dialogo.cliente)}
      />
    );
  }
  return null;
}
