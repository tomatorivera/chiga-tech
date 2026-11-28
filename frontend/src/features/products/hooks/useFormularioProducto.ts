import { useState } from "react";
import { getErrorMessage, getFieldErrors } from "../../../shared/lib/http";
import type { CategoriaDTO } from "../models/CategoriaDTO";
import type { ProductoGuardarDTO } from "../models/ProductoGuardarDTO";
import type { CampoObligatorioProducto, FormularioProducto } from "../types/productos.types";
import { validarFormularioProducto } from "../utils/productos.utils";

export interface DatosFormularioProducto {
  form: FormularioProducto;
  codigos: string[];
}

export interface ErroresApiProducto {
  codigos: string | null;
  general: string | null;
}

const sinErroresApi: ErroresApiProducto = { codigos: null, general: null };

const campos: (keyof FormularioProducto)[] = [
  "codigo",
  "nombre",
  "categoria",
  "costo",
  "precio",
  "minimo",
  "sector",
  "estante",
];

// Estado y validación del formulario de un producto, para el alta y la edición.
export function useFormularioProducto(
  inicial: DatosFormularioProducto,
  categorias: CategoriaDTO[],
) {
  const [form, setForm] = useState(inicial.form);
  const [codigos, setCodigos] = useState(inicial.codigos);
  const [intentado, setIntentado] = useState(false);
  const [erroresApi, setErroresApi] = useState(sinErroresApi);

  const { valido, datos } = validarFormularioProducto(form, codigos, categorias);

  return {
    form,
    codigos,
    erroresApi,
    cambiar: (campo: keyof FormularioProducto) => (valor: string) =>
      setForm((actual) => ({ ...actual, [campo]: valor })),
    cambiarCodigos: (siguientes: string[]) => {
      setCodigos(siguientes);
      setErroresApi(sinErroresApi);
    },
    error: (campo: CampoObligatorioProducto) => intentado && !valido[campo],
    intentar: (): ProductoGuardarDTO | null => {
      setIntentado(true);
      setErroresApi(sinErroresApi);
      return datos;
    },
    rechazar: (cause: unknown) => {
      const codigosApi = getFieldErrors<keyof ProductoGuardarDTO>(cause)?.codigosBarras ?? null;
      setErroresApi({ codigos: codigosApi, general: codigosApi ? null : getErrorMessage(cause) });
    },
    hayCambios:
      codigos.join() !== inicial.codigos.join() ||
      campos.some((campo) => form[campo] !== inicial.form[campo]),
    reiniciar: () => {
      setForm(inicial.form);
      setCodigos(inicial.codigos);
      setIntentado(false);
      setErroresApi(sinErroresApi);
    },
  };
}
