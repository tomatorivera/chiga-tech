import { http } from "../../../shared/lib/http";
import type { ClienteDTO } from "../models/ClienteDTO";
import type { ClienteActualizarDTO, ClienteCrearDTO } from "../models/ClienteGuardarDTO";
import { clientesMockService } from "./clientes.mock";

export interface IClientesService {
  buscar: (busqueda?: string, signal?: AbortSignal) => Promise<ClienteDTO[]>;
  crear: (dto: ClienteCrearDTO) => Promise<ClienteDTO>;
  actualizar: (id: number, dto: ClienteActualizarDTO) => Promise<ClienteDTO>;
  darDeBaja: (id: number, motivo: string) => Promise<ClienteDTO>;
  reactivar: (id: number) => Promise<ClienteDTO>;
}

export const clientesHttpService: IClientesService = {
  buscar: async (busqueda = "", signal) => {
    const response = await http.get<ClienteDTO[]>("/api/clientes", {
      params: { busqueda },
      signal,
    });
    return response.data;
  },
  crear: async (dto) => {
    const response = await http.post<ClienteDTO>("/api/clientes", dto);
    return response.data;
  },
  actualizar: async (id, dto) => {
    const response = await http.put<ClienteDTO>(`/api/clientes/${id}`, dto);
    return response.data;
  },
  darDeBaja: async (id, motivo) => {
    const response = await http.post<ClienteDTO>(`/api/clientes/${id}/baja`, { motivo });
    return response.data;
  },
  reactivar: async (id) => {
    const response = await http.post<ClienteDTO>(`/api/clientes/${id}/reactivacion`);
    return response.data;
  },
};

export const clientesService: IClientesService =
  import.meta.env.VITE_USAR_MOCKS === "false" ? clientesHttpService : clientesMockService;
