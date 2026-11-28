export function validarCodigo(codigo: string, codigos: string[]): string | null {
  return codigos.includes(codigo) ? "Ese código ya está en la lista." : null;
}
