import { formatPrice } from "../../../shared/utils/format";
import type { ClienteDTO, CuentaCorrienteDTO, TipoDocumento } from "../models/ClienteDTO";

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
