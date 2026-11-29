import { useAccionDeFormulario } from "../../../shared/hooks/useAccionDeFormulario";
import type { ProductoDTO } from "../models/ProductoDTO";
import type { EstadoAccionProducto } from "../types/productos.types";

type AccionProducto<TCampo extends string> = (
  prev: EstadoAccionProducto<TCampo>,
  formData: FormData,
) => Promise<EstadoAccionProducto<TCampo>>;

export function useAccionProducto<TCampo extends string>(
  accion: AccionProducto<TCampo>,
  onExito: (producto: ProductoDTO) => Promise<void>,
) {
  return useAccionDeFormulario<EstadoAccionProducto<TCampo>>(
    accion,
    { status: "idle" },
    ({ producto }) => onExito(producto),
  );
}
