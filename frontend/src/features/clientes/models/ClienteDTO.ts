export type TipoDocumento = "DNI" | "CUIL" | "CUIT" | "Pasaporte" | "Otro";
export type CondicionIva =
  "Consumidor Final" | "Responsable Monotributo" | "IVA Responsable Inscripto" | "IVA Exento";
export type TipoPersona = "Fisica" | "Juridica";
export type EstadoCliente = "Activo" | "Inactivo";

export interface CuentaCorrienteDTO {
  limiteCredito: number;
  // Calculado por la BD (ADR-0005). Positivo: el cliente debe; negativo: tiene saldo a favor.
  saldo: number;
}

export interface ClienteDTO {
  id: number;
  nombreRazonSocial: string;
  tipoDocumento: TipoDocumento | null;
  nroDocumento: string | null;
  condicionIva: CondicionIva;
  estado: EstadoCliente;
  motivoBaja: string | null;
  esConsumidorFinal: boolean;
  cuentaCorriente: CuentaCorrienteDTO | null;
  tipoPersona: TipoPersona; // ABM
  domicilioFacturacion: string | null; // ABM
  telefono: string | null; // ABM
  correo: string | null; // ABM
  observacion: string | null; // ABM
}
