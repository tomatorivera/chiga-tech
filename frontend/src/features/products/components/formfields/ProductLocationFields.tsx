import { FormSelect } from "../../../../shared/components/form/FormSelect";

const sectores = ["A", "B"];
const estantes = ["1", "2", "3", "4"];

interface ProductLocationFieldsProps {
  sector: string;
  estante: string;
  onSectorChange: (sector: string) => void;
  onEstanteChange: (estante: string) => void;
}

export function ProductLocationFields({
  sector,
  estante,
  onSectorChange,
  onEstanteChange,
}: ProductLocationFieldsProps) {
  return (
    <fieldset>
      <legend className="mb-1.5 p-0 text-sm font-semibold text-ink-soft">
        Ubicación en el depósito <span className="font-normal text-muted">(opcional)</span>
      </legend>
      <div className="grid grid-cols-2 gap-3">
        <FormSelect
          label="Sector"
          name="sector"
          hideLabel
          value={sector}
          onValueChange={onSectorChange}
        >
          <option value="">Sin ubicación</option>
          {sectores.map((opcion) => (
            <option key={opcion} value={opcion}>
              {`Sector ${opcion}`}
            </option>
          ))}
        </FormSelect>
        <FormSelect
          label="Estante"
          name="estante"
          hideLabel
          value={estante}
          onValueChange={onEstanteChange}
          disabled={!sector}
          message={sector ? undefined : "Elegí un sector para elegir el estante."}
        >
          {estantes.map((opcion) => (
            <option key={opcion} value={opcion}>
              {`Estante ${opcion}`}
            </option>
          ))}
        </FormSelect>
      </div>
    </fieldset>
  );
}
