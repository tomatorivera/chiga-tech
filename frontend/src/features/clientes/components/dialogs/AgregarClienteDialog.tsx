import { useEffect, useId, useRef, useState } from "react";
import { Building2, Plus, TriangleAlert, User, UserPlus } from "lucide-react";
import { Button } from "../../../../shared/components/Button";
import { Dialog } from "../../../../shared/components/Dialog";
import { OptionCard } from "../../../../shared/components/form/OptionCard";
import { Notice } from "../../../../shared/components/Notice";
import { useActionErrors } from "../../../../shared/hooks/useActionErrors";
import { agregarClienteAction } from "../../actions/guardar-cliente.action";
import { useAccionCliente } from "../../hooks/useAccionCliente";
import { useFormularioCliente } from "../../hooks/useFormularioCliente";
import type { ClienteDTO, TipoPersona } from "../../models/ClienteDTO";
import type { FormularioCliente } from "../../types/clientes.types";
import { formularioClienteVacio } from "../../utils/formulario.utils";
import { ClientAccountFields } from "../formfields/ClientAccountFields";
import { ClientIdentityFields } from "../formfields/ClientIdentityFields";

interface AgregarClienteDialogProps {
  onClose: () => void;
  onAgregado: (cliente: ClienteDTO) => Promise<void>;
}

export function AgregarClienteDialog({ onClose, onAgregado }: AgregarClienteDialogProps) {
  const formulario = useFormularioCliente(formularioClienteVacio);
  const { form } = formulario;
  const { estado, guardando, enviar } = useAccionCliente(agregarClienteAction, onAgregado);
  const { fieldErrors: errores, message, markEdited } = useActionErrors(estado);
  const [descartando, setDescartando] = useState(false);
  const seguirRef = useRef<HTMLButtonElement>(null);
  const preguntaId = useId();

  useEffect(() => {
    if (descartando) seguirRef.current?.focus();
  }, [descartando]);

  const cambiar = <TCampo extends keyof FormularioCliente>(
    campo: TCampo,
    valor: FormularioCliente[TCampo],
  ) => {
    markEdited(campo === "tipoDocumento" ? "nroDocumento" : campo);
    formulario.cambiar(campo, valor);
  };

  const elegirPersona = (persona: TipoPersona) => {
    markEdited("nombre");
    markEdited("nroDocumento");
    formulario.cambiar("tipoPersona", persona);
    formulario.cambiar("tipoDocumento", persona === "Juridica" ? "CUIT" : "DNI");
  };

  const pedirCierre = () => {
    if (formulario.hayCambios) setDescartando((actual) => !actual);
    else onClose();
  };

  const footerDescartar = (
    <>
      <p
        id={preguntaId}
        className="flex flex-[1_1_220px] items-center gap-2 font-semibold text-warning-ink"
      >
        <TriangleAlert size={18} strokeWidth={2.2} aria-hidden="true" className="shrink-0" />
        ¿Descartar los datos cargados?
      </p>
      <Button ref={seguirRef} onClick={() => setDescartando(false)}>
        Seguir cargando
      </Button>
      <Button variant="danger" onClick={onClose}>
        Descartar
      </Button>
    </>
  );

  return (
    <Dialog
      title="Agregar cliente"
      description="La cuenta corriente es opcional; el resto es obligatorio."
      icon={UserPlus}
      onClose={pedirCierre}
      onSubmit={(formData) => {
        if (!descartando) enviar(formData);
      }}
      confirmationLabelId={descartando ? preguntaId : undefined}
      footer={
        descartando ? (
          footerDescartar
        ) : (
          <>
            <Button onClick={pedirCierre}>Cancelar</Button>
            <Button type="submit" variant="primary" icon={Plus} loading={guardando}>
              Agregar cliente
            </Button>
          </>
        )
      }
    >
      {message && (
        <Notice tone="danger" live>
          {message}
        </Notice>
      )}
      <fieldset className="min-w-0">
        <legend className="mb-2 p-0 text-sm font-semibold text-ink-soft">Tipo de persona</legend>
        <div className="grid grid-cols-2 gap-2.5 max-[639px]:grid-cols-1">
          <OptionCard
            name="tipoPersona"
            value="Fisica"
            checked={form.tipoPersona === "Fisica"}
            onChange={() => elegirPersona("Fisica")}
            icon={User}
            title="Persona física"
            description="Se identifica con DNI, CUIL o CUIT."
          />
          <OptionCard
            name="tipoPersona"
            value="Juridica"
            checked={form.tipoPersona === "Juridica"}
            onChange={() => elegirPersona("Juridica")}
            icon={Building2}
            title="Persona jurídica"
            description="Una empresa: se identifica con CUIT."
          />
        </div>
      </fieldset>

      <ClientIdentityFields form={form} onChange={cambiar} errores={errores} />
      <ClientAccountFields form={form} onChange={cambiar} errores={errores} />

      <Notice tone="info">
        Al agregarlo queda elegido en el panel, con sus datos y su cuenta corriente.
      </Notice>
    </Dialog>
  );
}
