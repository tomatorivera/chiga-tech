import { Ban, Layers, TriangleAlert } from "lucide-react";
import { SegmentedControl } from "../../../shared/components/form/SegmentedControl";
import { SearchField } from "../../../shared/components/form/SearchField";
import { SelectField } from "../../../shared/components/form/SelectField";
import { plural } from "../../../shared/utils/format";
import { agruparPorFamilia, filtrarProductos } from "../utils/productos.utils";
import type { SegmentedOption, SelectOption } from "../../../shared/types/components.types";
import type { ProductoDTO } from "../models/ProductoDTO";
import type { FiltroProductos, FiltrosProductos } from "../types/productos.types";
import type { RefObject } from "react";

const filtrosDisponibles: Omit<SegmentedOption<FiltroProductos>, "count">[] = [
  { value: "Todos", label: "Todos" },
  { value: "Stock bajo", label: "Stock bajo", icon: TriangleAlert, tone: "warning" },
  { value: "Inactivos", label: "Inactivos", icon: Ban, tone: "danger" },
];

interface ProductFiltersProps {
  inputRef: RefObject<HTMLInputElement | null>;
  busqueda: string;
  onBusquedaChange: (busqueda: string) => void;
  filtros: FiltrosProductos;
  onFiltrosChange: (filtros: FiltrosProductos) => void;
  productos: ProductoDTO[];
  catalogo: ProductoDTO[];
  cargando: boolean;
}

function describirResultados(cargando: boolean, cantidad: number): string {
  if (cargando) return "Buscando…";
  return cantidad > 0 ? plural(cantidad, "producto", "productos") : "";
}

export function ProductFilters({
  inputRef,
  busqueda,
  onBusquedaChange,
  filtros,
  onFiltrosChange,
  productos,
  catalogo,
  cargando,
}: ProductFiltersProps) {
  const opcionesFamilia: SelectOption[] = [
    { value: "", label: `Todas las familias (${productos.length})` },
    ...agruparPorFamilia(catalogo).map(({ nombre }) => ({
      value: nombre,
      label: `${nombre} (${productos.filter((producto) => producto.familia === nombre).length})`,
    })),
  ];

  const opcionesEstado: SegmentedOption<FiltroProductos>[] = filtrosDisponibles.map((opcion) => ({
    ...opcion,
    count: filtrarProductos(productos, { ...filtros, estado: opcion.value }).length,
  }));

  const cantidadVisibles = filtrarProductos(productos, filtros).length;

  return (
    <div
      role="search"
      className="flex flex-wrap items-end gap-x-6 gap-y-4 min-[1280px]:max-[1365px]:gap-x-4 min-[1280px]:flex-nowrap"
    >
      <SearchField
        ref={inputRef}
        label="Buscar producto"
        value={busqueda}
        onValueChange={onBusquedaChange}
        placeholder="Buscá nombre o código"
        className="basis-full min-[640px]:max-w-160 min-[1280px]:min-w-72 min-[1280px]:flex-[1_1_0%] min-[1280px]:basis-auto"
      />
      <p role="status" className="sr-only">
        {describirResultados(cargando, cantidadVisibles)}
      </p>

      <div className="flex flex-wrap items-end gap-x-6 gap-y-4 max-[639px]:basis-full min-[1280px]:max-[1365px]:gap-x-4 min-[1280px]:flex-nowrap">
        <SelectField
          label="Familia"
          icon={Layers}
          value={filtros.familia}
          options={opcionesFamilia}
          onChange={(familia) => onFiltrosChange({ ...filtros, familia })}
          className="max-w-160 min-w-60 flex-[1_1_300px] max-[639px]:basis-full min-[1280px]:w-62 min-[1280px]:flex-none"
        />
        <SegmentedControl
          label="Estado"
          value={filtros.estado}
          options={opcionesEstado}
          onChange={(estado) => onFiltrosChange({ ...filtros, estado })}
          className="max-[639px]:basis-full"
        />
      </div>
    </div>
  );
}
