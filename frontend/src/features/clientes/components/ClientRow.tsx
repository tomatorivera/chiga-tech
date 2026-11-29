import { TriangleAlert } from "lucide-react";
import { RowArrowCell } from "../../../shared/components/table/RowArrowCell";
import { RowTrigger } from "../../../shared/components/table/RowTrigger";
import { SelectableRow } from "../../../shared/components/table/SelectableRow";
import { formatPrice } from "../../../shared/utils/format";
import type { ClienteDTO } from "../models/ClienteDTO";
import {
  alertaDeCredito,
  formatearDocumento,
  iniciales,
  nombreDeTipoDocumento,
  textoDeSaldo,
} from "../utils/clientes.utils";
import { DETALLE_CLIENTE_ID } from "./ClientDetailPanel";

interface ClientRowProps {
  cliente: ClienteDTO;
  seleccionado: boolean;
  animar: boolean;
  onSelect: (cliente: ClienteDTO, activador: HTMLButtonElement) => void;
}

function describirEstado(cliente: ClienteDTO): { texto: string; className: string } {
  if (cliente.esConsumidorFinal) return { texto: "Cliente del sistema", className: "text-muted" };
  if (cliente.estado === "Inactivo") {
    return { texto: "Deshabilitado", className: "text-danger-ink" };
  }
  return { texto: "Habilitado", className: "text-success-ink max-[639px]:hidden" };
}

export function ClientRow({ cliente, seleccionado, animar, onSelect }: ClientRowProps) {
  const inactivo = cliente.estado === "Inactivo";
  const nombre = cliente.nombreRazonSocial;
  const estado = describirEstado(cliente);
  const { texto: saldo, colorClassName } = textoDeSaldo(cliente.cuentaCorriente);
  const alerta = !inactivo && cliente.cuentaCorriente && alertaDeCredito(cliente.cuentaCorriente);

  return (
    <SelectableRow
      selected={seleccionado}
      onSelect={(activador) => onSelect(cliente, activador)}
      animate={animar}
      className="max-[639px]:flex max-[639px]:items-stretch max-[639px]:rounded-lg"
    >
      {/* oxlint-disable-next-line jsx-a11y/control-has-associated-label -- el rótulo es el del RowTrigger */}
      <td className="h-16 px-3 py-2 max-[639px]:flex max-[639px]:h-auto max-[639px]:min-h-15 max-[639px]:min-w-0 max-[639px]:flex-auto max-[639px]:items-center max-[639px]:p-2">
        <div className="grid min-w-0 grid-cols-[auto_minmax(0,1fr)] items-center gap-x-3">
          <span
            aria-hidden="true"
            className="row-span-2 inline-flex size-9 items-center justify-center rounded-full bg-surface-sunken text-sm font-bold text-ink-soft max-[639px]:hidden"
          >
            {iniciales(nombre)}
          </span>
          <RowTrigger
            label={`Ver detalles de ${nombre}`}
            selected={seleccionado}
            controls={DETALLE_CLIENTE_ID}
            className={`truncate max-[639px]:line-clamp-2 max-[639px]:whitespace-normal ${
              inactivo ? "text-muted" : seleccionado ? "text-brand" : "text-ink"
            }`}
          >
            {nombre}
          </RowTrigger>
          <span className={`text-[13px] font-semibold ${estado.className}`}>{estado.texto}</span>
        </div>
      </td>
      <td
        className={`px-3 py-2 whitespace-nowrap tabular-nums max-[639px]:hidden ${
          inactivo ? "text-muted" : "text-ink"
        }`}
      >
        {cliente.tipoDocumento && cliente.nroDocumento ? (
          <span className="inline-flex items-center gap-2">
            <abbr
              title={nombreDeTipoDocumento(cliente.tipoDocumento)}
              className="rounded-md bg-surface-sunken px-1.75 py-px text-[13px] font-bold text-ink-soft no-underline"
            >
              {cliente.tipoDocumento}
            </abbr>
            {formatearDocumento(cliente.tipoDocumento, cliente.nroDocumento)}
          </span>
        ) : (
          <span className="text-muted">Sin documento</span>
        )}
      </td>
      <td
        className={`truncate px-3 py-2 @max-3xl:hidden max-[639px]:hidden ${
          inactivo ? "text-muted" : "text-ink-soft"
        }`}
      >
        {cliente.condicionIva}
      </td>
      <td className="px-3 py-2 text-right leading-tight whitespace-nowrap tabular-nums max-[639px]:flex max-[639px]:flex-none max-[639px]:flex-col max-[639px]:items-end max-[639px]:justify-center max-[639px]:p-2">
        <span className={`inline-flex items-center gap-1.5 font-semibold ${colorClassName}`}>
          {alerta && <TriangleAlert size={16} strokeWidth={2.2} aria-hidden="true" />}
          {saldo}
        </span>
        <span className="block text-[13px] text-muted">
          {cliente.cuentaCorriente
            ? `límite: ${formatPrice(cliente.cuentaCorriente.limiteCredito)}`
            : "solo contado"}
        </span>
      </td>
      <RowArrowCell selected={seleccionado} className="@max-[480px]:hidden max-[639px]:hidden" />
    </SelectableRow>
  );
}
