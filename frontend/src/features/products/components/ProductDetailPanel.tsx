import { useEffect, useId, useRef } from "react";
import { Ban, Pencil, RotateCcw, Save, TriangleAlert } from "lucide-react";
import { Button } from "../../../shared/components/Button";
import { DetailPanel } from "../../../shared/components/DetailPanel";
import type { DetailPanelState } from "../../../shared/hooks/useDetailPanel";
import { editarProductoAction } from "../actions/guardar-producto.action";
import { useAccionProducto } from "../hooks/useAccionProducto";
import type { EdicionProducto } from "../hooks/useEdicionProducto";
import type { ProductoDTO } from "../models/ProductoDTO";
import { ProductDetail } from "./ProductDetail";
import { EDITAR_PRODUCTO_FORM_ID, ProductEditForm } from "./ProductEditForm";

export const DETALLE_PRODUCTO_ID = "detalle-producto";

interface ProductDetailPanelProps {
  panel: DetailPanelState<ProductoDTO>;
  edicion: EdicionProducto;
  onEditar: () => void;
  onCancelarEdicion: () => void;
  onGuardado: (producto: ProductoDTO) => Promise<void>;
  onAjustarStock: (producto: ProductoDTO) => void;
  onDarDeBaja: (producto: ProductoDTO) => void;
  onReactivar: (producto: ProductoDTO) => void;
}

export function ProductDetailPanel({
  panel,
  edicion,
  onEditar,
  onCancelarEdicion,
  onGuardado,
  onAjustarStock,
  onDarDeBaja,
  onReactivar,
}: ProductDetailPanelProps) {
  const producto = panel.shown;
  const { editando, descartando } = edicion;
  const guardado = useAccionProducto(
    (prev, formData) =>
      producto
        ? editarProductoAction(producto.id, edicion.categorias, prev, formData)
        : Promise.resolve(prev),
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

  const inactivo = producto?.estado === "Inactivo";
  const estabaInactivo = useRef({ id: producto?.id, inactivo });

  useEffect(() => {
    const previo = estabaInactivo.current;
    estabaInactivo.current = { id: producto?.id, inactivo };
    if (previo.id === producto?.id && previo.inactivo && !inactivo) darDeBajaRef.current?.focus();
  }, [producto?.id, inactivo]);

  return (
    <DetailPanel
      id={DETALLE_PRODUCTO_ID}
      panel={panel}
      title={producto?.nombre}
      context={producto && `${producto.familia} / ${producto.categoria}`}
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
              form={EDITAR_PRODUCTO_FORM_ID}
              variant="primary"
              icon={Save}
              loading={guardado.guardando}
            >
              Guardar cambios
            </Button>
          </>
        ) : (
          <>
            {inactivo ? (
              <Button
                key="reactivar"
                icon={RotateCcw}
                onClick={() => producto && onReactivar(producto)}
              >
                Reactivar
              </Button>
            ) : (
              <Button
                key="dar-de-baja"
                ref={darDeBajaRef}
                variant="danger"
                icon={Ban}
                onClick={() => producto && onDarDeBaja(producto)}
              >
                Dar de baja
              </Button>
            )}
            <Button key="editar" ref={editarRef} variant="primary" icon={Pencil} onClick={onEditar}>
              Editar producto
            </Button>
          </>
        )
      }
    >
      {producto &&
        (editando ? (
          <ProductEditForm edicion={edicion} estado={guardado.estado} onSubmit={guardado.enviar} />
        ) : (
          <ProductDetail producto={producto} onAjustarStock={() => onAjustarStock(producto)} />
        ))}
    </DetailPanel>
  );
}
