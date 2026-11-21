import type { Tone } from "../types/components.types";

// Color de texto de cada tono, para los componentes que reciben `tone` en vez de una clase.
// Cambiar un color acá lo cambia en todos los que lo usan.
export const toneTextClassName: Record<Tone, string> = {
  primary: "text-primary",
  success: "text-success-ink",
  warning: "text-warning-ink",
  danger: "text-danger-ink",
};
