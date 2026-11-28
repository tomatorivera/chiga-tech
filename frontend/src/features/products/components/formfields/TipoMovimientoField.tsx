import { useId } from "react";
import { ClipboardCheck, PackagePlus } from "lucide-react";
import { OptionCard } from "../../../../shared/components/form/OptionCard";
import type { TipoMovimiento } from "../../models/MovimientoStockCrearDTO";

interface TipoMovimientoFieldProps {
  tipo: TipoMovimiento;
  onChange: (tipo: TipoMovimiento) => void;
}

export function TipoMovimientoField({ tipo, onChange }: TipoMovimientoFieldProps) {
  const grupo = useId();

  return (
    <fieldset>
      <legend className="mb-2 p-0 text-sm font-semibold text-ink-soft">Tipo de movimiento</legend>
      <div className="grid grid-cols-2 gap-2.5 max-[639px]:grid-cols-1">
        <OptionCard
          name={grupo}
          value="Ingreso"
          checked={tipo === "Ingreso"}
          onChange={() => onChange("Ingreso")}
          icon={PackagePlus}
          title="Ingreso"
          description="Entra mercadería al depósito."
        />
        <OptionCard
          name={grupo}
          value="Ajuste"
          checked={tipo === "Ajuste"}
          onChange={() => onChange("Ajuste")}
          icon={ClipboardCheck}
          title="Ajuste"
          description="Corregís por conteo, rotura o pérdida."
        />
      </div>
    </fieldset>
  );
}
