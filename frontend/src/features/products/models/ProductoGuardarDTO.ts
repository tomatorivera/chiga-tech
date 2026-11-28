import type { UbicacionDTO } from "./ProductoDTO";

export interface ProductoGuardarDTO {
  nombre: string;
  categoriaId: number;
  codigosBarras: string[];
  costoUnitario: number;
  precioUnitario: number;
  stockMinimo: number;
  ubicacion: UbicacionDTO | null;
}
