import type { ReactNode } from "react";
import { ArrowUpDown, Ban, Barcode, MapPin, TriangleAlert, type LucideIcon } from "lucide-react";
import { Button } from "../../../shared/components/Button";
import { Notice } from "../../../shared/components/Notice";
import { formatPrice } from "../../../shared/utils/format";
import type { ProductoDTO } from "../models/ProductoDTO";
import { formatearUbicacion } from "../utils/productos.utils";
import {
  describirAlerta,
  describirStock,
  describirStockMinimo,
  presentarStock,
} from "../utils/stock.utils";

const valorDestacado = "font-display text-[28px] leading-[1.2] font-semibold tracking-[-0.01em]";
const etiqueta = "text-sm font-semibold text-ink-soft";

function DatoProducto({ icon: Icon, children }: { icon: LucideIcon; children: ReactNode }) {
  return (
    <div className="flex items-start gap-3">
      <span
        aria-hidden="true"
        className="inline-flex size-9 flex-none items-center justify-center rounded-lg bg-canvas text-ink-soft"
      >
        <Icon size={18} />
      </span>
      <div className="flex min-w-0 flex-col gap-0.5">{children}</div>
    </div>
  );
}

export function ProductDetail({ producto }: { producto: ProductoDTO }) {
  const inactivo = producto.estado === "Inactivo";
  const stock = presentarStock(producto);
  const alerta = stock.alerta ? describirAlerta(producto, stock.estado) : null;
  const ubicacion = formatearUbicacion(producto.ubicacion);
  const codigos = producto.codigosBarras;

  return (
    <>
      {inactivo && (
        <Notice tone="danger" icon={Ban} title="Producto inactivo">
          {producto.motivoBaja && <span>Motivo de baja: {producto.motivoBaja}</span>}
          <span className="text-sm text-ink-soft">
            Para venderlo hace falta el código de un supervisor.
          </span>
        </Notice>
      )}
      {alerta && (
        <Notice tone={stock.agotado ? "danger" : "warning"} title={alerta.titulo}>
          <span className="text-ink-soft">{alerta.texto}</span>
        </Notice>
      )}

      <div className="flex flex-col gap-3">
        <div className="flex flex-col gap-1 rounded-xl bg-canvas p-4">
          <span className={etiqueta}>Precio unitario sin IVA</span>
          <span className={valorDestacado}>{formatPrice(producto.precioUnitario)}</span>
        </div>
        <div className="flex flex-col gap-3 rounded-xl bg-canvas p-4">
          <div className="flex flex-col gap-1">
            <span className={etiqueta}>Stock actual</span>
            <span
              className={`inline-flex items-center gap-2 ${valorDestacado} ${stock.colorClassName}`}
            >
              {stock.alerta && <TriangleAlert size={22} strokeWidth={2.2} aria-hidden="true" />}
              {describirStock(producto.stockActual)}
            </span>
            <span className="text-sm text-ink-soft">
              {describirStockMinimo(producto.stockMinimo)}
            </span>
          </div>
          <Button icon={ArrowUpDown} disabled className="self-start">
            Ajustar stock
          </Button>
        </div>
      </div>

      <dl className="flex flex-col gap-4">
        <DatoProducto icon={MapPin}>
          <dt className={etiqueta}>Ubicación en el depósito</dt>
          <dd className={ubicacion && !inactivo ? "text-ink" : "text-muted"}>
            {ubicacion ?? "Sin ubicación cargada"}
          </dd>
        </DatoProducto>
        <DatoProducto icon={Barcode}>
          <dt className={`${etiqueta} mb-1`}>
            Tiene{" "}
            {codigos.length === 1 ? "1 código de barras" : `${codigos.length} códigos de barras`}
          </dt>
          <dd>
            <ul className="flex flex-wrap gap-2">
              {codigos.map((codigo) => (
                <li key={codigo} className="rounded-lg bg-canvas px-2.5 py-1 font-mono text-[15px]">
                  {codigo}
                </li>
              ))}
            </ul>
          </dd>
        </DatoProducto>
      </dl>
    </>
  );
}
