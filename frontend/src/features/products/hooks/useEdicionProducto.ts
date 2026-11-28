import { useState } from "react";
import type { CategoriaDTO } from "../models/CategoriaDTO";
import type { ProductoDTO } from "../models/ProductoDTO";
import { formularioDe, formularioVacio } from "../utils/productos.utils";
import { useFormularioProducto } from "./useFormularioProducto";

interface Sesion {
  id: number;
  salidaPendiente: (() => void) | null;
}

export type EdicionProducto = ReturnType<typeof useEdicionProducto>;

// Edición del producto abierto en el panel. La sesión vale solo para ese producto: si el panel pasa
// a otro, `editando` es false. `salir` pide confirmación únicamente si hay cambios sin guardar.
export function useEdicionProducto(producto: ProductoDTO | null, categorias: CategoriaDTO[]) {
  const [estado, setEstado] = useState<Sesion | null>(null);
  const sesion = producto && estado?.id === producto.id ? estado : null;

  const formulario = useFormularioProducto(
    producto
      ? { form: formularioDe(producto), codigos: producto.codigosBarras }
      : { form: formularioVacio, codigos: [] },
    categorias,
  );
  const hayCambios = sesion !== null && formulario.hayCambios;

  const cancelar = () => setEstado(null);

  const salir = (accion: () => void = () => undefined) => {
    if (sesion && hayCambios) {
      setEstado({ ...sesion, salidaPendiente: accion });
    } else {
      cancelar();
      accion();
    }
  };

  return {
    ...formulario,
    categorias,
    editando: sesion !== null,
    hayCambios,
    descartando: sesion?.salidaPendiente != null,
    empezar: () => {
      if (!producto) return;
      formulario.reiniciar();
      setEstado({ id: producto.id, salidaPendiente: null });
    },
    cancelar,
    salir,
    descartar: () => {
      const accion = sesion?.salidaPendiente;
      cancelar();
      accion?.();
    },
    seguirEditando: () => {
      if (sesion) setEstado({ ...sesion, salidaPendiente: null });
    },
  };
}
