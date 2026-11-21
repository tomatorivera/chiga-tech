import { useEffect, useState, type RefObject } from "react";
import { useDetailPanel } from "../../../shared/hooks/useDetailPanel";
import type { ProductoDTO } from "../models/ProductoDTO";

export function useProductPanel(
  visibles: ProductoDTO[],
  productos: ProductoDTO[],
  busqueda: string,
  inputRef: RefObject<HTMLInputElement | null>,
) {
  const [codigoCerrado, setCodigoCerrado] = useState<string | null>(null);
  const codigoBuscado = busqueda.trim();
  const productoPorCodigo =
    codigoBuscado && codigoBuscado !== codigoCerrado
      ? productos.find((producto) => producto.codigosBarras.includes(codigoBuscado))
      : undefined;

  const panel = useDetailPanel(visibles, {
    autoSelected: productoPorCodigo,
    onClose: () => setCodigoCerrado(codigoBuscado),
    fallbackFocus: inputRef,
  });
  const abiertoPorCodigo = panel.open && !panel.focusOnOpen;

  // Tras una lectura del escáner el texto queda seleccionado: la próxima lectura lo reemplaza.
  useEffect(() => {
    if (abiertoPorCodigo && document.activeElement === inputRef.current) {
      inputRef.current?.select();
    }
  }, [abiertoPorCodigo, inputRef]);

  const reiniciar = () => {
    setCodigoCerrado(null);
    panel.clear();
  };

  return { ...panel, reiniciar };
}
