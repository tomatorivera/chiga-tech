import { useEffect, useRef, useState } from "react";
import { Download, Plus } from "lucide-react";
import { Button } from "../../shared/components/Button";
import { Notice } from "../../shared/components/Notice";
import { PageHeader } from "../../shared/components/PageHeader";
import { Toast } from "../../shared/components/Toast";
import { useDocumentTitle } from "../../shared/hooks/useDocumentTitle";
import { useToast } from "../../shared/hooks/useToast";
import { getErrorMessage } from "../../shared/lib/http";
import { ProductDetailPanel } from "./components/ProductDetailPanel";
import { ProductDialog } from "./components/dialogs/ProductDialog";
import { ProductFilters } from "./components/ProductFilters";
import { ProductKpis } from "./components/ProductKpis";
import { ProductResults } from "./components/ProductResults";
import { useBusquedaProductos } from "./hooks/useBusquedaProductos";
import { useEdicionProducto } from "./hooks/useEdicionProducto";
import { useProductPanel } from "./hooks/useProductPanel";
import type { CategoriaDTO } from "./models/CategoriaDTO";
import type { MovimientoStockCrearDTO } from "./models/MovimientoStockCrearDTO";
import type { ProductoDTO } from "./models/ProductoDTO";
import type { ProductoGuardarDTO } from "./models/ProductoGuardarDTO";
import { productosService } from "./services/productos.service";
import type { DialogoProducto, FiltrosProductos } from "./types/productos.types";
import { filtrarProductos } from "./utils/productos.utils";

const filtrosIniciales: FiltrosProductos = { familia: "", estado: "Todos" };

