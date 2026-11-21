import type { ChangeEvent, RefObject } from "react";
import { Ban, ChevronDown, Layers, Search, TriangleAlert, X } from "lucide-react";
import type { FiltroProductos } from "../utils/productos.utils";

export interface OpcionFamilia {
  nombre: string;
  cantidad: number;
}

export interface OpcionFiltro {
  valor: FiltroProductos;
  etiqueta: string;
  cantidad: number;
}

interface ProductFiltersProps {
  inputRef: RefObject<HTMLInputElement | null>;
  busqueda: string;
  onBusquedaChange: (event: ChangeEvent<HTMLInputElement>) => void;
  onBusquedaClear: () => void;
  cantidadTotal: number;
  familia: string;
  familias: OpcionFamilia[];
  onFamiliaChange: (familia: string) => void;
  filtro: FiltroProductos;
  opcionesFiltro: OpcionFiltro[];
  onFiltroChange: (filtro: FiltroProductos) => void;
  resumenResultados: string;
}

const campoClassName =
  "flex h-12 items-center rounded-lg border border-line-control bg-surface shadow-control focus-within:border-focus focus-within:shadow-[0_0_0_3px_rgb(82_120_99/0.18)]";

export function ProductFilters({
  inputRef,
  busqueda,
  onBusquedaChange,
  onBusquedaClear,
  cantidadTotal,
  familia,
  familias,
  onFamiliaChange,
  filtro,
  opcionesFiltro,
  onFiltroChange,
  resumenResultados,
}: ProductFiltersProps) {
  const indiceFiltro = opcionesFiltro.findIndex((opcion) => opcion.valor === filtro);
  const cantidadOpciones = opcionesFiltro.length;
  const anchoMarcador = `calc((100% - ${8 + (cantidadOpciones - 1) * 4}px) / ${cantidadOpciones})`;

  return (
    <div
      role="search"
      className="flex flex-wrap items-end gap-x-6 gap-y-4 min-[1280px]:max-[1365px]:gap-x-4 min-[1280px]:flex-nowrap"
    >
      <div className="flex min-w-0 basis-full flex-col gap-2 min-[640px]:max-w-160 min-[1280px]:min-w-72 min-[1280px]:flex-[1_1_0%] min-[1280px]:basis-auto">
        <label htmlFor="buscar-producto" className="text-base font-semibold text-ink">
          Buscar producto
        </label>
        <div className={`${campoClassName} gap-3 pr-2.5 pl-3.5`}>
          <Search size={20} aria-hidden="true" className="shrink-0 text-muted" />
          <input
            ref={inputRef}
            id="buscar-producto"
            type="search"
            autoComplete="off"
            value={busqueda}
            onChange={onBusquedaChange}
            onKeyDown={(event) => {
              if (event.key === "Enter") event.preventDefault();
            }}
            placeholder="Buscá nombre o código"
            className="h-full w-0 min-w-0 flex-1 scroll-mt-4 bg-transparent text-base text-ink outline-none placeholder:text-muted [&::-webkit-search-cancel-button]:appearance-none"
          />
          {busqueda !== "" && (
            <button
              type="button"
              aria-label="Borrar búsqueda"
              onClick={onBusquedaClear}
              className="inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-lg text-ink-soft transition-colors hover:bg-surface-sunken focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
            >
              <X size={18} aria-hidden="true" />
            </button>
          )}
          <kbd className="shrink-0 rounded-md bg-canvas px-2 py-0.75 font-mono text-[13px] font-semibold text-ink-soft max-[639px]:hidden">
            F2
          </kbd>
        </div>
      </div>
      <p role="status" className="sr-only">
        {resumenResultados}
      </p>

      <div className="flex flex-wrap items-end gap-x-6 gap-y-4 max-[639px]:basis-full min-[1280px]:max-[1365px]:gap-x-4 min-[1280px]:flex-nowrap">
        <div className="flex max-w-160 min-w-60 flex-[1_1_300px] flex-col gap-2 max-[639px]:basis-full min-[1280px]:w-62 min-[1280px]:flex-none">
          <label htmlFor="familia-producto" className="text-base font-semibold text-ink">
            Familia
          </label>
          <div className={`relative ${campoClassName}`}>
            <Layers
              size={18}
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 text-muted"
            />
            <select
              id="familia-producto"
              value={familia}
              onChange={(event) => onFamiliaChange(event.target.value)}
              className="h-full w-full cursor-pointer appearance-none rounded-lg bg-transparent pr-9 pl-10 text-base font-semibold text-ink outline-none"
            >
              <option value="">Todas las familias ({cantidadTotal})</option>
              {familias.map((opcion) => (
                <option key={opcion.nombre} value={opcion.nombre}>
                  {opcion.nombre} ({opcion.cantidad})
                </option>
              ))}
            </select>
            <ChevronDown
              size={18}
              aria-hidden="true"
              className="pointer-events-none absolute right-3.5 text-ink-soft"
            />
          </div>
        </div>

        <div className="flex min-w-0 max-w-full flex-col gap-2 max-[639px]:basis-full">
          <span id="estado-producto" className="text-base font-semibold text-ink">
            Estado
          </span>
          <div
            role="group"
            aria-labelledby="estado-producto"
            className="relative inline-grid max-w-full auto-cols-fr grid-flow-col gap-1 overflow-x-auto rounded-[10px] bg-surface-sunken p-1 [scrollbar-width:none] max-[639px]:grid"
          >
            <span
              aria-hidden="true"
              className="absolute top-1 bottom-1 left-1 rounded-[7px] bg-surface shadow-[0_1px_3px_rgb(23_59_50/0.14)] transition-transform duration-560 ease-spring motion-reduce:transition-none"
              style={{
                width: anchoMarcador,
                transform: `translateX(calc(${indiceFiltro * 100}% + ${indiceFiltro * 4}px))`,
              }}
            />
            {opcionesFiltro.map((opcion) => (
              <button
                key={opcion.valor}
                type="button"
                aria-pressed={filtro === opcion.valor}
                onClick={() => onFiltroChange(opcion.valor)}
                className={`relative inline-flex min-h-10 cursor-pointer items-center justify-center gap-2 rounded-[7px] px-3 text-base min-[1280px]:max-[1365px]:px-2 whitespace-nowrap transition-colors duration-220 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus aria-[pressed=false]:hover:bg-band max-[639px]:gap-1.5 max-[639px]:px-1 max-[639px]:text-sm ${
                  filtro === opcion.valor ? "text-ink" : "text-ink-soft"
                }`}
              >
                {opcion.valor === "Stock bajo" && (
                  <TriangleAlert
                    size={16}
                    aria-hidden="true"
                    className="shrink-0 text-warning-ink max-[639px]:hidden"
                  />
                )}
                {opcion.valor === "Inactivos" && (
                  <Ban
                    size={16}
                    aria-hidden="true"
                    className="shrink-0 text-danger-ink max-[639px]:hidden"
                  />
                )}
                {opcion.etiqueta}{" "}
                <span className="text-ink-soft tabular-nums max-[639px]:hidden">
                  ({opcion.cantidad})
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
