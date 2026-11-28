import { http } from "../../../shared/lib/http";
import type { CategoriaDTO } from "../models/CategoriaDTO";
import type { MovimientoStockCrearDTO } from "../models/MovimientoStockCrearDTO";
import type { ProductoDTO } from "../models/ProductoDTO";
import type { ProductoGuardarDTO } from "../models/ProductoGuardarDTO";
import { productosMockService } from "./productos.mock";

export interface IProductosService {
  buscar: (busqueda?: string, signal?: AbortSignal) => Promise<ProductoDTO[]>;
  obtenerPorCodigo: (codigo: string) => Promise<ProductoDTO>;
  listarCategorias: () => Promise<CategoriaDTO[]>;
  crear: (dto: ProductoGuardarDTO) => Promise<ProductoDTO>;
  actualizar: (id: number, dto: ProductoGuardarDTO) => Promise<ProductoDTO>;
  registrarMovimiento: (id: number, dto: MovimientoStockCrearDTO) => Promise<ProductoDTO>;
  darDeBaja: (id: number, motivo: string) => Promise<ProductoDTO>;
  reactivar: (id: number) => Promise<ProductoDTO>;
}

export const productosHttpService: IProductosService = {
  buscar: async (busqueda = "", signal) => {
    const response = await http.get<ProductoDTO[]>("/api/productos", {
      params: { busqueda },
      signal,
    });
    return response.data;
  },

  obtenerPorCodigo: async (codigo) => {
    const response = await http.get<ProductoDTO>(
      `/api/productos/codigo/${encodeURIComponent(codigo)}`,
    );
    return response.data;
  },

  listarCategorias: async () => {
    const response = await http.get<CategoriaDTO[]>("/api/categorias");
    return response.data;
  },

  crear: async (dto) => {
    const response = await http.post<ProductoDTO>("/api/productos", dto);
    return response.data;
  },

  actualizar: async (id, dto) => {
    const response = await http.put<ProductoDTO>(`/api/productos/${id}`, dto);
    return response.data;
  },

  registrarMovimiento: async (id, dto) => {
    const response = await http.post<ProductoDTO>(`/api/productos/${id}/movimientos`, dto);
    return response.data;
  },

  darDeBaja: async (id, motivo) => {
    const response = await http.post<ProductoDTO>(`/api/productos/${id}/baja`, { motivo });
    return response.data;
  },

  reactivar: async (id) => {
    const response = await http.post<ProductoDTO>(`/api/productos/${id}/reactivacion`);
    return response.data;
  },
};

export const productosService: IProductosService =
  import.meta.env.VITE_USAR_MOCKS === "false" ? productosHttpService : productosMockService;
