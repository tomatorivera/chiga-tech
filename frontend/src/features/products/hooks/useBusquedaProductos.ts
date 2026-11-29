import { useBusquedaRemota } from "../../../shared/hooks/useBusquedaRemota";
import type { ProductoDTO } from "../models/ProductoDTO";
import { productosService } from "../services/productos.service";

export function useBusquedaProductos() {
  const { items, ...busqueda } = useBusquedaRemota<ProductoDTO>((...args) =>
    productosService.buscar(...args),
  );
  return { ...busqueda, productos: items };
}
