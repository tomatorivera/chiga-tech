import { Package, TriangleAlert } from "lucide-react";
import { KpiCard } from "../../../shared/components/kpi/KpiCard";
import { KpiGrid } from "../../../shared/components/kpi/KpiGrid";
import { plural } from "../../../shared/utils/format";
import type { ProductoDTO } from "../models/ProductoDTO";

interface ProductKpisProps {
  catalogo: readonly ProductoDTO[];
}

export function ProductKpis({ catalogo }: ProductKpisProps) {
  const total = catalogo.length;
  const activos = catalogo.filter((producto) => producto.estado === "Activo");
  const stockBajo = activos.filter(
    (producto) => producto.stockActual <= producto.stockMinimo,
  ).length;
  const porcentajeBajo = activos.length ? Math.round((stockBajo / activos.length) * 100) : 0;

  return (
    <KpiGrid>
      <KpiCard label="Total de productos" icon={Package} tone="primary" value={total}>
        <strong className="font-bold text-success-ink">
          {plural(activos.length, "activo", "activos")}
        </strong>{" "}
        y {plural(total - activos.length, "inactivo", "inactivos")}
      </KpiCard>
      <KpiCard label="Alertas de stock bajo" icon={TriangleAlert} tone="warning" value={stockBajo}>
        <strong className="font-bold text-warning-ink">{porcentajeBajo}%</strong> de los productos
        activos
      </KpiCard>
    </KpiGrid>
  );
}
