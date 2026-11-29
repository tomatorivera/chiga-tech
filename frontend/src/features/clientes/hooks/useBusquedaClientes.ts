import { useState } from "react";
import { useBusquedaRemota } from "../../../shared/hooks/useBusquedaRemota";
import type { ClienteDTO } from "../models/ClienteDTO";
import { clientesService } from "../services/clientes.service";
import type { FiltroClientes } from "../types/clientes.types";
import { filtrarClientes } from "../utils/clientes.utils";

// El backend solo filtra por texto: el filtro de estado se aplica sobre lo que devolvió.
export function useBusquedaClientes() {
  const [filtro, setFiltro] = useState<FiltroClientes>("Todos");
  const { items, ...busqueda } = useBusquedaRemota<ClienteDTO>((...args) =>
    clientesService.buscar(...args),
  );

  return {
    ...busqueda,
    filtro,
    setFiltro,
    resultados: items,
    clientes: filtrarClientes(items, filtro),
  };
}
