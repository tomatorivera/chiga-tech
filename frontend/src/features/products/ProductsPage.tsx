import { useRef, useState } from "react";
import { Download, Plus } from "lucide-react";
import { Button } from "../../shared/components/Button";
import { Notice } from "../../shared/components/Notice";
import { PageHeader } from "../../shared/components/PageHeader";
import { Toast } from "../../shared/components/Toast";
import { useDocumentTitle } from "../../shared/hooks/useDocumentTitle";
import { useToast } from "../../shared/hooks/useToast";
import { ProductDetailPanel } from "./components/ProductDetailPanel";
import { ProductDialog } from "./components/dialogs/ProductDialog";
import { ProductFilters } from "./components/ProductFilters";
import { ProductKpis } from "./components/ProductKpis";
import { ProductResults } from "./components/ProductResults";
import { useBusquedaProductos } from "./hooks/useBusquedaProductos";
import { useCambiosProductos } from "./hooks/useCambiosProductos";
import { useEdicionProducto } from "./hooks/useEdicionProducto";
import { useProductPanel } from "./hooks/useProductPanel";
import type { ProductoDTO } from "./models/ProductoDTO";
import type {
  DatosNuevoProducto,
  DialogoProducto,
  FiltrosProductos,
  MovimientoStock,
} from "./types/productos.types";
import { filtrarProductos } from "./utils/productos.utils";

const filtrosIniciales: FiltrosProductos = { familia: "", estado: "Todos" };

export const ProductsPage = () => {
  useDocumentTitle("Productos");

  const inputRef = useRef<HTMLInputElement>(null);
  const abridorRef = useRef<HTMLElement | null>(null);

  const { busqueda, setBusqueda, cargando, primeraCarga, error, ...resultado } =
    useBusquedaProductos();
  const cambios = useCambiosProductos(resultado.productos, resultado.catalogo, resultado.termino);
  const { productos, catalogo } = cambios;
  const [filtros, setFiltros] = useState(filtrosIniciales);
  const [dialogo, setDialogo] = useState<DialogoProducto | null>(null);
  const aviso = useToast();

  const productosVisibles = filtrarProductos(productos, filtros);
  const [busquedaPendiente, setBusquedaPendiente] = useState<string | null>(null);
  const panelAbierto = useProductPanel(productosVisibles, productos, busqueda, inputRef);
  const edicion = useEdicionProducto(panelAbierto.open ? panelAbierto.shown : null, catalogo);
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

  const guardarEdicion = () => {
    const datos = edicion.intentar();
    if (!datos || !panelDetalle.shown) return;
    cambios.editar(panelDetalle.shown.id, datos);
    edicion.cancelar();
    aviso.show(`Se guardaron los cambios de «${datos.nombre}»`);
  };

  const agregarProducto = (datos: DatosNuevoProducto) => {
    const nuevo = cambios.agregar(datos);
    limpiarFiltros();
    if (abridorRef.current) panelDetalle.toggle(nuevo, abridorRef.current);
    cerrarDialogo();
    aviso.show(`Se agregó «${nuevo.nombre}». Cargá su stock con «Ajustar stock».`);
  };

  const registrarMovimiento = (producto: ProductoDTO, { tipo, delta }: MovimientoStock) => {
    cambios.ajustarStock(producto.id, delta);
    cerrarDialogo();
    aviso.show(`${tipo === "Ingreso" ? "Ingreso" : "Ajuste"} registrado en «${producto.nombre}»`);
  };

  const darDeBaja = (producto: ProductoDTO, motivo: string) => {
    cambios.darDeBaja(producto.id, motivo);
    cerrarDialogo();
    aviso.show(`«${producto.nombre}» quedó inactivo`);
  };

  const reactivar = (producto: ProductoDTO) => {
    cambios.reactivar(producto.id);
    aviso.show(`Se reactivó «${producto.nombre}»`);
  };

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
                respuesta={resultado.productos}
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
              onGuardar={guardarEdicion}
              onAjustarStock={(producto) => abrirDialogo({ tipo: "ajuste", producto })}
              onDarDeBaja={(producto) => abrirDialogo({ tipo: "baja", producto })}
              onReactivar={reactivar}
            />
          </div>
        </div>
      </div>

      <ProductDialog
        dialogo={dialogo}
        catalogo={catalogo}
        onClose={cerrarDialogo}
        onAgregar={agregarProducto}
        onAjustarStock={registrarMovimiento}
        onDarDeBaja={darDeBaja}
      />
      <Toast message={aviso.message} />
    </>
  );
};
