import { useState } from "react";
import { Ban } from "lucide-react";
import { Button } from "../../../../shared/components/Button";
import { Dialog } from "../../../../shared/components/Dialog";
import { TextAreaField } from "../../../../shared/components/form/TextAreaField";
import { Notice } from "../../../../shared/components/Notice";
import { useActionErrors } from "../../../../shared/hooks/useActionErrors";
import { plural } from "../../../../shared/utils/format";
import { darDeBajaAction } from "../../actions/dar-de-baja.action";
import { useAccionProducto } from "../../hooks/useAccionProducto";
import type { ProductoDTO } from "../../models/ProductoDTO";
import { LARGO_MAXIMO_MOTIVO } from "../../../../shared/utils/motivo";

function describirStockRestante(stock: number): string {
  const unidades = plural(Math.abs(stock), "unidad", "unidades");
  return stock > 0
    ? `Todavía tiene ${unidades} en stock.`
    : `Tiene stock negativo: faltan ${unidades}.`;
}

interface DarDeBajaDialogProps {
  producto: ProductoDTO;
  onClose: () => void;
  onDadoDeBaja: () => Promise<void>;
}

export function DarDeBajaDialog({ producto, onClose, onDadoDeBaja }: DarDeBajaDialogProps) {
  const [motivo, setMotivo] = useState("");
  const { estado, guardando, enviar } = useAccionProducto(
    (prev, formData) => darDeBajaAction(producto.id, prev, formData),
    onDadoDeBaja,
  );
  const { fieldErrors: errores, message, markEdited } = useActionErrors(estado);

  return (
    <Dialog
      danger
      title={`Dar de baja «${producto.nombre}»`}
      description="Queda inactivo, pero no se borra: conserva su historial. Para venderlo va a hacer falta el código de un supervisor, y lo podés reactivar cuando quieras."
      icon={Ban}
      onClose={onClose}
      onSubmit={enviar}
      footer={
        <>
          <Button onClick={onClose}>Cancelar</Button>
          <Button type="submit" variant="danger-solid" icon={Ban} loading={guardando}>
            Dar de baja
          </Button>
        </>
      }
    >
      {message && (
        <Notice tone="danger" live>
          {message}
        </Notice>
      )}
      {producto.stockActual !== 0 && (
        <Notice tone="info">
          <span>
            <strong className="font-semibold">
              {describirStockRestante(producto.stockActual)}
            </strong>{" "}
            La baja no cambia el stock.
          </span>
        </Notice>
      )}
      <TextAreaField
        label="Motivo de la baja"
        name="motivo"
        data-autofocus
        rows={3}
        maxLength={LARGO_MAXIMO_MOTIVO}
        aria-required="true"
        placeholder="Ej.: el proveedor lo discontinuó."
        value={motivo}
        onValueChange={(valor) => {
          markEdited("motivo");
          setMotivo(valor);
        }}
        error={errores.motivo !== undefined}
        message={errores.motivo ?? "Se muestra cuando alguien lo escanea para venderlo."}
        onKeyDown={(event) => {
          if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
            event.preventDefault();
            event.currentTarget.form?.requestSubmit();
          }
        }}
      />
    </Dialog>
  );
}
