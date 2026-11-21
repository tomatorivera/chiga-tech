import type { ReactNode } from "react";
import { Package, TriangleAlert } from "lucide-react";

interface ProductKpisProps {
  total: number;
  activos: number;
  stockBajo: number;
}

interface KpiCardProps {
  label: string;
  icon: ReactNode;
  iconClassName: string;
  value: number;
  children: ReactNode;
}

function plural(cantidad: number, singular: string, varios: string): string {
  return `${cantidad} ${cantidad === 1 ? singular : varios}`;
}

function KpiCard({ label, icon, iconClassName, value, children }: KpiCardProps) {
  return (
    <div className="grid min-w-0 grid-cols-1 rounded-2xl bg-surface-sunken pt-4.5 pr-5 pb-5 pl-6 min-[640px]:flex-[0_1_300px] max-[639px]:py-3.5 max-[639px]:pr-3 max-[639px]:pl-4">
      <dt className="flex items-center justify-between gap-3 text-[15px] text-muted max-[639px]:text-sm">
        {label}
        <span
          aria-hidden="true"
          className={`inline-flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-surface max-[639px]:size-7.5 max-[639px]:rounded-lg max-[639px]:[&>svg]:size-4 ${iconClassName}`}
        >
          {icon}
        </span>
      </dt>
      <dd className="mt-3 font-display text-[40px] leading-none font-bold tracking-[-0.03em] tabular-nums max-[639px]:mt-2 max-[639px]:text-[30px]">
        {value}
      </dd>
      <dd className="mt-2.5 text-sm text-muted tabular-nums max-[639px]:text-[13px]">{children}</dd>
    </div>
  );
}

export function ProductKpis({ total, activos, stockBajo }: ProductKpisProps) {
  const porcentajeBajo = activos ? Math.round((stockBajo / activos) * 100) : 0;

  return (
    <dl className="grid grid-cols-1 gap-2.5 min-[640px]:flex min-[640px]:flex-wrap min-[640px]:gap-4">
      <KpiCard
        label="Total de productos"
        icon={<Package size={19} />}
        iconClassName="text-primary"
        value={total}
      >
        <strong className="font-bold text-success-ink">
          {plural(activos, "activo", "activos")}
        </strong>{" "}
        y {plural(total - activos, "inactivo", "inactivos")}
      </KpiCard>
      <KpiCard
        label="Alertas de stock bajo"
        icon={<TriangleAlert size={19} />}
        iconClassName="text-warning-ink"
        value={stockBajo}
      >
        <strong className="font-bold text-warning-ink">{porcentajeBajo}%</strong> de los productos
        activos
      </KpiCard>
    </dl>
  );
}
