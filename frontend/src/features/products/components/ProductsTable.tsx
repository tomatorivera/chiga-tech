import { ChevronRight, Layers, TriangleAlert } from "lucide-react";
import { Collapsible } from "../../../shared/components/Collapsible";
import { RowArrowCell } from "../../../shared/components/table/RowArrowCell";
import { RowTrigger } from "../../../shared/components/table/RowTrigger";
import { SelectableRow } from "../../../shared/components/table/SelectableRow";
import { TableHeaderCell } from "../../../shared/components/table/TableHeaderCell";
import { formatPrice, plural } from "../../../shared/utils/format";
import type { ProductoDTO } from "../models/ProductoDTO";
import type { GrupoFamiliaProductos } from "../utils/productos.utils";
import { obtenerTextoStock } from "../utils/productos.utils";
import { DETALLE_PRODUCTO_ID } from "./ProductDetailPanel";
import { presentarStock } from "./stockPresentation";

interface ProductsTableProps {
  grupos: GrupoFamiliaProductos[];
  gruposCompletos: GrupoFamiliaProductos[];
  filtrando: boolean;
  productoSeleccionadoId: number | null;
  categoriasAbiertas: Record<string, boolean>;
  onToggleCategoria: (clave: string, abierta: boolean) => void;
  onSelect: (producto: ProductoDTO, activador: HTMLButtonElement) => void;
}

interface ProductRowProps {
  producto: ProductoDTO;
  seleccionado: boolean;
  animar: boolean;
  onSelect: ProductsTableProps["onSelect"];
}

function ProductRow({ producto, seleccionado, animar, onSelect }: ProductRowProps) {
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
        {producto.ubicacion
          ? `${producto.ubicacion.sector} · ${producto.ubicacion.estante}`
          : "Sin ubicación"}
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

export function ProductsTable({
  grupos,
  gruposCompletos,
  filtrando,
  productoSeleccionadoId,
  categoriasAbiertas,
  onToggleCategoria,
  onSelect,
}: ProductsTableProps) {
  return (
    <>
      {grupos.map((familia, indiceFamilia) => {
        const completa = gruposCompletos.find((grupo) => grupo.nombre === familia.nombre);
        const totalProductos =
          completa?.categorias.reduce(
            (total, categoria) => total + categoria.productos.length,
            0,
          ) ?? 0;
        const visibles = familia.categorias.reduce(
          (total, categoria) => total + categoria.productos.length,
          0,
        );
        const tituloId = `familia-${indiceFamilia}`;

        return (
          <section
            key={familia.nombre}
            aria-labelledby={tituloId}
            className="grid grid-cols-[56px_minmax(0,1fr)] gap-x-6 gap-y-6 max-[639px]:grid-cols-[40px_minmax(0,1fr)] max-[639px]:gap-x-3 max-[639px]:gap-y-3"
          >
            <span
              aria-hidden="true"
              className="inline-flex size-14 items-center justify-center rounded-2xl bg-accent text-brand max-[639px]:size-10 max-[639px]:rounded-xl"
            >
              <Layers size={26} strokeWidth={1.8} className="max-[639px]:size-5" />
            </span>
            <div className="flex flex-col gap-1 self-center">
              <h2
                id={tituloId}
                className="font-display text-[30px] leading-[1.1] font-bold tracking-tight max-[639px]:text-2xl"
              >
                {familia.nombre}
              </h2>
              <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-base text-muted tabular-nums">
                <span>
                  {plural(totalProductos, "producto", "productos")} en{" "}
                  {plural(completa?.cantidadCategorias ?? 0, "categoría", "categorías")}
                </span>
                {filtrando && (
                  <span className="rounded-full bg-accent-soft px-3 py-0.75 text-sm font-semibold text-brand motion-safe:animate-enter">
                    Mostrando {plural(visibles, "producto filtrado", "productos filtrados")}
                  </span>
                )}
              </p>
            </div>

            <div className="col-span-full flex flex-col gap-3">
              {familia.categorias.map((categoria, indice) => {
                const clave = `${familia.nombre}/${categoria.nombre}`;
                const tablaId = `categoria-${indiceFamilia}-${indice}`;
                const categoriaTituloId = `${tablaId}-titulo`;
                const abierta =
                  categoriasAbiertas[clave] ??
                  (filtrando ||
                    indice === 0 ||
                    categoria.productos.some((producto) => producto.id === productoSeleccionadoId));

                return (
                  <div
                    key={clave}
                    className="flex flex-col rounded-2xl bg-surface-sunken p-2 max-[639px]:p-1.5"
                  >
                    <h3>
                      <button
                        type="button"
                        aria-expanded={abierta}
                        aria-controls={tablaId}
                        onClick={() => onToggleCategoria(clave, !abierta)}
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
                            id={categoriaTituloId}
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
                        id={tablaId}
                        className="scroll-thin mt-1 overflow-x-auto rounded-xl bg-surface p-3 max-[639px]:p-1"
                      >
                        <table
                          aria-labelledby={`${tituloId} ${categoriaTituloId}`}
                          className="w-full table-fixed border-separate border-spacing-0 max-[639px]:block"
                        >
                          <thead className="max-[639px]:hidden">
                            <tr>
                              <TableHeaderCell>
                                Nombre <span className="@max-[480px]:hidden">del producto</span>
                              </TableHeaderCell>
                              <TableHeaderCell className="w-45 @max-3xl:hidden">
                                Ubicación
                              </TableHeaderCell>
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
                                seleccionado={producto.id === productoSeleccionadoId}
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
              })}
            </div>
          </section>
        );
      })}
    </>
  );
}
