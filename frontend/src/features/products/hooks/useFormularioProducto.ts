import { useState } from "react";
import type {
  CampoObligatorioProducto,
  DatosNuevoProducto,
  FormularioProducto,
  GrupoFamiliaProductos,
} from "../types/productos.types";
import { validarFormularioProducto } from "../utils/productos.utils";

export interface DatosFormularioProducto {
  form: FormularioProducto;
  codigos: string[];
}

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
  codigosExistentes: Record<string, string>,
  familias: GrupoFamiliaProductos[],
) {
  const [form, setForm] = useState(inicial.form);
  const [codigos, setCodigos] = useState(inicial.codigos);
  const [intentado, setIntentado] = useState(false);

  const { valido, datos } = validarFormularioProducto(form, codigos, codigosExistentes, familias);

  return {
    form,
    codigos,
    cambiar: (campo: keyof FormularioProducto) => (valor: string) =>
      setForm((actual) => ({ ...actual, [campo]: valor })),
    cambiarCodigos: setCodigos,
    error: (campo: CampoObligatorioProducto) => intentado && !valido[campo],
    intentar: (): DatosNuevoProducto | null => {
      setIntentado(true);
      return datos;
    },
    hayCambios:
      codigos.join() !== inicial.codigos.join() ||
      campos.some((campo) => form[campo] !== inicial.form[campo]),
    reiniciar: () => {
      setForm(inicial.form);
      setCodigos(inicial.codigos);
      setIntentado(false);
    },
  };
}
