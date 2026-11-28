import { ArrowRight } from "lucide-react";
import { plural } from "../../../shared/utils/format";
import { describirStock, presentarStock } from "../utils/stock.utils";

const unidades = (cantidad: number) => plural(cantidad, "unidad", "unidades");

function describirNota(despues: number | null, minimo: number): string {
  if (despues === null) return "Escribí la cantidad para ver cómo queda.";
  if (despues < 0) return "Queda en negativo. Está permitido y se registra con el motivo.";
  if (despues <= minimo) return `Sigue con stock bajo: el mínimo es ${unidades(minimo)}.`;
  return `Queda por encima del mínimo de ${unidades(minimo)}.`;
}

const valorClassName = "font-display text-[22px] leading-[1.2] font-semibold tabular-nums";

interface StockPreviewProps {
  stockActual: number;
  stockMinimo: number;
  despues: number | null;
}

export function StockPreview({ stockActual, stockMinimo, despues }: StockPreviewProps) {
  const colorStock = (stock: number) =>
    presentarStock({ estado: "Activo", stockActual: stock, stockMinimo }).colorClassName;
  const colorNota = despues !== null && despues <= stockMinimo ? colorStock(despues) : "";

  return (
    <section
      aria-label="Cómo queda el stock"
      className="flex flex-col gap-2.5 rounded-xl bg-canvas p-4"
    >
      <div className="flex flex-wrap items-end gap-x-5 gap-y-2">
        <dl className="flex flex-col gap-0.5">
          <dt className="text-sm font-semibold text-ink-soft">Stock actual</dt>
          <dd className={`${valorClassName} ${colorStock(stockActual)}`}>
            {describirStock(stockActual)}
          </dd>
        </dl>
        <ArrowRight size={20} aria-hidden="true" className="mb-1.5 text-muted" />
        <dl className="flex flex-col gap-0.5">
          <dt className="text-sm font-semibold text-ink-soft">Después de registrar</dt>
          <dd
            className={`${valorClassName} ${despues === null ? "text-muted" : colorStock(despues)}`}
          >
            {despues === null ? "—" : describirStock(despues)}
          </dd>
        </dl>
      </div>
      <p
        aria-live="polite"
        className={`text-sm ${colorNota ? `font-semibold ${colorNota}` : "text-ink-soft"}`}
      >
        {describirNota(despues, stockMinimo)}
      </p>
    </section>
  );
}
