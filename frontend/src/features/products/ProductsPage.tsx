import { useRef, useState } from "react";
import { Download, Plus } from "lucide-react";
import { Button } from "../../shared/components/Button";
import { EmptyState } from "../../shared/components/EmptyState";
import { Notice } from "../../shared/components/Notice";
import { PageHeader } from "../../shared/components/PageHeader";
import { TableSkeleton } from "../../shared/components/table/TableSkeleton";
import { useDocumentTitle } from "../../shared/hooks/useDocumentTitle";
import { ProductDetailPanel } from "./components/ProductDetailPanel";
import { ProductFilters } from "./components/ProductFilters";
import { ProductKpis } from "./components/ProductKpis";
import { ProductsTable } from "./components/ProductsTable";
import { useBusquedaProductos } from "./hooks/useBusquedaProductos";
import { useProductPanel } from "./hooks/useProductPanel";
import type { FiltrosProductos } from "./types/productos.types";
import { filtrarProductos } from "./utils/productos.utils";

const filtrosIniciales: FiltrosProductos = { familia: "", estado: "Todos" };

export const ProductsPage = () => {
  useDocumentTitle("Productos");

  const inputRef = useRef<HTMLInputElement>(null);

  const { busqueda, setBusqueda, productos, catalogo, cargando, primeraCarga, error } =
    useBusquedaProductos();
  const [filtros, setFiltros] = useState(filtrosIniciales);
  const codigoBuscado = busqueda.trim();

  const productosVisibles = filtrarProductos(productos, filtros);
  const panelDetalle = useProductPanel(productosVisibles, productos, busqueda, inputRef);

  const actualizarBusqueda = (valor: string) => {
    panelDetalle.reiniciar();
    setBusqueda(valor);
  };

  const limpiarFiltros = () => {
    actualizarBusqueda("");
    setFiltros(filtrosIniciales);
  };

  let resultados = null;

  if (primeraCarga) {
    resultados = <TableSkeleton label="Cargando productos" />;
  } else if (productosVisibles.length > 0) {
    resultados = (
      <div
        key={`${filtros.familia}|${filtros.estado}`}
        className={`flex flex-col gap-6 transition-opacity motion-safe:animate-results-in max-[639px]:gap-8 ${
          cargando ? "opacity-60" : ""
        }`}
      >
        <ProductsTable
          productos={productos}
          visibles={productosVisibles}
          filtrando={codigoBuscado !== "" || filtros.estado !== "Todos"}
          seleccionadoId={panelDetalle.selectedId}
          onSelect={panelDetalle.toggle}
        />
      </div>
    );
  } else if (!cargando) {
    resultados = (
      <EmptyState
        title={
          codigoBuscado
            ? `No hay productos con «${codigoBuscado}».`
            : "No hay productos con estos filtros."
        }
        description={
          codigoBuscado
            ? "Probá con otra parte del nombre o escaneá el código de barras."
            : "Cambiá la familia o el filtro para ver otros."
        }
        action={<Button onClick={limpiarFiltros}>Mostrar todos los productos</Button>}
      />
    );
  }

  return (
    <>
      <PageHeader
        title="Productos"
        description="Revisá y gestioná los detalles de cada producto cargado"
        actions={
          <>
            <Button icon={Download} disabled>
              Exportar
            </Button>
            <Button variant="primary" icon={Plus} disabled>
              Agregar producto
            </Button>
          </>
        }
      />

      <div className="px-8 pt-6 pb-12 max-[639px]:px-4">
        <div className="mx-auto flex max-w-350 flex-col gap-6 max-[639px]:gap-8">
          <ProductKpis catalogo={catalogo} />

          <ProductFilters
            inputRef={inputRef}
            busqueda={busqueda}
            onBusquedaChange={actualizarBusqueda}
            filtros={filtros}
            onFiltrosChange={setFiltros}
            productos={productos}
            catalogo={catalogo}
            cargando={cargando}
          />

          <div className="flex items-start">
            <section
              aria-label="Lista de productos"
              aria-busy={cargando}
              className="@container flex min-w-0 flex-1 flex-col gap-6 max-[639px]:gap-8"
            >
              {error && (
                <Notice tone="danger" live>
                  {error}
                </Notice>
              )}
              {resultados}
            </section>

            <ProductDetailPanel panel={panelDetalle} />
          </div>
        </div>
      </div>
    </>
  );
};
