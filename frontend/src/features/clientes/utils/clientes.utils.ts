import { formatPrice } from "../../../shared/utils/format";
import type { ClienteDTO, CuentaCorrienteDTO, TipoDocumento } from "../models/ClienteDTO";
import type { FiltroClientes } from "../types/clientes.types";

export function normalizarDocumento(texto: string): string {
  return texto.replace(/[.\-\s]/g, "");
}

export function validarDocumento(tipo: TipoDocumento, nro: string): string | null {
  const documento = normalizarDocumento(nro);
  if (documento === "") return "Escribí el número de documento.";
  if (tipo === "DNI") return /^\d{7,8}$/.test(documento) ? null : "El DNI tiene 7 u 8 números.";
  if (tipo === "CUIL" || tipo === "CUIT") {
    return /^\d{11}$/.test(documento) ? null : `El ${tipo} tiene 11 números.`;
  }
  return null;
}

export function textoDeSaldo(cuenta: CuentaCorrienteDTO | null): {
  texto: string;
  colorClassName: string;
} {
  if (!cuenta) return { texto: "No tiene", colorClassName: "text-muted" };
  const { saldo, limiteCredito } = cuenta;
  const importe = formatPrice(Math.abs(saldo));
  if (saldo > limiteCredito) return { texto: `Debe ${importe}`, colorClassName: "text-danger-ink" };
  if (saldo > 0) return { texto: `Debe ${importe}`, colorClassName: "text-warning-ink" };
  if (saldo < 0) return { texto: `A favor ${importe}`, colorClassName: "text-success-ink" };
  return { texto: "Sin deuda", colorClassName: "text-ink" };
}

export function iniciales(nombre: string): string {
  return nombre
    .split(/\s+/)
    .map((palabra) => palabra.replace(/[^\p{L}\p{N}]/gu, ""))
    .filter((palabra) => palabra !== "")
    .slice(0, 2)
    .map((palabra) => palabra[0].toLocaleUpperCase("es-AR"))
    .join("");
}

const sinTildes = (texto: string) =>
  texto.normalize("NFD").replace(/\p{M}/gu, "").toLocaleLowerCase("es-AR");

// Busca en el nombre o, si lo escrito parece un documento, en el número sin puntos ni guiones.
export function coincideBusqueda(
  { nombreRazonSocial, nroDocumento }: Pick<ClienteDTO, "nombreRazonSocial" | "nroDocumento">,
  busqueda: string,
): boolean {
  const texto = busqueda.trim();
  if (!texto) return true;
  if (sinTildes(nombreRazonSocial).includes(sinTildes(texto))) return true;
  return /^[\d.\-\s]+$/.test(texto) && !!nroDocumento?.includes(normalizarDocumento(texto));
}

export function filtrarClientes(
  clientes: readonly ClienteDTO[],
  filtro: FiltroClientes,
): ClienteDTO[] {
  if (filtro === "Con cuenta corriente") {
    return clientes.filter((cliente) => cliente.cuentaCorriente !== null);
  }
  if (filtro === "Deshabilitados")
    return clientes.filter((cliente) => cliente.estado === "Inactivo");
  return [...clientes];
}

const CERCA_DEL_LIMITE = 0.9;

// Avisa cuando la deuda llega al 90% del límite de crédito o lo supera.
export function alertaDeCredito({
  saldo,
  limiteCredito,
}: CuentaCorrienteDTO): { titulo: string; texto: string; excedido: boolean } | null {
  if (saldo < limiteCredito * CERCA_DEL_LIMITE || saldo <= 0) return null;
  const limite = formatPrice(limiteCredito);
  if (saldo > limiteCredito) {
    return {
      titulo: "Superó el límite de crédito",
      texto: `Debe ${formatPrice(saldo - limiteCredito)} más que su límite de ${limite}. No puede comprar a cuenta hasta que pague.`,
      excedido: true,
    };
  }
  return {
    titulo: "Cerca del límite de crédito",
    texto: `Puede comprar a cuenta hasta ${formatPrice(limiteCredito - saldo)} más: el límite es ${limite}.`,
    excedido: false,
  };
}

const nombresDeDocumento: Record<TipoDocumento, string> = {
  DNI: "Documento Nacional de Identidad",
  CUIL: "Código Único de Identificación Laboral",
  CUIT: "Clave Única de Identificación Tributaria",
  Pasaporte: "Pasaporte",
  Otro: "Otro documento",
};

export const nombreDeTipoDocumento = (tipo: TipoDocumento) => nombresDeDocumento[tipo];

const formatoDni = new Intl.NumberFormat("es-AR", { useGrouping: true });

// Para mostrar: 28.456.789 y 30-71234567-8. Lo que no es DNI, CUIL ni CUIT queda como está.
export function formatearDocumento(tipo: TipoDocumento, nro: string): string {
  if (tipo === "DNI" && /^\d+$/.test(nro)) return formatoDni.format(Number(nro));
  if ((tipo === "CUIL" || tipo === "CUIT") && /^\d{11}$/.test(nro)) {
    return `${nro.slice(0, 2)}-${nro.slice(2, 10)}-${nro.slice(10)}`;
  }
  return nro;
}
