import type { CondicionIva, TipoDocumento, TipoPersona } from "./ClienteDTO";

// ABM
export interface ClienteGuardarDTO {
  tipoPersona: TipoPersona;
  nombreRazonSocial: string;
  tipoDocumento: TipoDocumento;
  nroDocumento: string; // normalizado: solo dígitos en DNI, CUIL y CUIT
  condicionIva: CondicionIva;
  domicilioFacturacion: string | null;
  telefono: string | null;
  correo: string | null;
  observacion: string | null;
}

// ABM. `limiteCredito` es null si el cliente no tiene cuenta corriente.
export interface ClienteActualizarDTO extends ClienteGuardarDTO {
  limiteCredito: number | null;
}

// ABM. saldoInicial lleva signo: positivo debe, negativo a favor (RF-28, RF-30).
export interface ClienteCrearDTO extends ClienteGuardarDTO {
  cuentaCorriente: { limiteCredito: number; saldoInicial: number } | null;
}
