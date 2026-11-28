import type { CategoriaDTO } from "../../models/CategoriaDTO";
import type { MovimientoStockCrearDTO } from "../../models/MovimientoStockCrearDTO";
import type { ProductoDTO } from "../../models/ProductoDTO";
import type { ProductoGuardarDTO } from "../../models/ProductoGuardarDTO";
import type { DialogoProducto } from "../../types/productos.types";
import { AgregarProductoDialog } from "./AgregarProductoDialog";
import { AjustarStockDialog } from "./AjustarStockDialog";
import { DarDeBajaDialog } from "./DarDeBajaDialog";

interface ProductDialogProps {
  dialogo: DialogoProducto | null;
  categorias: CategoriaDTO[];
  onClose: () => void;
  onAgregar: (datos: ProductoGuardarDTO) => Promise<void>;
  onAjustarStock: (producto: ProductoDTO, movimiento: MovimientoStockCrearDTO) => void;
  onDarDeBaja: (producto: ProductoDTO, motivo: string) => void;
}

export function ProductDialog({
  dialogo,
  categorias,
  onClose,
  onAgregar,
  onAjustarStock,
  onDarDeBaja,
}: ProductDialogProps) {
  if (dialogo?.tipo === "alta") {
    return (
      <AgregarProductoDialog categorias={categorias} onClose={onClose} onConfirm={onAgregar} />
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
