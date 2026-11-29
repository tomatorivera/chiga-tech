import { parsearMonto } from "../../../shared/utils/format";
import type { ClienteDTO } from "../models/ClienteDTO";
import type { ClienteGuardarDTO } from "../models/ClienteGuardarDTO";
import type { CampoCliente, FormularioCliente } from "../types/clientes.types";
import { normalizarDocumento, validarDocumento } from "./clientes.utils";

export const LARGO_MAXIMO_NOMBRE = 180;
export const LARGO_MAXIMO_DOMICILIO = 250;
export const LARGO_MAXIMO_OBSERVACION = 500;

const formatoMonto = new Intl.NumberFormat("es-AR", { maximumFractionDigits: 2 });

type Contacto = Pick<
  ClienteGuardarDTO,
  "domicilioFacturacion" | "telefono" | "correo" | "observacion"
>;

export const formularioClienteVacio: FormularioCliente = {
  tipoPersona: "Fisica",
  nombre: "",
  tipoDocumento: "DNI",
  nroDocumento: "",
  condicionIva: "Consumidor Final",
  cuentaCorriente: false,
  limiteCredito: "",
  tipoSaldoInicial: "ninguno",
  saldoInicial: "",
};

export function formularioDe(cliente: ClienteDTO): FormularioCliente {
  return {
    ...formularioClienteVacio,
    tipoPersona: cliente.tipoPersona,
    nombre: cliente.nombreRazonSocial,
    tipoDocumento: cliente.tipoDocumento ?? "DNI",
    nroDocumento: cliente.nroDocumento ?? "",
    condicionIva: cliente.condicionIva,
    cuentaCorriente: cliente.cuentaCorriente !== null,
    limiteCredito: cliente.cuentaCorriente
      ? formatoMonto.format(cliente.cuentaCorriente.limiteCredito)
      : "",
  };
}

const textoONulo = (texto: string | null) => texto?.trim() || null;

export function validarFormularioCliente(form: FormularioCliente, contacto: Contacto) {
  const errores: Partial<Record<CampoCliente, string>> = {};
  const juridica = form.tipoPersona === "Juridica";
  const nombre = form.nombre.trim();
  const correo = textoONulo(contacto.correo);

  if (nombre === "") {
    errores.nombre = juridica ? "Escribí la razón social." : "Escribí el nombre y el apellido.";
  } else if (nombre.length > LARGO_MAXIMO_NOMBRE) {
    errores.nombre = `Usá hasta ${LARGO_MAXIMO_NOMBRE} caracteres.`;
  }

  const errorDocumento = validarDocumento(form.tipoDocumento, form.nroDocumento);
  if (juridica && form.tipoDocumento !== "CUIT") {
    errores.nroDocumento = "Una persona jurídica se identifica con CUIT.";
  } else if (errorDocumento) {
    errores.nroDocumento = errorDocumento;
  }

  if (correo && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) {
    errores.correo = "Escribí un correo válido, por ejemplo nombre@dominio.com.";
  }
  if ((contacto.domicilioFacturacion?.length ?? 0) > LARGO_MAXIMO_DOMICILIO) {
    errores.domicilioFacturacion = `Usá hasta ${LARGO_MAXIMO_DOMICILIO} caracteres.`;
  }
  if ((contacto.observacion?.length ?? 0) > LARGO_MAXIMO_OBSERVACION) {
    errores.observacion = `Usá hasta ${LARGO_MAXIMO_OBSERVACION} caracteres.`;
  }

  const limite = parsearMonto(form.limiteCredito);
  if (form.cuentaCorriente && limite === null) {
    errores.limiteCredito = "Escribí el límite en números, por ejemplo 500.000.";
  }
  const saldo = parsearMonto(form.saldoInicial);
  const conSaldo = form.cuentaCorriente && form.tipoSaldoInicial !== "ninguno";
  if (conSaldo && (saldo === null || saldo <= 0)) {
    errores.saldoInicial = "Escribí el importe en números, mayor que cero.";
  }

  if (Object.keys(errores).length > 0) return { errores, datos: null };

  const nroDocumento =
    form.tipoDocumento === "Pasaporte" || form.tipoDocumento === "Otro"
      ? form.nroDocumento.trim()
      : normalizarDocumento(form.nroDocumento);
  const signo = form.tipoSaldoInicial === "favor" ? -1 : 1;

  return {
    errores,
    datos: {
      guardar: {
        tipoPersona: form.tipoPersona,
        nombreRazonSocial: nombre,
        tipoDocumento: form.tipoDocumento,
        nroDocumento,
        condicionIva: form.condicionIva,
        domicilioFacturacion: textoONulo(contacto.domicilioFacturacion),
        telefono: textoONulo(contacto.telefono),
        correo,
        observacion: textoONulo(contacto.observacion),
      } satisfies ClienteGuardarDTO,
      limiteCredito: form.cuentaCorriente ? limite : null,
      saldoInicial: conSaldo && saldo !== null ? signo * saldo : 0,
    },
  };
}
