import { useState } from "react";
import { Ban } from "lucide-react";
import { Button } from "../../../../shared/components/Button";
import { Dialog } from "../../../../shared/components/Dialog";
import { TextAreaField } from "../../../../shared/components/form/TextAreaField";
import { Notice } from "../../../../shared/components/Notice";
import { plural } from "../../../../shared/utils/format";
import type { ProductoDTO } from "../../models/ProductoDTO";

function describirStockRestante(stock: number): string {
  const unidades = plural(Math.abs(stock), "unidad", "unidades");
  return stock > 0
    ? `Todavía tiene ${unidades} en stock.`
    : `Tiene stock negativo: faltan ${unidades}.`;
}

interface DarDeBajaDialogProps {
  producto: ProductoDTO;
  onClose: () => void;
  onConfirm: (motivo: string) => void;
}

export function DarDeBajaDialog({ producto, onClose, onConfirm }: DarDeBajaDialogProps) {
  const [motivo, setMotivo] = useState("");
  const [intentado, setIntentado] = useState(false);
  const error = intentado && motivo.trim() === "";

  const darDeBaja = () => {
    if (motivo.trim() === "") setIntentado(true);
    else onConfirm(motivo.trim());
  };

  return (
    <Dialog
      danger
      title={`Dar de baja «${producto.nombre}»`}
      description="Queda inactivo, pero no se borra: conserva su historial. Para venderlo va a hacer falta el código de un supervisor, y lo podés reactivar cuando quieras."
      icon={Ban}
      onClose={onClose}
      onSubmit={darDeBaja}
      footer={
        <>
          <Button onClick={onClose}>Cancelar</Button>
          <Button type="submit" variant="danger-solid" icon={Ban}>
            Dar de baja
          </Button>
        </>
      }
    >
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
        data-autofocus
        rows={3}
        maxLength={500}
        aria-required="true"
        placeholder="Ej.: el proveedor lo discontinuó."
        value={motivo}
        onValueChange={setMotivo}
        error={error}
        message={
          error
            ? "Escribí el motivo de la baja."
            : "Se muestra cuando alguien lo escanea para venderlo."
        }
        onKeyDown={(event) => {
          if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
            event.preventDefault();
            darDeBaja();
          }
        }}
      />
    </Dialog>
  );
}
