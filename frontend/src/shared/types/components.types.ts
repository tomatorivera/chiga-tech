import type { LucideIcon } from "lucide-react";

// Color de estado que comparten las tarjetas de indicador, los avisos y los íconos de opciones.
export type Tone = "primary" | "success" | "warning" | "danger";

// Opciones del control segmentado que filtra una vista (Todos | Stock bajo | Inactivos).
export interface SegmentedOption<T extends string> {
  value: T;
  label: string;
  count?: number;
  icon?: LucideIcon;
  tone?: Tone;
}

// Opciones de un SelectField.
export interface SelectOption {
  value: string;
  label: string;
}
