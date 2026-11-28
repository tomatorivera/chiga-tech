export type TipoMovimiento = "Ingreso" | "Ajuste";

export interface MovimientoStockCrearDTO {
  tipo: TipoMovimiento;
  // Con signo: un ajuste que resta es negativo.
  cantidad: number;
  proveedorId: number | null;
  motivo: string;
}
