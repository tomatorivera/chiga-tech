import { useEffect, useMemo, useRef, useState } from "react";
import { Ban, Download, Plus, TriangleAlert } from "lucide-react";
import { Button } from "../../shared/components/Button";
import { EmptyState } from "../../shared/components/EmptyState";
import { Notice } from "../../shared/components/Notice";
import { PageHeader } from "../../shared/components/PageHeader";
import { TableSkeleton } from "../../shared/components/table/TableSkeleton";
import { useDetailPanel } from "../../shared/hooks/useDetailPanel";
import { useDocumentTitle } from "../../shared/hooks/useDocumentTitle";
import type { SegmentedOption, SelectOption } from "../../shared/types/components.types";
import { ProductDetailPanel } from "./components/ProductDetailPanel";
import { ProductFilters } from "./components/ProductFilters";
import { ProductKpis } from "./components/ProductKpis";
import { ProductsTable } from "./components/ProductsTable";
import { useBusquedaProductos } from "./hooks/useBusquedaProductos";
import type { ProductoDTO } from "./models/ProductoDTO";
import { agruparPorFamilia, filtrarProductos, type FiltroProductos } from "./utils/productos.utils";

const filtrosDisponibles: Omit<SegmentedOption<FiltroProductos>, "count">[] = [
  { value: "Todos", label: "Todos" },
  { value: "Stock bajo", label: "Stock bajo", icon: TriangleAlert, tone: "warning" },
  { value: "Inactivos", label: "Inactivos", icon: Ban, tone: "danger" },
];

export const ProductsPage = () => {
  useDocumentTitle("Productos");

  const { busqueda, setBusqueda, productos, cargando, error } = useBusquedaProductos();
  const [familia, setFamilia] = useState("");
  const [filtro, setFiltro] = useState<FiltroProductos>("Todos");
  const [codigoCerrado, setCodigoCerrado] = useState<string | null>(null);
  const [categoriasAbiertas, setCategoriasAbiertas] = useState<Record<string, boolean>>({});
  const [claveResultados, setClaveResultados] = useState(0);
  const [cargoAlgunaVez, setCargoAlgunaVez] = useState(false);
  // Los indicadores se calculan sobre el catálogo sin búsqueda, para que no cambien al buscar.
  const [catalogo, setCatalogo] = useState<ProductoDTO[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  const familias = useMemo(
    () =>
      [...new Set(catalogo.map((producto) => producto.familia))].sort((a, b) =>
        a.localeCompare(b, "es", { sensitivity: "base" }),
      ),
    [catalogo],
  );
  const productosVisibles = useMemo(
    () => filtrarProductos(productos, { familia, estado: filtro }),
    [familia, filtro, productos],
  );
  const grupos = useMemo(() => agruparPorFamilia(productosVisibles), [productosVisibles]);
  const gruposCompletos = useMemo(() => agruparPorFamilia(productos), [productos]);
  const codigoBuscado = busqueda.trim();
  const productoPorCodigo = productos.find((producto) =>
    producto.codigosBarras.includes(codigoBuscado),
  );
  const panel = useDetailPanel(productosVisibles, {
    autoSelected: codigoCerrado !== codigoBuscado && codigoBuscado ? productoPorCodigo : undefined,
    onClose: () => setCodigoCerrado(codigoBuscado),
    fallbackFocus: inputRef,
  });
  if (!codigoBuscado && !cargando && productos !== catalogo) {
    setCatalogo(productos);
  }
  const opcionesFiltro: SegmentedOption<FiltroProductos>[] = filtrosDisponibles.map((opcion) => ({
    ...opcion,
    count: filtrarProductos(productos, { familia, estado: opcion.value }).length,
  }));
  const opcionesFamilia: SelectOption[] = [
    { value: "", label: `Todas las familias (${productos.length})` },
    ...familias.map((nombre) => ({
      value: nombre,
      label: `${nombre} (${productos.filter((producto) => producto.familia === nombre).length})`,
    })),
  ];
  const filtrando = codigoBuscado !== "" || filtro !== "Todos";
  const abiertoPorCodigo = panel.open && !panel.focusOnOpen;

  if (!cargando && !cargoAlgunaVez) setCargoAlgunaVez(true);

  // Tras una lectura del escáner el texto queda seleccionado: la próxima lectura lo reemplaza.
  useEffect(() => {
    if (abiertoPorCodigo && document.activeElement === inputRef.current) inputRef.current?.select();
  }, [abiertoPorCodigo]);

  const reiniciarResultados = () => {
    setCategoriasAbiertas({});
    setClaveResultados((clave) => clave + 1);
  };

  const actualizarBusqueda = (valor: string) => {
    setCodigoCerrado(null);
    panel.clear();
    setCategoriasAbiertas({});
    setBusqueda(valor);
  };

  const cambiarFamilia = (nuevaFamilia: string) => {
    reiniciarResultados();
    setFamilia(nuevaFamilia);
  };

  const cambiarFiltro = (nuevoFiltro: FiltroProductos) => {
    reiniciarResultados();
    setFiltro(nuevoFiltro);
  };

  const limpiarFiltros = () => {
    reiniciarResultados();
    setBusqueda("");
    setFamilia("");
    setFiltro("Todos");
    setCodigoCerrado(null);
    panel.clear();
  };

  const cantidadVisibles = productosVisibles.length;
  let resumenResultados = "";
  if (cargando) resumenResultados = "Buscando…";
  else if (cantidadVisibles > 0) {
    resumenResultados = `${cantidadVisibles} ${cantidadVisibles === 1 ? "producto" : "productos"}`;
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
            familia={familia}
            opcionesFamilia={opcionesFamilia}
            onFamiliaChange={cambiarFamilia}
            filtro={filtro}
            opcionesFiltro={opcionesFiltro}
            onFiltroChange={cambiarFiltro}
            resumenResultados={resumenResultados}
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

              {cargando && !cargoAlgunaVez ? (
                <TableSkeleton label="Cargando productos" />
              ) : grupos.length > 0 ? (
                <div
                  key={claveResultados}
                  className={`flex flex-col gap-6 transition-opacity motion-safe:animate-results-in max-[639px]:gap-8 ${
                    cargando ? "opacity-60" : ""
                  }`}
                >
                  <ProductsTable
                    grupos={grupos}
                    gruposCompletos={gruposCompletos}
                    filtrando={filtrando}
                    productoSeleccionadoId={panel.selectedId}
                    categoriasAbiertas={categoriasAbiertas}
                    onToggleCategoria={(clave, abierta) =>
                      setCategoriasAbiertas((actuales) => ({ ...actuales, [clave]: abierta }))
                    }
                    onSelect={panel.toggle}
                  />
                </div>
              ) : cargando ? null : (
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
              )}
            </section>

            <ProductDetailPanel panel={panel} />
          </div>
        </div>
      </div>
    </>
  );
};
