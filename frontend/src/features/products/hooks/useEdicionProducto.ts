import { useSesionEdicion } from "../../../shared/hooks/useSesionEdicion";
import type { CategoriaDTO } from "../models/CategoriaDTO";
import type { ProductoDTO } from "../models/ProductoDTO";
import { formularioDe, formularioVacio } from "../utils/productos.utils";
import { useFormularioProducto } from "./useFormularioProducto";

export type EdicionProducto = ReturnType<typeof useEdicionProducto>;

export function useEdicionProducto(producto: ProductoDTO | null, categorias: CategoriaDTO[]) {
  const formulario = useFormularioProducto(
    producto
      ? { form: formularioDe(producto), codigos: producto.codigosBarras }
      : { form: formularioVacio, codigos: [] },
  );
  const sesion = useSesionEdicion(producto, formulario.hayCambios);

  return {
    ...formulario,
    ...sesion,
    categorias,
    empezar: () => {
      if (!producto) return;
      formulario.reiniciar();
      sesion.empezar();
    },
  };
}
