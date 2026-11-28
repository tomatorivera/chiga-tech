import { Ban, Pencil, RotateCcw } from "lucide-react";
import { Button } from "../../../shared/components/Button";
import { DetailPanel } from "../../../shared/components/DetailPanel";
import type { DetailPanelState } from "../../../shared/hooks/useDetailPanel";
import type { ProductoDTO } from "../models/ProductoDTO";
import { ProductDetail } from "./ProductDetail";

export const DETALLE_PRODUCTO_ID = "detalle-producto";

interface AccionesProductoProps {
  inactivo: boolean;
  onDarDeBaja: () => void;
}

function AccionesProducto({ inactivo, onDarDeBaja }: AccionesProductoProps) {
  return (
    <>
      {inactivo ? (
        <Button icon={RotateCcw} disabled>
          Reactivar
        </Button>
      ) : (
        <Button variant="danger" icon={Ban} onClick={onDarDeBaja}>
          Dar de baja
        </Button>
      )}
      <Button variant="primary" icon={Pencil} disabled>
        Editar producto
      </Button>
    </>
  );
}

interface ProductDetailPanelProps {
  panel: DetailPanelState<ProductoDTO>;
  onAjustarStock: (producto: ProductoDTO) => void;
  onDarDeBaja: (producto: ProductoDTO) => void;
}

export function ProductDetailPanel({
  panel,
  onAjustarStock,
  onDarDeBaja,
}: ProductDetailPanelProps) {
  const producto = panel.shown;

  return (
    <DetailPanel
      id={DETALLE_PRODUCTO_ID}
      panel={panel}
      title={producto?.nombre}
      context={producto && `${producto.familia} / ${producto.categoria}`}
      actions={
        <AccionesProducto
          inactivo={producto?.estado === "Inactivo"}
          onDarDeBaja={() => producto && onDarDeBaja(producto)}
        />
      }
    >
      {producto && (
        <ProductDetail producto={producto} onAjustarStock={() => onAjustarStock(producto)} />
      )}
    </DetailPanel>
  );
}
