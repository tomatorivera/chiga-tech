export function validarCodigo(
  codigo: string,
  codigos: string[],
  codigosExistentes: Record<string, string>,
): string | null {
  if (codigosExistentes[codigo]) {
    return `Ese código ya es de «${codigosExistentes[codigo]}». Escaneá otro o buscá ese producto en la lista.`;
  }
  return codigos.includes(codigo) ? "Ese código ya está en la lista." : null;
}
