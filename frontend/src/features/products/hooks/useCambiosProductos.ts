import { useMemo, useState } from "react";
import type { ProductoDTO } from "../models/ProductoDTO";
import type { DatosNuevoProducto } from "../types/productos.types";
import { coincideBusqueda } from "../utils/productos.utils";

interface Cambio {
  delta: number;
  motivoBaja?: string | null;
}

type Edicion = Omit<DatosNuevoProducto, "codigos"> & { codigosBarras: string[] };

const sinCambio: Cambio = { delta: 0 };

// Mientras no haya backend, las altas, las ediciones, los ajustes, las bajas y las reactivaciones viven en memoria sobre lo que devuelve el servicio.
export function useCambiosProductos(
  productos: ProductoDTO[],
  catalogo: ProductoDTO[],
  busqueda: string,
) {
  const [nuevos, setNuevos] = useState<ProductoDTO[]>([]);
  const [ediciones, setEdiciones] = useState<Record<number, Edicion>>({});
  const [cambios, setCambios] = useState<Record<number, Cambio>>({});

  const aplicados = useMemo(() => {
    const aplicar = (lista: ProductoDTO[]) =>
      lista.map((producto) => {
        const edicion = ediciones[producto.id];
        const cambio = cambios[producto.id];
        if (!edicion && !cambio) return producto;
        const editado = { ...producto, ...edicion };
        if (!cambio) return editado;
        return {
          ...editado,
          stockActual: editado.stockActual + cambio.delta,
          ...(cambio.motivoBaja !== undefined && {
            estado: cambio.motivoBaja === null ? ("Activo" as const) : ("Inactivo" as const),
            motivoBaja: cambio.motivoBaja,
          }),
        };
      });

    return {
      productos: aplicar([...productos, ...nuevos.filter((n) => coincideBusqueda(n, busqueda))]),
      catalogo: aplicar([...catalogo, ...nuevos]),
    };
  }, [productos, catalogo, nuevos, ediciones, cambios, busqueda]);

  const cambiar = (id: number, cambio: Partial<Cambio>) =>
    setCambios((actuales) => ({
      ...actuales,
      [id]: { ...(actuales[id] ?? sinCambio), ...cambio },
    }));

  const agregar = ({ codigos, ...datos }: DatosNuevoProducto): ProductoDTO => {
    const id = Math.max(0, ...catalogo.map((p) => p.id), ...nuevos.map((p) => p.id)) + 1;
    const nuevo: ProductoDTO = {
      ...datos,
      id,
      codigosBarras: codigos,
      stockActual: 0,
      estado: "Activo",
      motivoBaja: null,
    };
    setNuevos((actuales) => [...actuales, nuevo]);
    return nuevo;
  };

  const editar = (id: number, { codigos, ...datos }: DatosNuevoProducto) =>
    setEdiciones((actuales) => ({ ...actuales, [id]: { ...datos, codigosBarras: codigos } }));

  const ajustarStock = (id: number, delta: number) =>
    cambiar(id, { delta: (cambios[id]?.delta ?? 0) + delta });

  const darDeBaja = (id: number, motivo: string) => cambiar(id, { motivoBaja: motivo });

  const reactivar = (id: number) => cambiar(id, { motivoBaja: null });

  return { ...aplicados, agregar, editar, ajustarStock, darDeBaja, reactivar };
}
