import { ChevronRight, TriangleAlert } from "lucide-react";
import { Collapsible } from "../../../shared/components/Collapsible";
import { TableHeaderCell } from "../../../shared/components/table/TableHeaderCell";
import { plural } from "../../../shared/utils/format";
import type { ProductoDTO } from "../models/ProductoDTO";
import type { GrupoCategoriaProductos } from "../types/productos.types";
import { ProductRow } from "./ProductRow";

interface CategoryGroupProps {
  id: string;
  familiaTituloId: string;
  categoria: GrupoCategoriaProductos;
  abierta: boolean;
  onToggle: () => void;
  seleccionadoId: number | null;
  onSelect: (producto: ProductoDTO, activador: HTMLButtonElement) => void;
}

export function CategoryGroup({
  id,
  familiaTituloId,
  categoria,
  abierta,
  onToggle,
  seleccionadoId,
  onSelect,
}: CategoryGroupProps) {
  const tituloId = `${id}-titulo`;

  return (
    <div className="flex flex-col rounded-2xl bg-surface-sunken p-2 max-[639px]:p-1.5">
      <h3>
        <button
          type="button"
          aria-expanded={abierta}
          aria-controls={id}
          onClick={onToggle}
          className="grid min-h-14 w-full cursor-pointer grid-cols-[22px_minmax(0,1fr)] content-center items-start gap-x-4 rounded-[10px] px-6 py-1 text-left transition-colors hover:bg-canvas focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus max-[639px]:min-h-13 max-[639px]:gap-x-2.5 max-[639px]:px-3"
        >
          <ChevronRight
            size={22}
            strokeWidth={2.2}
            aria-hidden="true"
            className={`mt-1.25 text-ink-soft transition-transform duration-560 ease-spring motion-reduce:transition-none ${
              abierta ? "rotate-90" : ""
            }`}
          />
          <span className="flex flex-wrap items-center gap-x-4 gap-y-1 max-[639px]:gap-x-2.5">
            <span
              id={tituloId}
              className="font-display text-[21px] leading-8 font-semibold tracking-[-0.015em] max-[639px]:text-lg"
            >
              {categoria.nombre}
            </span>
            <span className="text-sm text-ink-soft tabular-nums">
              {plural(categoria.productos.length, "producto", "productos")}
            </span>
            {categoria.cantidadStockBajo > 0 && (
              <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-warning-ink max-[639px]:basis-full">
                <TriangleAlert size={15} aria-hidden="true" />
                {categoria.cantidadStockBajo} con stock bajo
              </span>
            )}
          </span>
        </button>
      </h3>
      <Collapsible open={abierta}>
        <div
          id={id}
          className="scroll-thin mt-1 overflow-x-auto rounded-xl bg-surface p-3 max-[639px]:p-1"
        >
          <table
            aria-labelledby={`${familiaTituloId} ${tituloId}`}
            className="w-full table-fixed border-separate border-spacing-0 max-[639px]:block"
          >
            <thead className="max-[639px]:hidden">
              <tr>
                <TableHeaderCell>
                  Nombre <span className="@max-[480px]:hidden">del producto</span>
                </TableHeaderCell>
                <TableHeaderCell className="w-45 @max-3xl:hidden">Ubicación</TableHeaderCell>
                <TableHeaderCell className="w-32 pr-6 text-right @max-[480px]:w-26 @max-[480px]:pr-3">
                  Precio <span className="@max-[480px]:hidden">sin IVA</span>
                </TableHeaderCell>
                <TableHeaderCell className="w-32 text-right @max-[480px]:w-24">
                  Stock <span className="@max-[480px]:hidden">restante</span>
                </TableHeaderCell>
                <TableHeaderCell className="w-12 @max-[480px]:hidden">
                  <span className="sr-only">Ver en el panel</span>
                </TableHeaderCell>
              </tr>
            </thead>
            <tbody className="max-[639px]:block">
              {categoria.productos.map((producto) => (
                <ProductRow
                  key={producto.id}
                  producto={producto}
                  seleccionado={producto.id === seleccionadoId}
                  animar={abierta}
                  onSelect={onSelect}
                />
              ))}
            </tbody>
          </table>
        </div>
      </Collapsible>
    </div>
  );
}
