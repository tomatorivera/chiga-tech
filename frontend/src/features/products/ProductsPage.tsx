import { useCallback, useEffect, useMemo, useRef, useState, type ChangeEvent } from "react";
import { CircleAlert, Download, Plus } from "lucide-react";
import { useDocumentTitle } from "../../shared/hooks/useDocumentTitle";
import { ProductDetailPanel } from "./components/ProductDetailPanel";
import { ProductFilters, type OpcionFiltro } from "./components/ProductFilters";
import { ProductKpis } from "./components/ProductKpis";
import { ProductsTable } from "./components/ProductsTable";
import { useBusquedaProductos } from "./hooks/useBusquedaProductos";
import type { ProductoDTO } from "./models/ProductoDTO";
import { agruparPorFamilia, filtrarProductos, type FiltroProductos } from "./utils/productos.utils";

const filtrosDisponibles: { valor: FiltroProductos; etiqueta: string }[] = [
  { valor: "Todos", etiqueta: "Todos" },
  { valor: "Stock bajo", etiqueta: "Stock bajo" },
  { valor: "Inactivos", etiqueta: "Inactivos" },
];

const botonAccionClassName =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-5 font-semibold whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:cursor-not-allowed disabled:opacity-55 max-[639px]:flex-1 max-[639px]:px-3";

