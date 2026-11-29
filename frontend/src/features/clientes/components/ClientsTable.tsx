import { TableHeaderCell } from "../../../shared/components/table/TableHeaderCell";
import type { ClienteDTO } from "../models/ClienteDTO";
import { ClientRow } from "./ClientRow";

interface ClientsTableProps {
  clientes: ClienteDTO[];
  seleccionadoId: number | null;
  onSelect: (cliente: ClienteDTO, activador: HTMLButtonElement) => void;
}

export function ClientsTable({ clientes, seleccionadoId, onSelect }: ClientsTableProps) {
  return (
    <div className="scroll-thin overflow-x-auto rounded-2xl bg-surface p-3 max-[639px]:p-1">
      <table
        aria-label="Clientes"
        className="w-full table-fixed border-separate border-spacing-0 max-[639px]:block"
      >
        <thead className="max-[639px]:hidden">
          <tr>
            <TableHeaderCell>Nombre del cliente</TableHeaderCell>
            <TableHeaderCell className="w-45">Documento</TableHeaderCell>
            <TableHeaderCell className="w-55 @max-3xl:hidden">
              Condición frente al IVA
            </TableHeaderCell>
            <TableHeaderCell className="w-40 text-right">Cuenta corriente</TableHeaderCell>
            <TableHeaderCell className="w-12 @max-[480px]:hidden">
              <span className="sr-only">Ver en el panel</span>
            </TableHeaderCell>
          </tr>
        </thead>
        <tbody className="max-[639px]:block">
          {clientes.map((cliente) => (
            <ClientRow
              key={cliente.id}
              cliente={cliente}
              seleccionado={cliente.id === seleccionadoId}
              animar
              onSelect={onSelect}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
}
