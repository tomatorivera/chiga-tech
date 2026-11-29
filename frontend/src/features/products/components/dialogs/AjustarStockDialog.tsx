import { useState } from "react";
import { ArrowUpDown } from "lucide-react";
import { Button } from "../../../../shared/components/Button";
import { Dialog } from "../../../../shared/components/Dialog";
import { FormSelect } from "../../../../shared/components/form/FormSelect";
import { SegmentedControl } from "../../../../shared/components/form/SegmentedControl";
import { TextAreaField } from "../../../../shared/components/form/TextAreaField";
import { TextField } from "../../../../shared/components/form/TextField";
import { Notice } from "../../../../shared/components/Notice";
import { useActionErrors } from "../../../../shared/hooks/useActionErrors";
import type { SegmentedOption } from "../../../../shared/types/components.types";
import { ajustarStockAction } from "../../actions/ajustar-stock.action";
import { useAccionProducto } from "../../hooks/useAccionProducto";
import type { TipoMovimiento } from "../../models/MovimientoStockCrearDTO";
import type { ProductoDTO } from "../../models/ProductoDTO";
import type { FormularioMovimiento, SentidoAjuste } from "../../types/productos.types";
import { LARGO_MAXIMO_MOTIVO } from "../../../../shared/utils/motivo";
import { movimientoInicial, validarMovimiento } from "../../utils/stock.utils";
import { StockPreview } from "../StockPreview";
import { TipoMovimientoField } from "../formfields/TipoMovimientoField";

const sentidos: SegmentedOption<SentidoAjuste>[] = [
  { value: "Sumar", label: "Sumar" },
  { value: "Restar", label: "Restar" },
];

const proveedores = [
  { id: 1, nombre: "Mayorista Centro" },
  { id: 2, nombre: "Distribuidora Norte" },
];

function describirCantidad({ tipo, sentido }: FormularioMovimiento): string {
  if (tipo === "Ingreso") return "Unidades que entran.";
  return sentido === "Sumar" ? "Unidades que se suman." : "Unidades que se quitan.";
}

interface AjustarStockDialogProps {
  producto: ProductoDTO;
  onClose: () => void;
  onRegistrado: (tipo: TipoMovimiento) => Promise<void>;
}

export function AjustarStockDialog({ producto, onClose, onRegistrado }: AjustarStockDialogProps) {
  const [form, setForm] = useState(movimientoInicial);
  const { estado, guardando, enviar } = useAccionProducto(
    (prev, formData) => ajustarStockAction(producto.id, prev, formData),
    () => onRegistrado(form.tipo),
  );
  const { fieldErrors: errores, message, markEdited } = useActionErrors(estado);

  const cambiar =
    <K extends keyof FormularioMovimiento>(campo: K) =>
    (valor: FormularioMovimiento[K]) => {
      markEdited(campo);
      setForm((actual) => ({ ...actual, [campo]: valor }));
    };

  const ingreso = form.tipo === "Ingreso";
  const { valido, delta } = validarMovimiento(form);

  return (
    <Dialog
      title="Ajustar stock"
      description={producto.nombre}
      icon={ArrowUpDown}
      onClose={onClose}
      onSubmit={enviar}
      footer={
        <>
          <Button onClick={onClose}>Cancelar</Button>
          <Button type="submit" variant="primary" loading={guardando}>
            {ingreso ? "Registrar ingreso" : "Registrar ajuste"}
          </Button>
        </>
      }
    >
      {message && (
        <Notice tone="danger" live>
          {message}
        </Notice>
      )}
      <TipoMovimientoField tipo={form.tipo} onChange={cambiar("tipo")} />
      <input type="hidden" name="sentido" value={form.sentido} />

      <div className="grid grid-cols-2 items-start gap-3 max-[639px]:grid-cols-1">
        {!ingreso && (
          <SegmentedControl
            label="Qué hacés con el stock"
            value={form.sentido}
            options={sentidos}
            onChange={cambiar("sentido")}
          />
        )}
        <TextField
          label="Cantidad"
          name="cantidad"
          data-autofocus
          inputMode="numeric"
          aria-required="true"
          align="right"
          trailing="u."
          value={form.cantidad}
          onValueChange={cambiar("cantidad")}
          error={errores.cantidad !== undefined}
          message={errores.cantidad ?? describirCantidad(form)}
        />
        {ingreso && (
          <FormSelect
            label="Proveedor"
            name="proveedor"
            optional
            value={form.proveedor}
            onValueChange={cambiar("proveedor")}
            error={errores.proveedor !== undefined}
            message={errores.proveedor}
          >
            <option value="">Sin proveedor</option>
            {proveedores.map(({ id, nombre }) => (
              <option key={id} value={id}>
                {nombre}
              </option>
            ))}
          </FormSelect>
        )}
      </div>

      <TextAreaField
        label="Motivo"
        name="motivo"
        rows={2}
        maxLength={LARGO_MAXIMO_MOTIVO}
        aria-required="true"
        placeholder={
          ingreso ? "Ej.: remito 0001-00012345" : "Ej.: conteo del depósito, una unidad rota"
        }
        value={form.motivo}
        onValueChange={cambiar("motivo")}
        error={errores.motivo !== undefined}
        message={errores.motivo ?? "Queda en el historial del producto, con tu usuario y la hora."}
        onKeyDown={(event) => {
          if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
            event.preventDefault();
            event.currentTarget.form?.requestSubmit();
          }
        }}
      />

      <StockPreview
        stockActual={producto.stockActual}
        stockMinimo={producto.stockMinimo}
        despues={valido.cantidad ? producto.stockActual + delta : null}
      />
    </Dialog>
  );
}
