import { FormSelect } from "../../../../shared/components/form/FormSelect";
import { TextField } from "../../../../shared/components/form/TextField";
import type { CondicionIva, TipoDocumento } from "../../models/ClienteDTO";
import type { CampoCliente, FormularioCliente } from "../../types/clientes.types";

const condicionesIva: CondicionIva[] = [
  "Consumidor Final",
  "Responsable Monotributo",
  "IVA Responsable Inscripto",
  "IVA Exento",
];

const tiposDeDocumento: TipoDocumento[] = ["DNI", "CUIL", "CUIT"];

type CampoIdentidad = "nombre" | "tipoDocumento" | "nroDocumento" | "condicionIva";

interface ClientIdentityFieldsProps {
  form: Pick<FormularioCliente, CampoIdentidad | "tipoPersona">;
  onChange: <TCampo extends CampoIdentidad>(
    campo: TCampo,
    valor: FormularioCliente[TCampo],
  ) => void;
  errores: Partial<Record<CampoCliente, string>>;
}

function esTipoDeDocumento(valor: string): valor is TipoDocumento {
  return tiposDeDocumento.some((tipo) => tipo === valor);
}

function esCondicionIva(valor: string): valor is CondicionIva {
  return condicionesIva.some((condicion) => condicion === valor);
}

export function ClientIdentityFields({ form, onChange, errores }: ClientIdentityFieldsProps) {
  const juridica = form.tipoPersona === "Juridica";

  return (
    <>
      <TextField
        label={juridica ? "Razón social" : "Nombre y apellido"}
        name="nombre"
        data-autofocus
        maxLength={180}
        aria-required="true"
        value={form.nombre}
        onValueChange={(valor) => onChange("nombre", valor)}
        error={errores.nombre !== undefined}
        message={errores.nombre}
      />

      <fieldset className="min-w-0">
        <legend className="mb-1.5 p-0 text-sm font-semibold text-ink-soft">Documento</legend>
        <div className="grid grid-cols-[120px_minmax(0,1fr)] gap-3">
          <FormSelect
            label="Tipo de documento"
            hideLabel
            name={juridica ? undefined : "tipoDocumento"}
            disabled={juridica}
            value={juridica ? "CUIT" : form.tipoDocumento}
            onValueChange={(valor) => {
              if (esTipoDeDocumento(valor)) onChange("tipoDocumento", valor);
            }}
            error={errores.nroDocumento !== undefined}
          >
            {tiposDeDocumento.map((tipo) => (
              <option key={tipo}>{tipo}</option>
            ))}
          </FormSelect>
          {juridica && <input type="hidden" name="tipoDocumento" value="CUIT" />}
          <TextField
            label="Número de documento"
            hideLabel
            name="nroDocumento"
            inputMode="numeric"
            aria-required="true"
            value={form.nroDocumento}
            onValueChange={(valor) => onChange("nroDocumento", valor)}
            error={errores.nroDocumento !== undefined}
          />
        </div>
        <p
          aria-live="polite"
          className={`mt-1.5 text-[13px] ${
            errores.nroDocumento ? "font-semibold text-danger-ink" : "text-muted"
          }`}
        >
          {errores.nroDocumento ??
            (juridica
              ? "Las personas jurídicas se identifican con CUIT."
              : "Podés escribirlo con o sin puntos y guiones.")}
        </p>
      </fieldset>

      <FormSelect
        label="Condición frente al IVA"
        name="condicionIva"
        value={form.condicionIva}
        onValueChange={(valor) => {
          if (esCondicionIva(valor)) onChange("condicionIva", valor);
        }}
      >
        {condicionesIva.map((condicion) => (
          <option key={condicion}>{condicion}</option>
        ))}
      </FormSelect>
    </>
  );
}
