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

interface DatoProductoProps {
  icon: LucideIcon;
  label: string;
  valorClassName?: string;
  children: ReactNode;
}

function DatoProducto({ icon: Icon, label, valorClassName, children }: DatoProductoProps) {
  return (
    <div className="relative flex min-w-0 flex-col gap-1 pl-12">
      <dt className={etiqueta}>
        <span
          aria-hidden="true"
          className="absolute top-0 left-0 inline-flex size-9 items-center justify-center rounded-lg bg-canvas text-ink-soft"
        >
          <Icon size={18} />
        </span>
        {label}
      </dt>
      <dd className={valorClassName}>{children}</dd>
    </div>
  );
}

interface ProductDetailProps {
  producto: ProductoDTO;
  onAjustarStock: () => void;
}

export function ProductDetail({ producto, onAjustarStock }: ProductDetailProps) {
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
        <dl className="flex flex-col gap-1 rounded-xl bg-canvas p-4">
          <dt className={etiqueta}>Precio unitario sin IVA</dt>
          <dd className={valorDestacado}>{formatPrice(producto.precioUnitario)}</dd>
        </dl>
        <div className="flex flex-col gap-3 rounded-xl bg-canvas p-4">
          <dl className="flex flex-col gap-1">
            <dt className={etiqueta}>Stock actual</dt>
            <dd
              className={`inline-flex items-center gap-2 ${valorDestacado} ${stock.colorClassName}`}
            >
              {stock.alerta && <TriangleAlert size={22} strokeWidth={2.2} aria-hidden="true" />}
              {describirStock(producto.stockActual)}
            </dd>
            <dd className="text-sm text-ink-soft">{describirStockMinimo(producto.stockMinimo)}</dd>
          </dl>
          <Button icon={ArrowUpDown} onClick={onAjustarStock} className="self-start">
            Ajustar stock
          </Button>
        </div>
      </div>

      <dl className="flex flex-col gap-4">
        <DatoProducto
          icon={MapPin}
          label="Ubicación en el depósito"
          valorClassName={ubicacion && !inactivo ? "text-ink" : "text-muted"}
        >
          {ubicacion ?? "Sin ubicación cargada"}
        </DatoProducto>
        <DatoProducto
          icon={Barcode}
          label={`Tiene ${codigos.length === 1 ? "1 código de barras" : `${codigos.length} códigos de barras`}`}
        >
          <ul className="flex flex-wrap gap-2">
            {codigos.map((codigo) => (
              <li key={codigo} className="rounded-lg bg-canvas px-2.5 py-1 font-mono text-[15px]">
                {codigo}
              </li>
            ))}
          </ul>
        </DatoProducto>
      </dl>
    </>
  );
}