export const ProductsPage = () => {
  useDocumentTitle("Productos");

  const { busqueda, setBusqueda, productos, cargando, error } = useBusquedaProductos();
  const [familia, setFamilia] = useState("");
  const [filtro, setFiltro] = useState<FiltroProductos>("Todos");
  const [productoSeleccionadoId, setProductoSeleccionadoId] = useState<number | null>(null);
  const [codigoCerrado, setCodigoCerrado] = useState<string | null>(null);
  const [categoriasAbiertas, setCategoriasAbiertas] = useState<Record<string, boolean>>({});
  const [ultimoSeleccionado, setUltimoSeleccionado] = useState<ProductoDTO | null>(null);
  const [claveResultados, setClaveResultados] = useState(0);
  const [cargoAlgunaVez, setCargoAlgunaVez] = useState(false);
  // Los indicadores se calculan sobre el catálogo sin búsqueda, para que no cambien al buscar.
  const [catalogo, setCatalogo] = useState<ProductoDTO[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const activadorPanelRef = useRef<HTMLButtonElement | null>(null);
  const panelAbiertoRef = useRef(false);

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
  const productoSeleccionado =
    (productoSeleccionadoId !== null
      ? productosVisibles.find((producto) => producto.id === productoSeleccionadoId)
      : undefined) ??
    (codigoCerrado !== codigoBuscado && codigoBuscado ? productoPorCodigo : undefined);
  if (!codigoBuscado && !cargando && productos !== catalogo) {
    setCatalogo(productos);
  }
  const cantidadStockBajo = catalogo.filter(
    (producto) => producto.estado === "Activo" && producto.stockActual <= producto.stockMinimo,
  ).length;
  const cantidadInactivos = catalogo.filter((producto) => producto.estado === "Inactivo").length;
  const opcionesFiltro: OpcionFiltro[] = filtrosDisponibles.map(({ valor, etiqueta }) => ({
    valor,
    etiqueta,
    cantidad: filtrarProductos(productos, { familia, estado: valor }).length,
  }));
  const opcionesFamilia = familias.map((nombre) => ({
    nombre,
    cantidad: productos.filter((producto) => producto.familia === nombre).length,
  }));
  const filtrando = codigoBuscado !== "" || filtro !== "Todos";
  const productoMostrado = productoSeleccionado ?? ultimoSeleccionado;
  const abiertoPorCodigo = productoSeleccionado !== undefined && productoSeleccionadoId === null;

  // El panel sigue montado al cerrarse para mostrar el último producto mientras sale.
  if (productoSeleccionado && productoSeleccionado !== ultimoSeleccionado) {
    setUltimoSeleccionado(productoSeleccionado);
  }

  if (!cargando && !cargoAlgunaVez) setCargoAlgunaVez(true);

  useEffect(() => {
    if (productoSeleccionado) {
      panelAbiertoRef.current = true;
    } else if (panelAbiertoRef.current) {
      panelAbiertoRef.current = false;
      (activadorPanelRef.current ?? inputRef.current)?.focus();
    }
  }, [productoSeleccionado]);

  // Tras una lectura del escáner el texto queda seleccionado: la próxima lectura lo reemplaza.
  useEffect(() => {
    if (abiertoPorCodigo && document.activeElement === inputRef.current) inputRef.current?.select();
  }, [abiertoPorCodigo]);

  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      if (event.key === "F2") {
        event.preventDefault();
        inputRef.current?.focus();
      }
    };

    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, []);

  const cerrarPanel = useCallback(() => {
    if (productoPorCodigo?.id === productoSeleccionado?.id) {
      setCodigoCerrado(codigoBuscado);
    }
    setProductoSeleccionadoId(null);
  }, [codigoBuscado, productoPorCodigo, productoSeleccionado]);

  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (productoSeleccionado && event.key === "Escape") {
        event.preventDefault();
        cerrarPanel();
      }
    };

    if (productoSeleccionado) window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [cerrarPanel, productoSeleccionado]);

  const seleccionarProducto = (producto: ProductoDTO, activador: HTMLButtonElement) => {
    if (productoSeleccionado?.id === producto.id) {
      cerrarPanel();
      return;
    }
    activadorPanelRef.current = activador;
    setProductoSeleccionadoId(producto.id);
  };

  const reiniciarResultados = () => {
    setCategoriasAbiertas({});
    setClaveResultados((clave) => clave + 1);
  };

  const actualizarBusqueda = (valor: string) => {
    setCodigoCerrado(null);
    setProductoSeleccionadoId(null);
    activadorPanelRef.current = null;
    setCategoriasAbiertas({});
    setBusqueda(valor);
  };

  const cambiarBusqueda = (event: ChangeEvent<HTMLInputElement>) =>
    actualizarBusqueda(event.target.value);

  const borrarBusqueda = () => {
    actualizarBusqueda("");
    inputRef.current?.focus();
  };

  const cambiarFamilia = (nuevaFamilia: string) => {
    reiniciarResultados();
    setFamilia(nuevaFamilia);
    if (
      productoSeleccionadoId !== null &&
      !filtrarProductos(productos, { familia: nuevaFamilia, estado: filtro }).some(
        (producto) => producto.id === productoSeleccionadoId,
      )
    ) {
      activadorPanelRef.current = null;
      setProductoSeleccionadoId(null);
    }
  };

  const cambiarFiltro = (nuevoFiltro: FiltroProductos) => {
    reiniciarResultados();
    setFiltro(nuevoFiltro);
    if (
      productoSeleccionadoId !== null &&
      !filtrarProductos(productos, { familia, estado: nuevoFiltro }).some(
        (producto) => producto.id === productoSeleccionadoId,
      )
    ) {
      activadorPanelRef.current = null;
      setProductoSeleccionadoId(null);
    }
  };

  const limpiarFiltros = () => {
    reiniciarResultados();
    setBusqueda("");
    setFamilia("");
    setFiltro("Todos");
    setCodigoCerrado(null);
    setProductoSeleccionadoId(null);
    activadorPanelRef.current = null;
  };

  const cantidadVisibles = productosVisibles.length;
  let resumenResultados = "";
  if (cargando) resumenResultados = "Buscando…";
  else if (cantidadVisibles > 0) {
    resumenResultados = `${cantidadVisibles} ${cantidadVisibles === 1 ? "producto" : "productos"}`;
  }

  return (
    <>
      <header className="bg-surface px-8 py-6 max-[639px]:px-4">
        <div className="mx-auto flex max-w-350 flex-wrap items-end justify-between gap-x-6 gap-y-4">
          <div className="flex flex-col gap-1">
            <h1
              tabIndex={-1}
              className="font-display text-[38px] leading-[1.05] font-bold tracking-[-0.03em] text-ink focus:outline-none max-[639px]:text-[30px]"
            >
              Productos
            </h1>
            <p className="text-muted">Revisá y gestioná los detalles de cada producto cargado</p>
          </div>
          <div className="flex flex-wrap gap-3 max-[639px]:w-full">
            <button
              type="button"
              disabled
              className={`${botonAccionClassName} border border-line bg-surface text-ink-soft`}
            >
              <Download size={18} aria-hidden="true" />
              Exportar
            </button>
            <button
              type="button"
              disabled
              className={`${botonAccionClassName} bg-primary text-white shadow-action`}
            >
              <Plus size={18} strokeWidth={2.2} aria-hidden="true" />
              Agregar producto
            </button>
          </div>
        </div>
      </header>

      <div className="px-8 pt-6 pb-12 max-[639px]:px-4">
        <div className="mx-auto flex max-w-350 flex-col gap-6 max-[639px]:gap-8">
          <ProductKpis
            total={catalogo.length}
            activos={catalogo.length - cantidadInactivos}
            stockBajo={cantidadStockBajo}
          />

          <ProductFilters
            inputRef={inputRef}
            busqueda={busqueda}
            onBusquedaChange={cambiarBusqueda}
            onBusquedaClear={borrarBusqueda}
            cantidadTotal={productos.length}
            familia={familia}
            familias={opcionesFamilia}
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
                <p
                  role="alert"
                  className="flex items-start gap-2.5 rounded-lg border border-danger-line bg-danger-surface px-3.5 py-3 text-sm text-danger-ink"
                >
                  <CircleAlert size={18} aria-hidden="true" className="mt-px shrink-0" />
                  {error}
                </p>
              )}

              {cargando && !cargoAlgunaVez ? (
                <div
                  role="status"
                  aria-label="Cargando productos"
                  className="rounded-2xl bg-surface px-6 py-5"
                >
                  {Array.from({ length: 6 }, (_, fila) => (
                    <div key={fila} aria-hidden="true" className="flex h-16 items-center gap-6">
                      {[3, 1.4, 1, 1].map((ancho, columna) => (
                        <span
                          key={columna}
                          style={{ flex: ancho }}
                          className="h-3.5 rounded bg-surface-sunken motion-safe:animate-skeleton"
                        />
                      ))}
                    </div>
                  ))}
                </div>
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
                    productoSeleccionadoId={productoSeleccionado?.id ?? null}
                    categoriasAbiertas={categoriasAbiertas}
                    onToggleCategoria={(clave, abierta) =>
                      setCategoriasAbiertas((actuales) => ({ ...actuales, [clave]: abierta }))
                    }
                    onSelect={seleccionarProducto}
                  />
                </div>
              ) : cargando ? null : (
                <div className="flex flex-col items-center gap-3 rounded-2xl bg-surface px-6 py-14 text-center">
                  <h2 className="font-display text-lg font-semibold text-ink">
                    {codigoBuscado
                      ? `No hay productos con «${codigoBuscado}».`
                      : "No hay productos con estos filtros."}
                  </h2>
                  <p className="text-muted">
                    {codigoBuscado
                      ? "Probá con otra parte del nombre o escaneá el código de barras."
                      : "Cambiá la familia o el filtro para ver otros."}
                  </p>
                  <button
                    type="button"
                    onClick={limpiarFiltros}
                    className="min-h-11 cursor-pointer rounded-lg border border-line bg-surface px-4 font-semibold text-ink-soft transition-colors hover:border-line-strong hover:bg-canvas focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
                  >
                    Mostrar todos los productos
                  </button>
                </div>
              )}
            </section>

            <ProductDetailPanel
              producto={productoMostrado}
              abierto={productoSeleccionado !== undefined}
              enfocarAlAbrir={productoSeleccionadoId !== null}
              onClose={cerrarPanel}
            />
          </div>
        </div>
      </div>
    </>
  );
};
