import { ArrowUpDown, Ban, Barcode, MapPin, Pencil, RotateCcw, TriangleAlert } from "lucide-react";
import { Button } from "../../../shared/components/Button";
import { Notice } from "../../../shared/components/Notice";
import { DetailPanel } from "../../../shared/components/DetailPanel";
import { formatPrice } from "../../../shared/utils/format";
import { obtenerEstadoStock } from "../utils/productos.utils";
import { presentarStock } from "./stockPresentation";

import type { DetailPanelState } from "../../../shared/hooks/useDetailPanel";
import type { ProductoDTO } from "../models/ProductoDTO";

export const DETALLE_PRODUCTO_ID = "detalle-producto";

interface ProductDetailPanelProps {
  panel: DetailPanelState<ProductoDTO>;
}

function unidades(cantidad: number): string {
  return cantidad === 1 ? "1 unidad" : `${cantidad} unidades`;
}

function describirStock(stock: number): string {
  if (stock === -1) return "Falta 1 unidad";
  if (stock < 0) return `Faltan ${unidades(-stock)}`;
  if (stock === 0) return "Sin stock";
  return unidades(stock);
}

function describirAlerta(producto: ProductoDTO): { titulo: string; texto: string } {
  const { stockActual, stockMinimo } = producto;
  const minimo = `el mínimo es ${unidades(stockMinimo)}.`;
  const estado = obtenerEstadoStock(stockActual, stockMinimo);

  if (estado === "negativo") {
    return {
      titulo: "Stock negativo",
      texto:
        stockActual === -1
          ? "Se vendió 1 unidad más de las que había."
          : `Se vendieron ${unidades(-stockActual)} más de las que había.`,
    };
  }
  if (estado === "sinStock")
    return { titulo: "Sin stock", texto: `No quedan unidades y ${minimo}` };

  return {
    titulo: "Stock bajo",
    texto: `${stockActual === 1 ? "Queda 1 unidad" : `Quedan ${unidades(stockActual)}`} y ${minimo}`,
  };
}

function DetalleProducto({ producto }: { producto: ProductoDTO }) {
  const inactivo = producto.estado === "Inactivo";
  const { alerta, agotado, colorClassName } = presentarStock(producto);
  const textoAlerta = alerta ? describirAlerta(producto) : null;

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
      {textoAlerta && (
        <Notice tone={agotado ? "danger" : "warning"} title={textoAlerta.titulo}>
          <span className="text-ink-soft">{textoAlerta.texto}</span>
        </Notice>
      )}

      <div className="flex flex-col gap-3">
        <div className="flex flex-col gap-1 rounded-xl bg-canvas p-4">
          <span className="text-sm font-semibold text-ink-soft">Precio unitario sin IVA</span>
          <span className="font-display text-[28px] leading-[1.2] font-semibold tracking-[-0.01em]">
            {formatPrice(producto.precioUnitario)}
          </span>
        </div>
        <div className="flex flex-col gap-3 rounded-xl bg-canvas p-4">
          <div className="flex flex-col gap-1">
            <span className="text-sm font-semibold text-ink-soft">Stock actual</span>
            <span
              className={`inline-flex items-center gap-2 font-display text-[28px] leading-[1.2] font-semibold tracking-[-0.01em] ${colorClassName}`}
            >
              {alerta && <TriangleAlert size={22} strokeWidth={2.2} aria-hidden="true" />}
              {describirStock(producto.stockActual)}
            </span>
            <span className="text-sm text-ink-soft">
              Stock mínimo: {unidades(producto.stockMinimo)}
            </span>
          </div>
          <Button icon={ArrowUpDown} disabled className="self-start">
            Ajustar stock
          </Button>
        </div>
      </div>

      <dl className="flex flex-col gap-4">
        <div className="flex items-start gap-3">
          <span
            aria-hidden="true"
            className="inline-flex size-9 flex-none items-center justify-center rounded-lg bg-canvas text-ink-soft"
          >
            <MapPin size={18} />
          </span>
          <div className="flex flex-col gap-0.5">
            <dt className="text-sm font-semibold text-ink-soft">Ubicación en el depósito</dt>
            <dd className={producto.ubicacion && !inactivo ? "text-ink" : "text-muted"}>
              {producto.ubicacion
                ? `${producto.ubicacion.sector} · ${producto.ubicacion.estante}`
                : "Sin ubicación cargada"}
            </dd>
          </div>
        </div>
        <div className="flex items-start gap-3">
          <span
            aria-hidden="true"
            className="inline-flex size-9 flex-none items-center justify-center rounded-lg bg-canvas text-ink-soft"
          >
            <Barcode size={18} />
          </span>
          <div className="flex min-w-0 flex-col gap-1.5">
            <dt className="text-sm font-semibold text-ink-soft">
              Tiene{" "}
              {producto.codigosBarras.length === 1
                ? "1 código de barras"
                : `${producto.codigosBarras.length} códigos de barras`}
            </dt>
            <dd>
              <ul className="flex flex-wrap gap-2">
                {producto.codigosBarras.map((codigo) => (
                  <li
                    key={codigo}
                    className="rounded-lg bg-canvas px-2.5 py-1 font-mono text-[15px]"
                  >
                    {codigo}
                  </li>
                ))}
              </ul>
            </dd>
          </div>
        </div>
      </dl>
    </>
  );
}

function AccionesProducto({ inactivo }: { inactivo: boolean }) {
  return (
    <>
      {inactivo ? (
        <Button icon={RotateCcw} disabled>
          Reactivar
        </Button>
      ) : (
        <Button variant="danger" icon={Ban} disabled>
          Dar de baja
        </Button>
      )}
      <Button variant="primary" icon={Pencil} disabled>
        Editar producto
      </Button>
    </>
  );
}

export function ProductDetailPanel({ panel }: ProductDetailPanelProps) {
  const producto = panel.shown;

  return (
    <DetailPanel
      id={DETALLE_PRODUCTO_ID}
      panel={panel}
      title={producto?.nombre}
      context={producto && `${producto.familia} / ${producto.categoria}`}
      actions={<AccionesProducto inactivo={producto?.estado === "Inactivo"} />}
    >
      {producto && <DetalleProducto producto={producto} />}
    </DetailPanel>
  );
}
