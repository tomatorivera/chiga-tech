import { errorDelServidor } from "../../../shared/lib/error-del-servidor";
import type { ClienteDTO, CondicionIva, TipoDocumento, TipoPersona } from "../models/ClienteDTO";
import { clientesService } from "../services/clientes.service";
import type {
  CampoCliente,
  EstadoAccionCliente,
  FormularioCliente,
  TipoSaldoInicial,
} from "../types/clientes.types";
import {
  formularioClienteVacio,
  formularioDe,
  validarFormularioCliente,
} from "../utils/formulario.utils";

export type EstadoGuardarCliente = EstadoAccionCliente<CampoCliente>;

const campoDe: Partial<Record<string, CampoCliente>> = {
  nombreRazonSocial: "nombre",
  nroDocumento: "nroDocumento",
  correo: "correo",
  domicilioFacturacion: "domicilioFacturacion",
  observacion: "observacion",
  limiteCredito: "limiteCredito",
  "cuentaCorriente.limiteCredito": "limiteCredito",
  saldoInicial: "saldoInicial",
  "cuentaCorriente.saldoInicial": "saldoInicial",
};

const tiposDeDocumento: TipoDocumento[] = ["DNI", "CUIL", "CUIT", "Pasaporte", "Otro"];
const condicionesIva: CondicionIva[] = [
  "Consumidor Final",
  "Responsable Monotributo",
  "IVA Responsable Inscripto",
  "IVA Exento",
];
const tiposDePersona: TipoPersona[] = ["Fisica", "Juridica"];
const tiposDeSaldo: TipoSaldoInicial[] = ["ninguno", "debe", "favor"];

function texto(formData: FormData, campo: string, porDefecto: string): string {
  const valor = formData.get(campo);
  return typeof valor === "string" ? valor : porDefecto;
}

function opcion<T extends string>(formData: FormData, campo: string, validas: T[], porDefecto: T) {
  const valor = texto(formData, campo, porDefecto);
  return validas.find((valida) => valida === valor) ?? porDefecto;
}

// Lo que el formulario no manda queda como en `base`.
function leerFormulario(formData: FormData, base: FormularioCliente): FormularioCliente {
  return {
    tipoPersona: opcion(formData, "tipoPersona", tiposDePersona, base.tipoPersona),
    nombre: texto(formData, "nombre", base.nombre),
    tipoDocumento: opcion(formData, "tipoDocumento", tiposDeDocumento, base.tipoDocumento),
    nroDocumento: texto(formData, "nroDocumento", base.nroDocumento),
    condicionIva: opcion(formData, "condicionIva", condicionesIva, base.condicionIva),
    cuentaCorriente: base.cuentaCorriente,
    limiteCredito: texto(formData, "limiteCredito", base.limiteCredito),
    tipoSaldoInicial: opcion(formData, "tipoSaldoInicial", tiposDeSaldo, base.tipoSaldoInicial),
    saldoInicial: texto(formData, "saldoInicial", base.saldoInicial),
  };
}

type Contacto = Pick<ClienteDTO, "domicilioFacturacion" | "telefono" | "correo" | "observacion">;

const sinContacto: Contacto = {
  domicilioFacturacion: null,
  telefono: null,
  correo: null,
  observacion: null,
};

export async function agregarClienteAction(
  _prev: EstadoGuardarCliente,
  formData: FormData,
): Promise<EstadoGuardarCliente> {
  const base = { ...formularioClienteVacio, cuentaCorriente: formData.has("cuentaCorriente") };
  const { errores, datos } = validarFormularioCliente(leerFormulario(formData, base), sinContacto);
  if (!datos) return { status: "error", fieldErrors: errores };

  const { guardar, limiteCredito, saldoInicial } = datos;
  try {
    const cliente = await clientesService.crear({
      ...guardar,
      cuentaCorriente: limiteCredito === null ? null : { limiteCredito, saldoInicial },
    });
    return { status: "ok", cliente };
  } catch (error) {
    return errorDelServidor(error, campoDe);
  }
}

export async function editarClienteAction(
  cliente: ClienteDTO,
  _prev: EstadoGuardarCliente,
  formData: FormData,
): Promise<EstadoGuardarCliente> {
  if (cliente.esConsumidorFinal) {
    return { status: "error", message: "Consumidor Final es un cliente del sistema: no se edita." };
  }
  const form = leerFormulario(formData, formularioDe(cliente));
  const { errores, datos } = validarFormularioCliente(form, cliente);
  if (!datos) return { status: "error", fieldErrors: errores };

  try {
    const actualizado = await clientesService.actualizar(cliente.id, {
      ...datos.guardar,
      limiteCredito: datos.limiteCredito,
    });
    return { status: "ok", cliente: actualizado };
  } catch (error) {
    return errorDelServidor(error, campoDe);
  }
}
