import { DetailPanel } from "../../../shared/components/DetailPanel";
import type { DetailPanelState } from "../../../shared/hooks/useDetailPanel";
import type { ClienteDTO } from "../models/ClienteDTO";
import { ClientDetail } from "./ClientDetail";

export const DETALLE_CLIENTE_ID = "detalle-cliente";

function describirContexto(cliente: ClienteDTO): string {
  if (cliente.esConsumidorFinal) return "Cliente del sistema";
  return cliente.tipoDocumento === "CUIT" ? "Cliente con CUIT" : "Cliente";
}

interface ClientDetailPanelProps {
  panel: DetailPanelState<ClienteDTO>;
}

export function ClientDetailPanel({ panel }: ClientDetailPanelProps) {
  const cliente = panel.shown;

  return (
    <DetailPanel
      id={DETALLE_CLIENTE_ID}
      panel={panel}
      title={cliente?.nombreRazonSocial}
      context={cliente && describirContexto(cliente)}
    >
      {cliente && <ClientDetail cliente={cliente} />}
    </DetailPanel>
  );
}
