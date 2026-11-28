import type { ProductoDTO } from "../../models/ProductoDTO";
import type {
  DatosNuevoProducto,
  DialogoProducto,
  MovimientoStock,
} from "../../types/productos.types";
import { agruparPorFamilia } from "../../utils/productos.utils";
import { AgregarProductoDialog } from "./AgregarProductoDialog";
import { AjustarStockDialog } from "./AjustarStockDialog";
import { DarDeBajaDialog } from "./DarDeBajaDialog";

interface ProductDialogProps {
  dialogo: DialogoProducto | null;
  catalogo: ProductoDTO[];
  onClose: () => void;
  onAgregar: (datos: DatosNuevoProducto) => void;
  onAjustarStock: (producto: ProductoDTO, movimiento: MovimientoStock) => void;
  onDarDeBaja: (producto: ProductoDTO, motivo: string) => void;
}

export function ProductDialog({
  dialogo,
  catalogo,
  onClose,
  onAgregar,
  onAjustarStock,
  onDarDeBaja,
}: ProductDialogProps) {
  if (dialogo?.tipo === "alta") {
    return (
      <AgregarProductoDialog
        familias={agruparPorFamilia(catalogo)}
        codigosExistentes={Object.fromEntries(
          catalogo.flatMap((producto) =>
            producto.codigosBarras.map((codigo) => [codigo, producto.nombre]),
          ),
        )}
        onClose={onClose}
        onConfirm={onAgregar}
      />
    );
  }
  if (dialogo?.tipo === "ajuste") {
    return (
      <AjustarStockDialog
        producto={dialogo.producto}
        onClose={onClose}
        onConfirm={(movimiento) => onAjustarStock(dialogo.producto, movimiento)}
      />
    );
  }
  if (dialogo?.tipo === "baja") {
    return (
      <DarDeBajaDialog
        producto={dialogo.producto}
        onClose={onClose}
        onConfirm={(motivo) => onDarDeBaja(dialogo.producto, motivo)}
      />
    );
  }
  return null;
}
