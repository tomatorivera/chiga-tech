import { useCallback, useEffect, useRef, useState } from "react";
import { getErrorMessage } from "../lib/http";
import { useDebouncedValue } from "./useDebouncedValue";

type Buscar<T> = (busqueda?: string, signal?: AbortSignal) => Promise<T[]>;

interface Respuesta<T> {
  termino: string;
  items: T[];
  error: string | null;
}

interface Pedido {
  termino: string;
  controller: AbortController;
  promesa: Promise<void>;
}

const sinItems: never[] = [];

// Búsqueda por texto contra un servicio, con demora al tipear. `catalogo` guarda la última
// respuesta sin texto. `buscar` se lee en cada pedido, no hace falta que sea estable.
export function useBusquedaRemota<T>(buscar: Buscar<T>) {
  const [busqueda, setBusqueda] = useState("");
  const [respuesta, setRespuesta] = useState<Respuesta<T> | null>(null);
  const [catalogo, setCatalogo] = useState<T[]>(sinItems);
  const terminada = useDebouncedValue(busqueda, busqueda ? 250 : 0);
  const ultimo = useRef<Pedido | null>(null);
  const buscarRef = useRef(buscar);
  useEffect(() => {
    buscarRef.current = buscar;
  });

  // Cada pedido cancela al anterior; uno sin forzar se suma al que ya está en curso con el mismo término.
  const cargar = useCallback((termino: string, forzar = false): Promise<void> => {
    const anterior = ultimo.current;
    if (!forzar && anterior?.termino === termino && !anterior.controller.signal.aborted) {
      return anterior.promesa;
    }
    anterior?.controller.abort();

    const controller = new AbortController();
    const promesa = buscarRef.current(termino, controller.signal).then(
      (items) => {
        if (controller.signal.aborted) return;
        setRespuesta({ termino, items, error: null });
        if (!termino.trim()) setCatalogo(items);
      },
      (cause: unknown) => {
        if (controller.signal.aborted) return;
        setRespuesta((actual) => ({
          termino,
          items: actual?.items ?? sinItems,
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
      ? buscarRef.current().then(setCatalogo, () => undefined)
      : undefined;
    return Promise.all([cargar(termino, true), catalogoAparte]).then(() => undefined);
  };

  const cargando = respuesta?.termino !== terminada;

  return {
    busqueda,
    setBusqueda,
    termino: respuesta?.termino ?? "",
    items: respuesta?.items ?? sinItems,
    catalogo,
    cargando,
    primeraCarga: respuesta === null,
    error: cargando ? null : (respuesta?.error ?? null),
    recargar,
  };
}
