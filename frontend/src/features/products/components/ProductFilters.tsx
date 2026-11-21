import type { RefObject } from "react";
import { Layers } from "lucide-react";
import { SegmentedControl } from "../../../shared/components/form/SegmentedControl";
import { SearchField } from "../../../shared/components/form/SearchField";
import { SelectField } from "../../../shared/components/form/SelectField";
import type { SegmentedOption, SelectOption } from "../../../shared/types/components.types";
import type { FiltroProductos } from "../utils/productos.utils";

interface ProductFiltersProps {
  inputRef: RefObject<HTMLInputElement | null>;
  busqueda: string;
  onBusquedaChange: (busqueda: string) => void;
  familia: string;
  opcionesFamilia: SelectOption[];
  onFamiliaChange: (familia: string) => void;
  filtro: FiltroProductos;
  opcionesFiltro: SegmentedOption<FiltroProductos>[];
  onFiltroChange: (filtro: FiltroProductos) => void;
  resumenResultados: string;
}

export function ProductFilters({
  inputRef,
  busqueda,
  onBusquedaChange,
  familia,
  opcionesFamilia,
  onFamiliaChange,
  filtro,
  opcionesFiltro,
  onFiltroChange,
  resumenResultados,
}: ProductFiltersProps) {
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
        {resumenResultados}
      </p>

      <div className="flex flex-wrap items-end gap-x-6 gap-y-4 max-[639px]:basis-full min-[1280px]:max-[1365px]:gap-x-4 min-[1280px]:flex-nowrap">
        <SelectField
          label="Familia"
          icon={Layers}
          value={familia}
          options={opcionesFamilia}
          onChange={onFamiliaChange}
          className="max-w-160 min-w-60 flex-[1_1_300px] max-[639px]:basis-full min-[1280px]:w-62 min-[1280px]:flex-none"
        />
        <SegmentedControl
          label="Estado"
          value={filtro}
          options={opcionesFiltro}
          onChange={onFiltroChange}
          className="max-[639px]:basis-full"
        />
      </div>
    </div>
  );
}
