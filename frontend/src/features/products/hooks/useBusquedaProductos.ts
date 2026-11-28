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

const sinProductos: ProductoDTO[] = [];

export function useBusquedaProductos() {
  const [busqueda, setBusqueda] = useState("");
  const [respuesta, setRespuesta] = useState<Respuesta | null>(null);
  const [catalogo, setCatalogo] = useState<ProductoDTO[]>(sinProductos);
  const terminada = useDebouncedValue(busqueda, busqueda ? 250 : 0);

  useEffect(() => {
    let vigente = true;

    void productosService
      .buscar(terminada)
      .then((productos) => {
        if (!vigente) return;
        setRespuesta({ termino: terminada, productos, error: null });
        if (!terminada.trim()) setCatalogo(productos);
      })
      .catch((cause: unknown) => {
        if (vigente) {
          setRespuesta((anterior) => ({
            termino: terminada,
            productos: anterior?.productos ?? sinProductos,
            error: getErrorMessage(cause),
          }));
        }
      });

    return () => {
      vigente = false;
    };
  }, [terminada]);

  const cargando = respuesta?.termino !== terminada;

  return {
    busqueda,
    setBusqueda,
    termino: respuesta?.termino ?? "",
    productos: respuesta?.productos ?? sinProductos,
    catalogo,
    cargando,
    primeraCarga: respuesta === null,
    error: cargando ? null : (respuesta?.error ?? null),
  };
}
