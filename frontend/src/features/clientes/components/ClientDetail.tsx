import { Ban, IdCard, ReceiptText, TriangleAlert } from "lucide-react";
import { DetailField } from "../../../shared/components/DetailField";
import { Notice } from "../../../shared/components/Notice";
import { formatPrice } from "../../../shared/utils/format";
import type { ClienteDTO } from "../models/ClienteDTO";
import { alertaDeCredito, formatearDocumento, textoDeSaldo } from "../utils/clientes.utils";

const SIN_CUENTA_CORRIENTE = "No tiene. Solo puede comprar al contado.";
const SIN_CUENTA_CORRIENTE_DEL_SISTEMA =
  "Consumidor Final no tiene cuenta corriente: representa a quien no se registra y solo compra al contado.";

interface ClientDetailProps {
  cliente: ClienteDTO;
}

export function ClientDetail({ cliente }: ClientDetailProps) {
  const inactivo = cliente.estado === "Inactivo";
  const { cuentaCorriente } = cliente;
  const saldo = textoDeSaldo(cuentaCorriente);
  const alerta = !inactivo && cuentaCorriente ? alertaDeCredito(cuentaCorriente) : null;
  const documento =
    cliente.tipoDocumento && cliente.nroDocumento
      ? `${cliente.tipoDocumento} ${formatearDocumento(cliente.tipoDocumento, cliente.nroDocumento)}`
      : null;

  return (
    <>
      {inactivo && (
        <Notice tone="danger" icon={Ban} title="Cliente deshabilitado">
          {cliente.motivoBaja && <span>Motivo de baja: {cliente.motivoBaja}</span>}
          <span className="text-sm text-ink-soft">
            Para venderle hace falta el código de un supervisor.
          </span>
        </Notice>
      )}
      {alerta && (
        <Notice
          tone={alerta.excedido ? "danger" : "warning"}
          icon={TriangleAlert}
          title={alerta.titulo}
        >
          <span className="text-ink-soft">{alerta.texto}</span>
        </Notice>
      )}

      <div className="flex flex-col gap-1 rounded-xl bg-canvas p-4">
        {cuentaCorriente ? (
          <dl className="flex flex-col gap-1">
            <dt className="detail-label">Saldo de la cuenta corriente</dt>
            <dd
              className={`inline-flex items-center gap-2 detail-highlight ${saldo.colorClassName}`}
            >
              {alerta && <TriangleAlert size={22} strokeWidth={2.2} aria-hidden="true" />}
              {saldo.texto}
            </dd>
            <dd className="text-sm text-ink-soft tabular-nums">
              Límite de crédito: {formatPrice(cuentaCorriente.limiteCredito)}
            </dd>
          </dl>
        ) : (
          <dl className="flex flex-col gap-1">
            <dt className="detail-label">Cuenta corriente</dt>
            <dd className="text-ink-soft">
              {cliente.esConsumidorFinal ? SIN_CUENTA_CORRIENTE_DEL_SISTEMA : SIN_CUENTA_CORRIENTE}
            </dd>
          </dl>
        )}
      </div>

      <dl className="flex flex-col gap-4">
        <DetailField
          icon={IdCard}
          label="Documento"
          valueClassName={`tabular-nums ${documento && !inactivo ? "text-ink" : "text-muted"}`}
        >
          {documento ?? "Sin documento"}
        </DetailField>
        <DetailField
          icon={ReceiptText}
          label="Condición frente al IVA"
          valueClassName={inactivo ? "text-muted" : "text-ink"}
        >
          {cliente.condicionIva}
        </DetailField>
      </dl>
    </>
  );
}
