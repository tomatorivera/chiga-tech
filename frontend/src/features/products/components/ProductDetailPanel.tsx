import { Ban, Pencil, RotateCcw } from "lucide-react";
import { Button } from "../../../shared/components/Button";
import { DetailPanel } from "../../../shared/components/DetailPanel";
import type { DetailPanelState } from "../../../shared/hooks/useDetailPanel";
import type { ProductoDTO } from "../models/ProductoDTO";
import { ProductDetail } from "./ProductDetail";

export const DETALLE_PRODUCTO_ID = "detalle-producto";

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

export function ProductDetailPanel({ panel }: { panel: DetailPanelState<ProductoDTO> }) {
  const producto = panel.shown;

  return (
    <DetailPanel
      id={DETALLE_PRODUCTO_ID}
      panel={panel}
      title={producto?.nombre}
      context={producto && `${producto.familia} / ${producto.categoria}`}
      actions={<AccionesProducto inactivo={producto?.estado === "Inactivo"} />}
    >
      {producto && <ProductDetail producto={producto} />}
    </DetailPanel>
  );
}
