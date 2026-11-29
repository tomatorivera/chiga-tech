import { useState } from "react";
import type { FormularioCliente } from "../types/clientes.types";

// Estado del formulario de un cliente, para el alta y la edición.
export function useFormularioCliente(inicial: FormularioCliente) {
  const [form, setForm] = useState(inicial);

  return {
    form,
    cambiar: <TCampo extends keyof FormularioCliente>(
      campo: TCampo,
      valor: FormularioCliente[TCampo],
    ) => setForm((actual) => ({ ...actual, [campo]: valor })),
    hayCambios: (Object.keys(inicial) as (keyof FormularioCliente)[]).some(
      (campo) => form[campo] !== inicial[campo],
    ),
    reiniciar: () => setForm(inicial),
  };
}
