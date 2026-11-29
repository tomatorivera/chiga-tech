import type { RefObject } from "react";
import { Ban, Wallet } from "lucide-react";
import { SearchField } from "../../../shared/components/form/SearchField";
import { SegmentedControl } from "../../../shared/components/form/SegmentedControl";
import type { SegmentedOption } from "../../../shared/types/components.types";
import { plural } from "../../../shared/utils/format";
import type { ClienteDTO } from "../models/ClienteDTO";
import type { FiltroClientes } from "../types/clientes.types";
import { filtrarClientes } from "../utils/clientes.utils";

const filtrosDisponibles: Omit<SegmentedOption<FiltroClientes>, "count">[] = [
  { value: "Todos", label: "Todos" },
  { value: "Con cuenta corriente", label: "Con cuenta corriente", icon: Wallet, tone: "primary" },
  { value: "Deshabilitados", label: "Deshabilitados", icon: Ban, tone: "danger" },
];

interface ClientFiltersProps {
  inputRef: RefObject<HTMLInputElement | null>;
  busqueda: string;
  onBusquedaChange: (busqueda: string) => void;
  filtro: FiltroClientes;
  onFiltroChange: (filtro: FiltroClientes) => void;
  resultados: ClienteDTO[];
  cargando: boolean;
}

function describirResultados(cargando: boolean, cantidad: number): string {
  if (cargando) return "Buscando…";
  return cantidad > 0 ? plural(cantidad, "cliente", "clientes") : "";
}

export function ClientFilters({
  inputRef,
  busqueda,
  onBusquedaChange,
  filtro,
  onFiltroChange,
  resultados,
  cargando,
}: ClientFiltersProps) {
  const opciones: SegmentedOption<FiltroClientes>[] = filtrosDisponibles.map((opcion) => ({
    ...opcion,
    count: filtrarClientes(resultados, opcion.value).length,
  }));
  const cantidadVisibles = filtrarClientes(resultados, filtro).length;

  return (
    <search className="flex flex-wrap items-end gap-x-6 gap-y-4">
      <SearchField
        ref={inputRef}
        label="Buscar cliente"
        value={busqueda}
        onValueChange={onBusquedaChange}
        placeholder="Buscá nombre, razón social o documento"
        className="basis-full min-[640px]:max-w-160 min-[640px]:min-w-90 min-[640px]:flex-[1_1_360px] min-[640px]:basis-auto"
      />
      <output className="sr-only">{describirResultados(cargando, cantidadVisibles)}</output>
      <SegmentedControl
        label="Mostrar"
        value={filtro}
        options={opciones}
        onChange={onFiltroChange}
        className="max-[639px]:basis-full"
      />
    </search>
  );
}
