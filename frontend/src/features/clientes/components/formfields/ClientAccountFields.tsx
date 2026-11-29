import { useId } from "react";
import { SegmentedControl } from "../../../../shared/components/form/SegmentedControl";
import { TextField } from "../../../../shared/components/form/TextField";
import type { SegmentedOption } from "../../../../shared/types/components.types";
import type { CampoCliente, FormularioCliente, TipoSaldoInicial } from "../../types/clientes.types";

type CampoCuenta = "cuentaCorriente" | "limiteCredito" | "tipoSaldoInicial" | "saldoInicial";

const tiposDeSaldo: SegmentedOption<TipoSaldoInicial>[] = [
  { value: "ninguno", label: "Sin saldo" },
  { value: "debe", label: "Debe" },
  { value: "favor", label: "A favor" },
];

interface ClientAccountFieldsProps {
  form: Pick<FormularioCliente, CampoCuenta>;
  onChange: <TCampo extends CampoCuenta>(campo: TCampo, valor: FormularioCliente[TCampo]) => void;
  errores: Partial<Record<CampoCliente, string>>;
}

export function ClientAccountFields({ form, onChange, errores }: ClientAccountFieldsProps) {
  const id = useId();
  const conSaldo = form.tipoSaldoInicial !== "ninguno";

  return (
    <section
      aria-labelledby={`${id}-titulo`}
      className={`rounded-xl border ${form.cuentaCorriente ? "border-line-strong bg-canvas" : "border-line bg-surface"}`}
    >
      <div className="flex items-start gap-3 p-4">
        <button
          type="button"
          role="switch"
          aria-checked={form.cuentaCorriente}
          aria-labelledby={`${id}-titulo`}
          aria-describedby={`${id}-descripcion`}
          onClick={() => onChange("cuentaCorriente", !form.cuentaCorriente)}
          className={`relative mt-0.5 h-6 w-11 flex-none cursor-pointer rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus ${
            form.cuentaCorriente ? "bg-primary" : "bg-line-control"
          }`}
        >
          <span
            aria-hidden="true"
            className={`absolute top-0.5 left-0.5 size-5 rounded-full bg-white shadow-sm transition-transform motion-reduce:transition-none ${
              form.cuentaCorriente ? "translate-x-5" : ""
            }`}
          />
        </button>
        <span className="flex flex-col gap-0.5">
          <strong id={`${id}-titulo`} className="font-semibold">
            Abrir cuenta corriente
          </strong>
          <span id={`${id}-descripcion`} className="text-sm text-ink-soft">
            Para que compre a cuenta y pague después. Sin cuenta corriente, solo compra al contado.
          </span>
        </span>
      </div>

      {form.cuentaCorriente && (
        <div className="flex flex-col gap-5 px-4 pb-4 pl-18">
          <input type="hidden" name="cuentaCorriente" value="on" />
          <TextField
            label="Límite de crédito"
            name="limiteCredito"
            inputMode="decimal"
            aria-required="true"
            align="right"
            leading="$"
            value={form.limiteCredito}
            onValueChange={(valor) => onChange("limiteCredito", valor)}
            error={errores.limiteCredito !== undefined}
            message={errores.limiteCredito ?? "Hasta cuánto puede deber. Se puede cambiar después."}
          />
          <SegmentedControl
            label="Saldo inicial"
            value={form.tipoSaldoInicial}
            options={tiposDeSaldo}
            onChange={(valor) => onChange("tipoSaldoInicial", valor)}
          />
          <input type="hidden" name="tipoSaldoInicial" value={form.tipoSaldoInicial} />
          {conSaldo && (
            <TextField
              label={form.tipoSaldoInicial === "favor" ? "Cuánto tiene a favor" : "Cuánto debe"}
              name="saldoInicial"
              inputMode="decimal"
              aria-required="true"
              align="right"
              leading="$"
              value={form.saldoInicial}
              onValueChange={(valor) => onChange("saldoInicial", valor)}
              error={errores.saldoInicial !== undefined}
              message={
                errores.saldoInicial ??
                "Queda como primer movimiento de la cuenta y no se edita: las correcciones se hacen con un ajuste."
              }
            />
          )}
        </div>
      )}
    </section>
  );
}
