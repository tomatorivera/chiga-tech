import { useState } from "react";
import type { FormularioProducto } from "../types/productos.types";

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

// Estado del formulario de un producto, para el alta y la edición.
export function useFormularioProducto(inicial: DatosFormularioProducto) {
  const [form, setForm] = useState(inicial.form);
  const [codigos, setCodigos] = useState(inicial.codigos);

  return {
    form,
    codigos,
    cambiar: (campo: keyof FormularioProducto) => (valor: string) =>
      setForm((actual) => ({ ...actual, [campo]: valor })),
    cambiarCodigos: setCodigos,
    hayCambios:
      codigos.join() !== inicial.codigos.join() ||
      campos.some((campo) => form[campo] !== inicial.form[campo]),
    reiniciar: () => {
      setForm(inicial.form);
      setCodigos(inicial.codigos);
    },
  };
}
