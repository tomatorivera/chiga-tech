import { Users, Wallet } from "lucide-react";
import { KpiCard } from "../../../shared/components/kpi/KpiCard";
import { KpiGrid } from "../../../shared/components/kpi/KpiGrid";
import { formatPrice, plural } from "../../../shared/utils/format";
import type { ClienteDTO } from "../models/ClienteDTO";

interface ClientKpisProps {
  catalogo: readonly ClienteDTO[];
}

export function ClientKpis({ catalogo }: ClientKpisProps) {
  const registrados = catalogo.filter((cliente) => !cliente.esConsumidorFinal);
  const habilitados = registrados.filter((cliente) => cliente.estado === "Activo").length;
  const deudas = catalogo.flatMap((cliente) => {
    const saldo = cliente.cuentaCorriente?.saldo ?? 0;
    return saldo > 0 ? [saldo] : [];
  });
  const totalAdeudado = deudas.reduce((total, saldo) => total + saldo, 0);

  return (
    <KpiGrid>
      <KpiCard label="Clientes registrados" icon={Users} tone="primary" value={registrados.length}>
        <strong className="font-bold text-success-ink">
          {plural(habilitados, "habilitado", "habilitados")}
        </strong>{" "}
        y {plural(registrados.length - habilitados, "deshabilitado", "deshabilitados")}
      </KpiCard>
      <KpiCard
        label="Total adeudado"
        icon={Wallet}
        tone="warning"
        value={formatPrice(totalAdeudado)}
      >
        <strong className="font-bold text-warning-ink">
          {plural(deudas.length, "cliente", "clientes")}
        </strong>{" "}
        con deuda en su cuenta corriente
      </KpiCard>
    </KpiGrid>
  );
}
