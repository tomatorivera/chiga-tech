import { startTransition, useActionState } from "react";
import type { ProductoDTO } from "../models/ProductoDTO";
import type { EstadoAccionProducto } from "../types/productos.types";

type AccionProducto<TCampo extends string> = (
  prev: EstadoAccionProducto<TCampo>,
  formData: FormData,
) => Promise<EstadoAccionProducto<TCampo>>;

// useActionState con lo que hace la pantalla tras guardar, para que el envío siga ocupado hasta que
// termine. `enviar` ignora los envíos mientras hay uno en curso.
export function useAccionProducto<TCampo extends string>(
  accion: AccionProducto<TCampo>,
  onExito: (producto: ProductoDTO) => Promise<void>,
) {
  const inicial: EstadoAccionProducto<TCampo> = { status: "idle" };
  const [estado, despachar, guardando] = useActionState<EstadoAccionProducto<TCampo>, FormData>(
    async (prev, formData) => {
      const resultado = await accion(prev, formData);
      if (resultado.status === "ok") await onExito(resultado.producto);
      return resultado;
    },
    inicial,
  );

  return {
    estado,
    guardando,
    enviar: (formData: FormData) => {
      if (!guardando) startTransition(() => despachar(formData));
    },
  };
}
