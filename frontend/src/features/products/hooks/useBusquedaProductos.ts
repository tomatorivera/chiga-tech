import { useEffect, useState } from "react";
import { useDebouncedValue } from "../../../shared/hooks/useDebouncedValue";
import { getErrorMessage } from "../../../shared/lib/http";
import type { ProductoDTO } from "../models/ProductoDTO";
import { productosService } from "../services/productos.service";

interface Respuesta {
  termino: string;
  productos: ProductoDTO[];
  error: string | null;
}

export function useBusquedaProductos() {
  const [busqueda, setBusqueda] = useState("");
  const [respuesta, setRespuesta] = useState<Respuesta | null>(null);
  const termino = useDebouncedValue(busqueda, busqueda ? 250 : 0);

  useEffect(() => {
    let vigente = true;

    void productosService
      .buscar(termino)
      .then((productos) => {
        if (vigente) setRespuesta({ termino, productos, error: null });
      })
      .catch((cause: unknown) => {
        if (vigente) {
          setRespuesta((anterior) => ({
            termino,
            productos: anterior?.productos ?? [],
            error: getErrorMessage(cause),
          }));
        }
      });

    return () => {
      vigente = false;
    };
  }, [termino]);

  // Mientras llega la respuesta del término actual se siguen mostrando los resultados anteriores.
  const cargando = respuesta?.termino !== termino;

  return {
    busqueda,
    setBusqueda,
    productos: respuesta?.productos ?? [],
    cargando,
    error: cargando ? null : (respuesta?.error ?? null),
  };
}
