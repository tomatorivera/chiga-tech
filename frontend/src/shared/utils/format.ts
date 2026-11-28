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
