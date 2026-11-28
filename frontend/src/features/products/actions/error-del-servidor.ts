import { getErrorMessage, getFieldErrors } from "../../../shared/lib/http";
import type { ActionStatus } from "../../../shared/types/action.types";

// Lleva cada error del servidor al campo del formulario que lo muestra. Si ninguno tiene dónde
// mostrarse, devuelve el mensaje general para que el error no se pierda.
export function errorDelServidor<TCampo extends string>(
  error: unknown,
  campoDe: Partial<Record<string, TCampo>>,
): Extract<ActionStatus<TCampo>, { status: "error" }> {
  const fieldErrors: Partial<Record<TCampo, string>> = {};
  for (const [campoDto, mensaje] of Object.entries<string | undefined>(
    getFieldErrors(error) ?? {},
  )) {
    const campo = campoDe[campoDto];
    if (campo && mensaje) fieldErrors[campo] = mensaje;
  }

  return Object.keys(fieldErrors).length > 0
    ? { status: "error", fieldErrors }
    : { status: "error", message: getErrorMessage(error) };
}
