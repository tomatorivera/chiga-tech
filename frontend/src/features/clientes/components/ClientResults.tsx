import { Button } from "../../../shared/components/Button";
import { EmptyState } from "../../../shared/components/EmptyState";
import { TableSkeleton } from "../../../shared/components/table/TableSkeleton";
import type { ClienteDTO } from "../models/ClienteDTO";
import type { FiltroClientes } from "../types/clientes.types";
import { ClientsTable } from "./ClientsTable";

interface ClientResultsProps {
  primeraCarga: boolean;
  cargando: boolean;
  visibles: ClienteDTO[];
  busqueda: string;
  filtro: FiltroClientes;
  seleccionadoId: number | null;
  onSelect: (cliente: ClienteDTO, activador: HTMLButtonElement) => void;
  onMostrarTodos: () => void;
}

export function ClientResults({
  primeraCarga,
  cargando,
  visibles,
  busqueda,
  filtro,
  seleccionadoId,
  onSelect,
  onMostrarTodos,
}: ClientResultsProps) {
  if (primeraCarga) return <TableSkeleton label="Cargando clientes" />;

  if (visibles.length > 0) {
    return (
      <div
        key={filtro}
        className={`transition-opacity motion-safe:animate-results-in ${
          cargando ? "opacity-60" : ""
        }`}
      >
        <ClientsTable clientes={visibles} seleccionadoId={seleccionadoId} onSelect={onSelect} />
      </div>
    );
  }

  if (cargando) return null;

  return (
    <EmptyState
      title={busqueda ? `No hay clientes con «${busqueda}».` : "No hay clientes con este filtro."}
      description={
        busqueda
          ? "Probá con otra parte del nombre o con el número de documento sin puntos."
          : "Cambiá el filtro para ver otros."
      }
      action={<Button onClick={onMostrarTodos}>Mostrar todos los clientes</Button>}
    />
  );
}
