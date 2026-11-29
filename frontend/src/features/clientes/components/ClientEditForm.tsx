import { useEffect, useRef } from "react";
import { Notice } from "../../../shared/components/Notice";
import { TextField } from "../../../shared/components/form/TextField";
import { useActionErrors } from "../../../shared/hooks/useActionErrors";
import type { EstadoGuardarCliente } from "../actions/guardar-cliente.action";
import type { EdicionCliente } from "../hooks/useEdicionCliente";
import type { ClienteDTO } from "../models/ClienteDTO";
import type { FormularioCliente } from "../types/clientes.types";
import { textoDeSaldo } from "../utils/clientes.utils";
import { ClientIdentityFields } from "./formfields/ClientIdentityFields";

export const EDITAR_CLIENTE_FORM_ID = "editar-cliente";

interface ClientEditFormProps {
  cliente: ClienteDTO;
  edicion: EdicionCliente;
  estado: EstadoGuardarCliente;
  onSubmit: (formData: FormData) => void;
}

export function ClientEditForm({ cliente, edicion, estado, onSubmit }: ClientEditFormProps) {
  const formRef = useRef<HTMLFormElement>(null);
  const { fieldErrors: errores, message, markEdited } = useActionErrors(estado);
  const { form } = edicion;

  useEffect(() => {
    formRef.current?.querySelector<HTMLElement>("[data-autofocus]")?.focus();
  }, []);

  const cambiar = <TCampo extends keyof FormularioCliente>(
    campo: TCampo,
    valor: FormularioCliente[TCampo],
  ) => {
    markEdited(campo === "tipoDocumento" ? "nroDocumento" : campo);
    edicion.cambiar(campo, valor);
  };

  return (
    <form
      ref={formRef}
      id={EDITAR_CLIENTE_FORM_ID}
      aria-label="Editar cliente"
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit(new FormData(event.currentTarget));
      }}
      className="flex flex-col gap-5"
    >
      {message && (
        <Notice tone="danger" live>
          {message}
        </Notice>
      )}
      <ClientIdentityFields form={form} onChange={cambiar} errores={errores} />
      {form.cuentaCorriente && (
        <TextField
          label="Límite de crédito"
          name="limiteCredito"
          inputMode="decimal"
          aria-required="true"
          align="right"
          leading="$"
          value={form.limiteCredito}
          onValueChange={(valor) => cambiar("limiteCredito", valor)}
          error={errores.limiteCredito !== undefined}
          message={
            errores.limiteCredito ??
            `Saldo actual: ${textoDeSaldo(cliente.cuentaCorriente).texto.toLocaleLowerCase("es-AR")}. El saldo no se edita: sale de los movimientos de la cuenta.`
          }
        />
      )}
    </form>
  );
}