export const ProductsPage = () => {
  useDocumentTitle("Productos");

  const inputRef = useRef<HTMLInputElement>(null);
  const abridorRef = useRef<HTMLElement | null>(null);

  const {
    busqueda,
    setBusqueda,
    termino,
    cargando,
    primeraCarga,
    error,
    productos,
    catalogo,
    recargar,
  } = useBusquedaProductos();
  const [categorias, setCategorias] = useState<CategoriaDTO[]>([]);
  const [filtros, setFiltros] = useState(filtrosIniciales);
  const [dialogo, setDialogo] = useState<DialogoProducto | null>(null);
  const aviso = useToast();
  const mostrarAviso = aviso.show;

  useEffect(() => {
    productosService
      .listarCategorias()
      .then(setCategorias, (cause: unknown) => mostrarAviso(getErrorMessage(cause)));
  }, [mostrarAviso]);

  const productosVisibles = filtrarProductos(productos, filtros);
  const [busquedaPendiente, setBusquedaPendiente] = useState<string | null>(null);
  const panelAbierto = useProductPanel(productosVisibles, productos, busqueda, inputRef);
  const edicion = useEdicionProducto(panelAbierto.open ? panelAbierto.shown : null, categorias);
  // Mientras se pregunta si descartar, el buscador muestra lo tipeado; «Seguir editando» lo revierte.
  const salir = (accion: () => void, texto: string | null = null) => {
    setBusquedaPendiente(texto);
    edicion.salir(accion);
  };
  const busquedaVisible =
    edicion.descartando && busquedaPendiente !== null ? busquedaPendiente : busqueda;
  const panelDetalle = {
    ...panelAbierto,
    close: () => (edicion.descartando ? edicion.seguirEditando() : salir(panelAbierto.close)),
    toggle: (producto: ProductoDTO, abridor: HTMLElement) =>
      salir(() => panelAbierto.toggle(producto, abridor)),
  };

  const actualizarBusqueda = (valor: string) =>
    salir(() => {
      panelAbierto.reiniciar();
      setBusqueda(valor);
    }, valor);

  const cambiarFiltros = (siguientes: FiltrosProductos) => {
    const sacaAlProducto =
      edicion.editando &&
      panelDetalle.shown !== null &&
      filtrarProductos([panelDetalle.shown], siguientes).length === 0;
    if (sacaAlProducto) salir(() => setFiltros(siguientes));
    else setFiltros(siguientes);
  };

  const limpiarFiltros = () => {
    actualizarBusqueda("");
    setFiltros(filtrosIniciales);
  };

  const abrirDialogo = (siguiente: DialogoProducto) => {
    if (document.activeElement instanceof HTMLElement) abridorRef.current = document.activeElement;
    setDialogo(siguiente);
  };
  const cerrarDialogo = () => setDialogo(null);

  const guardarEdicion = async () => {
    const datos = edicion.intentar();
    if (!datos || !panelDetalle.shown) return;
    try {
      await productosService.actualizar(panelDetalle.shown.id, datos);
    } catch (cause) {
      edicion.rechazar(cause);
      return;
    }
    await recargar();
    edicion.cancelar();
    aviso.show(`Se guardaron los cambios de «${datos.nombre}»`);
  };

  const agregarProducto = async (datos: ProductoGuardarDTO) => {
    const nuevo = await productosService.crear(datos);
    limpiarFiltros();
    await recargar("");
    if (abridorRef.current) panelDetalle.toggle(nuevo, abridorRef.current);
    cerrarDialogo();
    aviso.show(`Se agregó «${nuevo.nombre}». Cargá su stock con «Ajustar stock».`);
  };

  const cambiarProducto = async (cambio: Promise<ProductoDTO>, mensaje: string) => {
    try {
      await cambio;
    } catch (cause) {
      aviso.show(getErrorMessage(cause));
      return;
    }
    await recargar();
    cerrarDialogo();
    aviso.show(mensaje);
  };

  const registrarMovimiento = (producto: ProductoDTO, movimiento: MovimientoStockCrearDTO) =>
    void cambiarProducto(
      productosService.registrarMovimiento(producto.id, movimiento),
      `${movimiento.tipo === "Ingreso" ? "Ingreso" : "Ajuste"} registrado en «${producto.nombre}»`,
    );

  const darDeBaja = (producto: ProductoDTO, motivo: string) =>
    void cambiarProducto(
      productosService.darDeBaja(producto.id, motivo),
      `«${producto.nombre}» quedó inactivo`,
    );

  const reactivar = (producto: ProductoDTO) =>
    void cambiarProducto(
      productosService.reactivar(producto.id),
      `Se reactivó «${producto.nombre}»`,
    );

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
            <Button
              variant="primary"
              icon={Plus}
              onClick={(event) => {
                const boton = event.currentTarget;
                salir(() => {
                  boton.focus();
                  abrirDialogo({ tipo: "alta" });
                });
              }}
            >
              Agregar producto
            </Button>
          </>
        }
      />

      <div className="px-8 pt-6 pb-12 max-[639px]:px-4">
        <div className="mx-auto flex max-w-350 flex-col gap-10 max-[639px]:gap-8">
          <ProductKpis catalogo={catalogo} />

          <ProductFilters
            inputRef={inputRef}
            busqueda={busquedaVisible}
            onBusquedaChange={actualizarBusqueda}
            filtros={filtros}
            onFiltrosChange={cambiarFiltros}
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
              <ProductResults
                primeraCarga={primeraCarga}
                cargando={cargando}
                termino={termino}
                productos={productos}
                visibles={productosVisibles}
                busqueda={busqueda.trim()}
                filtros={filtros}
                seleccionadoId={panelDetalle.selectedId}
                onSelect={panelDetalle.toggle}
                onMostrarTodos={limpiarFiltros}
              />
            </section>

            <ProductDetailPanel
              panel={panelDetalle}
              edicion={edicion}
              onEditar={edicion.empezar}
              onCancelarEdicion={() => salir(() => undefined)}
              onGuardar={() => void guardarEdicion()}
              onAjustarStock={(producto) => abrirDialogo({ tipo: "ajuste", producto })}
              onDarDeBaja={(producto) => abrirDialogo({ tipo: "baja", producto })}
              onReactivar={reactivar}
            />
          </div>
        </div>
      </div>

      <ProductDialog
        dialogo={dialogo}
        categorias={categorias}
        onClose={cerrarDialogo}
        onAgregar={agregarProducto}
        onAjustarStock={registrarMovimiento}
        onDarDeBaja={darDeBaja}
      />
      <Toast message={aviso.message} />
    </>
  );
};
