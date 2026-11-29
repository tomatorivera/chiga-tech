import { useRef } from "react";
import { Notice } from "../../shared/components/Notice";
import { PageHeader } from "../../shared/components/PageHeader";
import { useDetailPanel } from "../../shared/hooks/useDetailPanel";
import { useDocumentTitle } from "../../shared/hooks/useDocumentTitle";
import { ClientDetailPanel } from "./components/ClientDetailPanel";
import { ClientFilters } from "./components/ClientFilters";
import { ClientKpis } from "./components/ClientKpis";
import { ClientResults } from "./components/ClientResults";
import { useBusquedaClientes } from "./hooks/useBusquedaClientes";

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
  } = useBusquedaClientes();
  const panel = useDetailPanel(clientes, { fallbackFocus: inputRef });

  const mostrarTodos = () => {
    panel.clear();
    setBusqueda("");
    setFiltro("Todos");
  };

  return (
    <>
      <PageHeader
        title="Clientes"
        description="Revisá y gestioná los datos y la cuenta corriente de cada cliente"
      />

      <div className="px-8 pt-6 pb-12 max-[639px]:px-4">
        <div className="mx-auto flex max-w-350 flex-col gap-10 max-[639px]:gap-8">
          <ClientKpis catalogo={catalogo} />

          <ClientFilters
            inputRef={inputRef}
            busqueda={busqueda}
            onBusquedaChange={setBusqueda}
            filtro={filtro}
            onFiltroChange={setFiltro}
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
                seleccionadoId={panel.selectedId}
                onSelect={panel.toggle}
                onMostrarTodos={mostrarTodos}
              />
            </section>

            <ClientDetailPanel panel={panel} />
          </div>
        </div>
      </div>
    </>
  );
};
