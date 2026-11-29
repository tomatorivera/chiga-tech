import { useEffect, useId, useRef } from "react";
import { Ban, Pencil, RotateCcw, Save, TriangleAlert } from "lucide-react";
import { Button } from "../../../shared/components/Button";
import { DetailPanel } from "../../../shared/components/DetailPanel";
import type { DetailPanelState } from "../../../shared/hooks/useDetailPanel";
import { editarClienteAction } from "../actions/guardar-cliente.action";
import { useAccionCliente } from "../hooks/useAccionCliente";
import type { EdicionCliente } from "../hooks/useEdicionCliente";
import type { ClienteDTO } from "../models/ClienteDTO";
import { ClientDetail } from "./ClientDetail";
import { ClientEditForm, EDITAR_CLIENTE_FORM_ID } from "./ClientEditForm";

export const DETALLE_CLIENTE_ID = "detalle-cliente";

function describirContexto(cliente: ClienteDTO): string {
  if (cliente.esConsumidorFinal) return "Cliente del sistema";
  return cliente.tipoDocumento === "CUIT" ? "Cliente con CUIT" : "Cliente";
}

interface ClientDetailPanelProps {
  panel: DetailPanelState<ClienteDTO>;
  edicion: EdicionCliente;
  onEditar: () => void;
  onCancelarEdicion: () => void;
  onGuardado: (cliente: ClienteDTO) => Promise<void>;
  onDarDeBaja: (cliente: ClienteDTO) => void;
  onReactivar: (cliente: ClienteDTO) => void;
}

export function ClientDetailPanel({
  panel,
  edicion,
  onEditar,
  onCancelarEdicion,
  onGuardado,
  onDarDeBaja,
  onReactivar,
}: ClientDetailPanelProps) {
  const cliente = panel.shown;
  const { editando, descartando } = edicion;
  const guardado = useAccionCliente(
    (prev, formData) =>
      cliente ? editarClienteAction(cliente, prev, formData) : Promise.resolve(prev),
    onGuardado,
  );
  const editarRef = useRef<HTMLButtonElement>(null);
  const guardarRef = useRef<HTMLButtonElement>(null);
  const seguirRef = useRef<HTMLButtonElement>(null);
  const darDeBajaRef = useRef<HTMLButtonElement>(null);
  const antes = useRef({ editando, descartando });
  const preguntaId = useId();

  useEffect(() => {
    const previo = antes.current;
    antes.current = { editando, descartando };
    if (descartando) seguirRef.current?.focus();
    else if (editando && previo.descartando) guardarRef.current?.focus();
    else if (!editando && previo.editando && document.activeElement === document.body) {
      editarRef.current?.focus();
    }
  }, [editando, descartando]);

  const editable = cliente !== null && !cliente.esConsumidorFinal;
  const inactivo = cliente?.estado === "Inactivo";
  const estabaInactivo = useRef({ id: cliente?.id, inactivo });

  useEffect(() => {
    const previo = estabaInactivo.current;
    estabaInactivo.current = { id: cliente?.id, inactivo };
    if (previo.id === cliente?.id && previo.inactivo && !inactivo) darDeBajaRef.current?.focus();
  }, [cliente?.id, inactivo]);

  return (
    <DetailPanel
      id={DETALLE_CLIENTE_ID}
      panel={panel}
      title={cliente?.nombreRazonSocial}
      context={cliente && describirContexto(cliente)}
      actions={
        descartando ? (
          <div role="alertdialog" aria-labelledby={preguntaId} className="flex flex-col gap-3">
            <p id={preguntaId} className="flex items-center gap-2 font-semibold text-warning-ink">
              <TriangleAlert size={18} strokeWidth={2.2} aria-hidden="true" className="shrink-0" />
              ¿Descartar los cambios?
            </p>
            <div className="flex gap-2 *:flex-1">
              <Button ref={seguirRef} onClick={edicion.seguirEditando}>
                Seguir editando
              </Button>
              <Button variant="danger" onClick={edicion.descartar}>
                Descartar
              </Button>
            </div>
          </div>
        ) : editando ? (
          <>
            <Button key="cancelar" onClick={onCancelarEdicion}>
              Cancelar
            </Button>
            <Button
              key="guardar"
              ref={guardarRef}
              type="submit"
              form={EDITAR_CLIENTE_FORM_ID}
              variant="primary"
              icon={Save}
              loading={guardado.guardando}
            >
              Guardar cambios
            </Button>
          </>
        ) : (
          editable && (
            <>
              {inactivo ? (
                <Button key="reactivar" icon={RotateCcw} onClick={() => onReactivar(cliente)}>
                  Reactivar
                </Button>
              ) : (
                <Button
                  key="dar-de-baja"
                  ref={darDeBajaRef}
                  variant="danger"
                  icon={Ban}
                  onClick={() => onDarDeBaja(cliente)}
                >
                  Dar de baja
                </Button>
              )}
              <Button
                key="editar"
                ref={editarRef}
                variant="primary"
                icon={Pencil}
                onClick={onEditar}
              >
                Editar cliente
              </Button>
            </>
          )
        )
      }
    >
      {cliente &&
        (editando ? (
          <ClientEditForm
            cliente={cliente}
            edicion={edicion}
            estado={guardado.estado}
            onSubmit={guardado.enviar}
          />
        ) : (
          <ClientDetail cliente={cliente} />
        ))}
    </DetailPanel>
  );
}
