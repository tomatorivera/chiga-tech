import type { CategoriaDTO } from "../../models/CategoriaDTO";
import type { TipoMovimiento } from "../../models/MovimientoStockCrearDTO";
import type { ProductoDTO } from "../../models/ProductoDTO";
import type { DialogoProducto } from "../../types/productos.types";
import { AgregarProductoDialog } from "./AgregarProductoDialog";
import { AjustarStockDialog } from "./AjustarStockDialog";
import { DarDeBajaDialog } from "./DarDeBajaDialog";

interface ProductDialogProps {
  dialogo: DialogoProducto | null;
  categorias: CategoriaDTO[];
  onClose: () => void;
  onAgregado: (producto: ProductoDTO) => Promise<void>;
  onStockAjustado: (producto: ProductoDTO, tipo: TipoMovimiento) => Promise<void>;
  onDadoDeBaja: (producto: ProductoDTO) => Promise<void>;
}

export function ProductDialog({
  dialogo,
  categorias,
  onClose,
  onAgregado,
  onStockAjustado,
  onDadoDeBaja,
}: ProductDialogProps) {
  if (dialogo?.tipo === "alta") {
    return (
      <AgregarProductoDialog categorias={categorias} onClose={onClose} onAgregado={onAgregado} />
    );
  }
  if (dialogo?.tipo === "ajuste") {
    return (
      <AjustarStockDialog
        producto={dialogo.producto}
        onClose={onClose}
        onRegistrado={(tipo) => onStockAjustado(dialogo.producto, tipo)}
      />
    );
  }
  if (dialogo?.tipo === "baja") {
    return (
      <DarDeBajaDialog
        producto={dialogo.producto}
        onClose={onClose}
        onDadoDeBaja={() => onDadoDeBaja(dialogo.producto)}
      />
    );
  }
  return null;
}
