import { useSesionEdicion } from "../../../shared/hooks/useSesionEdicion";
import type { ClienteDTO } from "../models/ClienteDTO";
import { formularioClienteVacio, formularioDe } from "../utils/formulario.utils";
import { useFormularioCliente } from "./useFormularioCliente";

export type EdicionCliente = ReturnType<typeof useEdicionCliente>;

// Consumidor Final no se edita: `empezar` no hace nada.
export function useEdicionCliente(cliente: ClienteDTO | null) {
  const formulario = useFormularioCliente(cliente ? formularioDe(cliente) : formularioClienteVacio);
  const sesion = useSesionEdicion(cliente, formulario.hayCambios);

  return {
    ...formulario,
    ...sesion,
    empezar: () => {
      if (!cliente || cliente.esConsumidorFinal) return;
      formulario.reiniciar();
      sesion.empezar();
    },
  };
}
