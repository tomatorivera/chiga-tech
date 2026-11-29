export function plural(cantidad: number, singular: string, varios: string): string {
  return `${cantidad} ${cantidad === 1 ? singular : varios}`;
}

const formatoMoneda = (minimumFractionDigits: number) =>
  new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    minimumFractionDigits,
    maximumFractionDigits: 2,
  });

const precioEntero = formatoMoneda(0);
const precioConCentavos = formatoMoneda(2);

export function formatPrice(precio: number): string {
  return (Number.isInteger(precio) ? precioEntero : precioConCentavos).format(precio);
}

export function parsearMonto(texto: string): number | null {
  // Acepta el formato local: "21.000" son veintiún mil y "21,5" veintiuno con cincuenta.
  const normalizado = texto.trim().replaceAll(".", "").replace(",", ".");
  const [entero, decimales = "0", ...resto] = normalizado.split(".");
  const esNumero = resto.length === 0 && /^\d+$/.test(entero) && /^\d+$/.test(decimales);

  return esNumero ? Number(normalizado) : null;
}
