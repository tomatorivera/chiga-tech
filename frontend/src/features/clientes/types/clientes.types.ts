import type { ActionStatus } from "../../../shared/types/action.types";
import type { ClienteDTO, CondicionIva, TipoDocumento, TipoPersona } from "../models/ClienteDTO";

export type FiltroClientes = "Todos" | "Con cuenta corriente" | "Deshabilitados";

export type TipoSaldoInicial = "ninguno" | "debe" | "favor";

export interface FormularioCliente {
  tipoPersona: TipoPersona;
  nombre: string;
  tipoDocumento: TipoDocumento;
  nroDocumento: string;
  condicionIva: CondicionIva;
  cuentaCorriente: boolean;
  limiteCredito: string;
  tipoSaldoInicial: TipoSaldoInicial;
  saldoInicial: string;
}

export type CampoCliente =
  | "nombre"
  | "nroDocumento"
  | "correo"
  | "domicilioFacturacion"
  | "observacion"
  | "limiteCredito"
  | "saldoInicial";

// Como ActionStatus, pero el éxito trae el cliente como quedó guardado.
export type EstadoAccionCliente<TCampo extends string> =
  Exclude<ActionStatus<TCampo>, { status: "ok" }> | { status: "ok"; cliente: ClienteDTO };

export type DialogoCliente = { tipo: "alta" } | { tipo: "baja"; cliente: ClienteDTO };
