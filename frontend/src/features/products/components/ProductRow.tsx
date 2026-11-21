import { TriangleAlert } from "lucide-react";
import { RowArrowCell } from "../../../shared/components/table/RowArrowCell";
import { RowTrigger } from "../../../shared/components/table/RowTrigger";
import { SelectableRow } from "../../../shared/components/table/SelectableRow";
import { formatPrice } from "../../../shared/utils/format";
import type { ProductoDTO } from "../models/ProductoDTO";
import { formatearUbicacion } from "../utils/productos.utils";
import { obtenerTextoStock, presentarStock } from "../utils/stock.utils";
import { DETALLE_PRODUCTO_ID } from "./ProductDetailPanel";

interface ProductRowProps {
  producto: ProductoDTO;
  seleccionado: boolean;
  animar: boolean;
  onSelect: (producto: ProductoDTO, activador: HTMLButtonElement) => void;
}

export function ProductRow({ producto, seleccionado, animar, onSelect }: ProductRowProps) {
  const inactivo = producto.estado === "Inactivo";
  const { alerta, colorClassName } = presentarStock(producto);

  return (
    <SelectableRow
      selected={seleccionado}
      onSelect={(activador) => onSelect(producto, activador)}
      animate={animar}
      className="max-[639px]:flex max-[639px]:items-stretch max-[639px]:rounded-lg"
    >
      <td className="h-16 px-3 py-2 max-[639px]:flex max-[639px]:h-auto max-[639px]:min-h-15 max-[639px]:min-w-0 max-[639px]:flex-auto max-[639px]:items-center max-[639px]:p-2">
        <div className="flex min-w-0 flex-col">
          <RowTrigger
            label={`Ver detalles de ${producto.nombre}`}
            selected={seleccionado}
            controls={DETALLE_PRODUCTO_ID}
            className={`max-[639px]:line-clamp-2 ${
              inactivo ? "text-muted" : seleccionado ? "text-brand" : "text-ink"
            }`}
          >
            {producto.nombre}
          </RowTrigger>
          {inactivo ? (
            <span className="text-[13px] font-semibold text-danger-ink">Inactivo</span>
          ) : (
            <span className="text-[13px] font-semibold text-success-ink max-[639px]:hidden">
              Activo
            </span>
          )}
        </div>
      </td>
      <td
        className={`px-3 py-2 whitespace-nowrap @max-3xl:hidden max-[639px]:hidden ${
          producto.ubicacion && !inactivo ? "text-ink" : "text-muted"
        }`}
      >
        {formatearUbicacion(producto.ubicacion) ?? "Sin ubicación"}
      </td>
      <td
        className={`py-2 pr-6 pl-3 text-right whitespace-nowrap tabular-nums @max-[480px]:pr-3 max-[639px]:hidden ${
          inactivo ? "text-muted" : "text-ink"
        }`}
      >
        {formatPrice(producto.precioUnitario)}
      </td>
      <td className="px-3 py-2 text-right leading-tight whitespace-nowrap tabular-nums max-[639px]:flex max-[639px]:flex-none max-[639px]:flex-col max-[639px]:items-end max-[639px]:justify-center max-[639px]:rounded-r-lg max-[639px]:p-2 max-[639px]:text-right">
        <span className={`inline-flex items-center gap-1.5 font-semibold ${colorClassName}`}>
          {alerta && <TriangleAlert size={16} strokeWidth={2.2} aria-hidden="true" />}
          {obtenerTextoStock(producto.stockActual)}
        </span>
        <span className="block text-[13px] text-muted">{`mínimo: ${producto.stockMinimo}`}</span>
      </td>
      <RowArrowCell selected={seleccionado} className="@max-[480px]:hidden max-[639px]:hidden" />
    </SelectableRow>
  );
}
