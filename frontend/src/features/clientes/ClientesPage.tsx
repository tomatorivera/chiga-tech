import { useRef, useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "../../shared/components/Button";
import { Notice } from "../../shared/components/Notice";
import { PageHeader } from "../../shared/components/PageHeader";
import { Toast } from "../../shared/components/Toast";
import { useDetailPanel } from "../../shared/hooks/useDetailPanel";
import { useDocumentTitle } from "../../shared/hooks/useDocumentTitle";
import { useToast } from "../../shared/hooks/useToast";
import { getErrorMessage } from "../../shared/lib/http";
import { ClientDetailPanel } from "./components/ClientDetailPanel";
import { ClientDialog } from "./components/dialogs/ClientDialog";
import { ClientFilters } from "./components/ClientFilters";
import { ClientKpis } from "./components/ClientKpis";
import { ClientResults } from "./components/ClientResults";
import { clientesService } from "./services/clientes.service";
import { useBusquedaClientes } from "./hooks/useBusquedaClientes";
import { useEdicionCliente } from "./hooks/useEdicionCliente";
import type { ClienteDTO } from "./models/ClienteDTO";
import type { DialogoCliente, FiltroClientes } from "./types/clientes.types";
import { filtrarClientes } from "./utils/clientes.utils";

export const ClientesPage = () => {
  useDocumentTitle("Clientes");

  const inputRef = useRef<HTMLInputElement>(null);
  const {
    busqueda,
    setBusqueda,
    filtro,
    setFiltro,
    cargando,
    primeraCarga,
    error,
    clientes,
    resultados,
    catalogo,
    recargar,
  } = useBusquedaClientes();
  const [dialogo, setDialogo] = useState<DialogoCliente | null>(null);
  const abridorRef = useRef<HTMLElement | null>(null);
  const aviso = useToast();
  const [busquedaPendiente, setBusquedaPendiente] = useState<string | null>(null);
  const panel = useDetailPanel(clientes, { fallbackFocus: inputRef });
  const edicion = useEdicionCliente(panel.open ? panel.shown : null);

  // Mientras se pregunta si descartar, el buscador muestra lo tipeado; «Seguir editando» lo revierte.
  const salir = (accion: () => void, texto: string | null = null) => {
    setBusquedaPendiente(texto);
    edicion.salir(accion);
  };
  const busquedaVisible =
    edicion.descartando && busquedaPendiente !== null ? busquedaPendiente : busqueda;
  const panelDetalle = {
    ...panel,
    close: () => (edicion.descartando ? edicion.seguirEditando() : salir(panel.close)),
    toggle: (cliente: ClienteDTO, abridor: HTMLElement) =>
      salir(() => panel.toggle(cliente, abridor)),
  };

  const actualizarBusqueda = (valor: string) =>
    salir(() => {
      panel.clear();
      setBusqueda(valor);
    }, valor);

  const cambiarFiltro = (siguiente: FiltroClientes) => {
    const sacaAlCliente =
      edicion.editando &&
      panelDetalle.shown !== null &&
      filtrarClientes([panelDetalle.shown], siguiente).length === 0;
    if (sacaAlCliente) salir(() => setFiltro(siguiente));
    else setFiltro(siguiente);
  };

  const mostrarTodos = () => {
    actualizarBusqueda("");
    setFiltro("Todos");
  };

  const abrirDialogo = (siguiente: DialogoCliente) => {
    if (document.activeElement instanceof HTMLElement) abridorRef.current = document.activeElement;
    setDialogo(siguiente);
  };
  const cerrarDialogo = () => setDialogo(null);

  const clienteAgregado = async (nuevo: ClienteDTO) => {
    mostrarTodos();
    await recargar("");
    if (abridorRef.current) panelDetalle.toggle(nuevo, abridorRef.current);
    cerrarDialogo();
    aviso.show(`Se agregó «${nuevo.nombreRazonSocial}».`);
  };

  const terminarCambio = async (mensaje: string) => {
    await recargar();
    cerrarDialogo();
    aviso.show(mensaje);
  };

  const clienteDadoDeBaja = (cliente: ClienteDTO) =>
    terminarCambio(`«${cliente.nombreRazonSocial}» quedó deshabilitado`);

  const reactivar = async (cliente: ClienteDTO) => {
    try {
      await clientesService.reactivar(cliente.id);
    } catch (cause) {
      aviso.show(getErrorMessage(cause));
      return;
    }
    await terminarCambio(`Se reactivó «${cliente.nombreRazonSocial}»`);
  };

  const edicionGuardada = async (cliente: ClienteDTO) => {
    await recargar();
    edicion.cancelar();
    aviso.show(`Se guardaron los cambios de «${cliente.nombreRazonSocial}»`);
  };

  return (
    <>
      <PageHeader
        title="Clientes"
        description="Revisá y gestioná los datos y la cuenta corriente de cada cliente"
        actions={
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
            Agregar cliente
          </Button>
        }
      />

      <div className="px-8 pt-6 pb-12 max-[639px]:px-4">
        <div className="mx-auto flex max-w-350 flex-col gap-10 max-[639px]:gap-8">
          <ClientKpis catalogo={catalogo} />

          <ClientFilters
            inputRef={inputRef}
            busqueda={busquedaVisible}
            onBusquedaChange={actualizarBusqueda}
            filtro={filtro}
            onFiltroChange={cambiarFiltro}
            resultados={resultados}
            cargando={cargando}
          />

          <div className="flex items-start">
            <section
              aria-label="Lista de clientes"
              aria-busy={cargando}
              className="@container flex min-w-0 flex-1 flex-col gap-6"
            >
              {error && (
                <Notice tone="danger" live>
                  {error}
                </Notice>
              )}
              <ClientResults
                primeraCarga={primeraCarga}
                cargando={cargando}
                visibles={clientes}
                busqueda={busqueda.trim()}
                filtro={filtro}
                seleccionadoId={panelDetalle.selectedId}
                onSelect={panelDetalle.toggle}
                onMostrarTodos={mostrarTodos}
              />
            </section>

            <ClientDetailPanel
              panel={panelDetalle}
              edicion={edicion}
              onEditar={edicion.empezar}
              onCancelarEdicion={() => salir(() => undefined)}
              onGuardado={edicionGuardada}
              onDarDeBaja={(cliente) => abrirDialogo({ tipo: "baja", cliente })}
              onReactivar={(cliente) => void reactivar(cliente)}
            />
          </div>
        </div>
      </div>

      <ClientDialog
        dialogo={dialogo}
        onClose={cerrarDialogo}
        onAgregado={clienteAgregado}
        onDadoDeBaja={clienteDadoDeBaja}
      />
      <Toast message={aviso.message} />
    </>
  );
};
