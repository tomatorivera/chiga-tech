import { Button } from "../../../shared/components/Button";
import { EmptyState } from "../../../shared/components/EmptyState";
import { TableSkeleton } from "../../../shared/components/table/TableSkeleton";
import type { ProductoDTO } from "../models/ProductoDTO";
import type { FiltrosProductos } from "../types/productos.types";
import { ProductsTable } from "./ProductsTable";

interface ProductResultsProps {
  primeraCarga: boolean;
  cargando: boolean;
  respuesta: ProductoDTO[];
  productos: ProductoDTO[];
  visibles: ProductoDTO[];
  busqueda: string;
  filtros: FiltrosProductos;
  seleccionadoId: number | null;
  onSelect: (producto: ProductoDTO, activador: HTMLButtonElement) => void;
  onMostrarTodos: () => void;
}

export function ProductResults({
  primeraCarga,
  cargando,
  respuesta,
  productos,
  visibles,
  busqueda,
  filtros,
  seleccionadoId,
  onSelect,
  onMostrarTodos,
}: ProductResultsProps) {
  if (primeraCarga) return <TableSkeleton label="Cargando productos" />;

  if (visibles.length > 0) {
    return (
      <div
        key={`${filtros.familia}|${filtros.estado}`}
        className={`flex flex-col gap-6 transition-opacity motion-safe:animate-results-in max-[639px]:gap-8 ${
          cargando ? "opacity-60" : ""
        }`}
      >
        <ProductsTable
          respuesta={respuesta}
          productos={productos}
          visibles={visibles}
          filtrando={busqueda !== "" || filtros.estado !== "Todos"}
          seleccionadoId={seleccionadoId}
          onSelect={onSelect}
        />
      </div>
    );
  }

  if (cargando) return null;

  return (
    <EmptyState
      title={
        busqueda ? `No hay productos con «${busqueda}».` : "No hay productos con estos filtros."
      }
      description={
        busqueda
          ? "Probá con otra parte del nombre o escaneá el código de barras."
          : "Cambiá la familia o el filtro para ver otros."
      }
      action={<Button onClick={onMostrarTodos}>Mostrar todos los productos</Button>}
    />
  );
}
