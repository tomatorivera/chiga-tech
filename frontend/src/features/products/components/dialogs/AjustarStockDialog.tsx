import { useState } from "react";
import { ArrowUpDown } from "lucide-react";
import { Button } from "../../../../shared/components/Button";
import { Dialog } from "../../../../shared/components/Dialog";
import { FormSelect } from "../../../../shared/components/form/FormSelect";
import { SegmentedControl } from "../../../../shared/components/form/SegmentedControl";
import { TextAreaField } from "../../../../shared/components/form/TextAreaField";
import { TextField } from "../../../../shared/components/form/TextField";
import type { SegmentedOption } from "../../../../shared/types/components.types";
import type { MovimientoStockCrearDTO } from "../../models/MovimientoStockCrearDTO";
import type { ProductoDTO } from "../../models/ProductoDTO";
import type { FormularioMovimiento, SentidoAjuste } from "../../types/productos.types";
import { validarMovimiento } from "../../utils/stock.utils";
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

const inicial: FormularioMovimiento = {
  tipo: "Ingreso",
  sentido: "Restar",
  cantidad: "",
  proveedor: "",
  motivo: "",
};

function describirCantidad({ tipo, sentido }: FormularioMovimiento): string {
  if (tipo === "Ingreso") return "Unidades que entran.";
  return sentido === "Sumar" ? "Unidades que se suman." : "Unidades que se quitan.";
}

interface AjustarStockDialogProps {
  producto: ProductoDTO;
  onClose: () => void;
  onConfirm: (movimiento: MovimientoStockCrearDTO) => void;
}

export function AjustarStockDialog({ producto, onClose, onConfirm }: AjustarStockDialogProps) {
  const [form, setForm] = useState(inicial);
  const [intentado, setIntentado] = useState(false);

  const cambiar =
    <K extends keyof FormularioMovimiento>(campo: K) =>
    (valor: FormularioMovimiento[K]) =>
      setForm((actual) => ({ ...actual, [campo]: valor }));

  const ingreso = form.tipo === "Ingreso";
  const { valido, delta, movimiento } = validarMovimiento(form);
  const errorCantidad = intentado && !valido.cantidad;
  const errorMotivo = intentado && !valido.motivo;

  const registrar = () => {
    if (movimiento) onConfirm(movimiento);
    else setIntentado(true);
  };

  return (
    <Dialog
      title="Ajustar stock"
      description={producto.nombre}
      icon={ArrowUpDown}
      onClose={onClose}
      onSubmit={registrar}
      footer={
        <>
          <Button onClick={onClose}>Cancelar</Button>
          <Button type="submit" variant="primary">
            {ingreso ? "Registrar ingreso" : "Registrar ajuste"}
          </Button>
        </>
      }
    >
      <TipoMovimientoField tipo={form.tipo} onChange={cambiar("tipo")} />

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
          data-autofocus
          inputMode="numeric"
          aria-required="true"
          align="right"
          trailing="u."
          value={form.cantidad}
          onValueChange={cambiar("cantidad")}
          error={errorCantidad}
          message={
            errorCantidad ? "Escribí un número entero mayor que cero." : describirCantidad(form)
          }
        />
        {ingreso && (
          <FormSelect
            label="Proveedor"
            optional
            value={form.proveedor}
            onValueChange={cambiar("proveedor")}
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
        rows={2}
        maxLength={500}
        aria-required="true"
        placeholder={
          ingreso ? "Ej.: remito 0001-00012345" : "Ej.: conteo del depósito, una unidad rota"
        }
        value={form.motivo}
        onValueChange={cambiar("motivo")}
        error={errorMotivo}
        message={
          errorMotivo
            ? "Escribí el motivo del movimiento."
            : "Queda en el historial del producto, con tu usuario y la hora."
        }
        onKeyDown={(event) => {
          if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
            event.preventDefault();
            registrar();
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
