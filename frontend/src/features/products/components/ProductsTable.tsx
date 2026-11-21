import { ChevronRight, CircleArrowRight, Layers, TriangleAlert } from "lucide-react";
import type { ProductoDTO } from "../models/ProductoDTO";
import type { GrupoFamiliaProductos } from "../utils/productos.utils";
import { formatoPrecio, obtenerTextoStock } from "../utils/productos.utils";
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
  demora: number;
  onSelect: ProductsTableProps["onSelect"];
}

const encabezadoClassName =
  "h-13 border-b-8 border-transparent bg-band bg-clip-padding px-3 text-left text-sm font-medium text-ink-soft first:rounded-l-lg last:rounded-r-lg";

function plural(cantidad: number, singular: string, varios: string): string {
  return `${cantidad} ${cantidad === 1 ? singular : varios}`;
}

function ProductRow({ producto, seleccionado, animar, demora, onSelect }: ProductRowProps) {
  const inactivo = producto.estado === "Inactivo";
  const { alerta, colorClassName } = presentarStock(producto);
  const fondoClassName = seleccionado ? "bg-selected" : "group-hover:bg-canvas";
  const celdaClassName = `${fondoClassName} transition-colors first:rounded-l-lg last:rounded-r-lg`;

  return (
    <tr
      onClick={(event) => {
        const activador = event.currentTarget.querySelector("button");
        if (activador) onSelect(producto, activador);
      }}
      style={{ animationDelay: `${demora}ms` }}
      className={`group cursor-pointer max-[639px]:flex max-[639px]:items-stretch max-[639px]:rounded-lg ${
        animar ? "motion-safe:animate-row-in" : ""
      }`}
    >
      <td
        className={`${celdaClassName} h-16 px-3 py-2 max-[639px]:flex max-[639px]:h-auto max-[639px]:min-h-15 max-[639px]:min-w-0 max-[639px]:flex-auto max-[639px]:items-center max-[639px]:p-2`}
      >
        <div className="flex min-w-0 flex-col">
          <button
            type="button"
            aria-label={`Ver detalles de ${producto.nombre}`}
            aria-expanded={seleccionado}
            aria-controls={seleccionado ? "detalle-producto" : undefined}
            className={`block max-w-full cursor-pointer rounded-md text-left leading-[1.3] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-focus max-[639px]:line-clamp-2 ${
              inactivo ? "text-muted" : seleccionado ? "text-brand" : "text-ink"
            }`}
          >
            {producto.nombre}
          </button>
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
        className={`${celdaClassName} px-3 py-2 whitespace-nowrap @max-3xl:hidden max-[639px]:hidden ${
          producto.ubicacion && !inactivo ? "text-ink" : "text-muted"
        }`}
      >
        {producto.ubicacion
          ? `${producto.ubicacion.sector} · ${producto.ubicacion.estante}`
          : "Sin ubicación"}
      </td>
      <td
        className={`${celdaClassName} py-2 pr-6 pl-3 text-right whitespace-nowrap tabular-nums @max-[480px]:pr-3 max-[639px]:hidden ${
          inactivo ? "text-muted" : "text-ink"
        }`}
      >
        {formatoPrecio(producto.precioUnitario)}
      </td>
      <td
        className={`${celdaClassName} px-3 py-2 text-right leading-tight whitespace-nowrap tabular-nums max-[639px]:flex max-[639px]:flex-none max-[639px]:flex-col max-[639px]:items-end max-[639px]:justify-center max-[639px]:rounded-r-lg max-[639px]:p-2 max-[639px]:text-right`}
      >
        <span className={`inline-flex items-center gap-1.5 font-semibold ${colorClassName}`}>
          {alerta && <TriangleAlert size={16} strokeWidth={2.2} aria-hidden="true" />}
          {obtenerTextoStock(producto.stockActual)}
        </span>
        <span className="block text-[13px] text-muted">{`mínimo: ${producto.stockMinimo}`}</span>
      </td>
      <td
        className={`${celdaClassName} py-2 pr-2 pl-0 text-right @max-[480px]:hidden max-[639px]:hidden`}
      >
        <CircleArrowRight
          size={24}
          strokeWidth={seleccionado ? 2.6 : 2}
          aria-hidden="true"
          className={`inline-block align-middle transition-[translate,color] group-hover:translate-x-0.5 group-hover:text-ink ${
            seleccionado ? "text-brand" : "text-line-control"
          }`}
        />
      </td>
    </tr>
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
                    <div
                      className={`grid motion-reduce:[transition:none] ${
                        abierta
                          ? "visible grid-rows-[1fr] opacity-100 [transition:grid-template-rows_520ms_var(--ease-settle),opacity_280ms_ease-out_40ms,visibility_0s]"
                          : "invisible grid-rows-[0fr] opacity-0 [transition:grid-template-rows_420ms_var(--ease-settle),opacity_200ms_ease-out,visibility_0s_linear_420ms]"
                      }`}
                    >
                      <div className="min-h-0 overflow-hidden">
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
                                <th scope="col" className={encabezadoClassName}>
                                  Nombre <span className="@max-[480px]:hidden">del producto</span>
                                </th>
                                <th
                                  scope="col"
                                  className={`${encabezadoClassName} w-45 @max-3xl:hidden`}
                                >
                                  Ubicación
                                </th>
                                <th
                                  scope="col"
                                  className={`${encabezadoClassName} w-32 pr-6 text-right @max-[480px]:w-26 @max-[480px]:pr-3`}
                                >
                                  Precio <span className="@max-[480px]:hidden">sin IVA</span>
                                </th>
                                <th
                                  scope="col"
                                  className={`${encabezadoClassName} w-32 text-right @max-[480px]:w-24`}
                                >
                                  Stock <span className="@max-[480px]:hidden">restante</span>
                                </th>
                                <th
                                  scope="col"
                                  className={`${encabezadoClassName} w-12 @max-[480px]:hidden`}
                                >
                                  <span className="sr-only">Ver en el panel</span>
                                </th>
                              </tr>
                            </thead>
                            <tbody className="max-[639px]:block">
                              {categoria.productos.map((producto, posicion) => (
                                <ProductRow
                                  key={producto.id}
                                  producto={producto}
                                  seleccionado={producto.id === productoSeleccionadoId}
                                  animar={abierta}
                                  demora={Math.min(posicion, 8) * 35}
                                  onSelect={onSelect}
                                />
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    </div>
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
