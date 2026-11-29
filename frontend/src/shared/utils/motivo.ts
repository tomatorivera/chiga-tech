export const LARGO_MAXIMO_MOTIVO = 500;

export function motivoValido(motivo: string): boolean {
  const texto = motivo.trim();
  return texto !== "" && texto.length <= LARGO_MAXIMO_MOTIVO;
}
