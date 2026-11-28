import { useCallback, useEffect, useRef, useState } from "react";
import { useDebouncedValue } from "../../../shared/hooks/useDebouncedValue";
import { getErrorMessage } from "../../../shared/lib/http";
import type { ProductoDTO } from "../models/ProductoDTO";
import { productosService } from "../services/productos.service";

interface Respuesta {
  termino: string;
  productos: ProductoDTO[];
  error: string | null;
}

interface Pedido {
  termino: string;
  controller: AbortController;
  promesa: Promise<void>;
}

const sinProductos: ProductoDTO[] = [];

export function useBusquedaProductos() {
  const [busqueda, setBusqueda] = useState("");
  const [respuesta, setRespuesta] = useState<Respuesta | null>(null);
  const [catalogo, setCatalogo] = useState<ProductoDTO[]>(sinProductos);
  const terminada = useDebouncedValue(busqueda, busqueda ? 250 : 0);
  const ultimo = useRef<Pedido | null>(null);

  // Cada pedido cancela al anterior; uno sin forzar se suma al que ya está en curso con el mismo término.
  const cargar = useCallback((termino: string, forzar = false): Promise<void> => {
    const anterior = ultimo.current;
    if (!forzar && anterior?.termino === termino && !anterior.controller.signal.aborted) {
      return anterior.promesa;
    }
    anterior?.controller.abort();

    const controller = new AbortController();
    const promesa = productosService.buscar(termino, controller.signal).then(
      (productos) => {
        if (controller.signal.aborted) return;
        setRespuesta({ termino, productos, error: null });
        if (!termino.trim()) setCatalogo(productos);
      },
      (cause: unknown) => {
        if (controller.signal.aborted) return;
        setRespuesta((actual) => ({
          termino,
          productos: actual?.productos ?? sinProductos,
          error: getErrorMessage(cause),
        }));
      },
    );
    ultimo.current = { termino, controller, promesa };
    return promesa;
  }, []);

  useEffect(() => {
    void cargar(terminada);
  }, [terminada, cargar]);

  useEffect(() => () => ultimo.current?.controller.abort(), []);

  // Vuelve a pedir el último término, o el indicado, y también el catálogo si hay una búsqueda.
  const recargar = (termino = ultimo.current?.termino ?? terminada): Promise<void> => {
    const catalogoAparte = termino.trim()
      ? productosService.buscar().then(setCatalogo, () => undefined)
      : undefined;
    return Promise.all([cargar(termino, true), catalogoAparte]).then(() => undefined);
  };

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
    recargar,
  };
}
