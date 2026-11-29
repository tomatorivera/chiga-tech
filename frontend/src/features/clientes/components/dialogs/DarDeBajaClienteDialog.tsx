import { useState } from "react";
import { Ban } from "lucide-react";
import { Button } from "../../../../shared/components/Button";
import { Dialog } from "../../../../shared/components/Dialog";
import { TextAreaField } from "../../../../shared/components/form/TextAreaField";
import { Notice } from "../../../../shared/components/Notice";
import { useActionErrors } from "../../../../shared/hooks/useActionErrors";
import { LARGO_MAXIMO_MOTIVO } from "../../../../shared/utils/motivo";
import { darDeBajaAction } from "../../actions/dar-de-baja.action";
import { useAccionCliente } from "../../hooks/useAccionCliente";
import type { ClienteDTO } from "../../models/ClienteDTO";
import { textoDeSaldo } from "../../utils/clientes.utils";

interface DarDeBajaClienteDialogProps {
  cliente: ClienteDTO;
  onClose: () => void;
  onDadoDeBaja: () => Promise<void>;
}

function AvisoDeCuenta({ cliente }: { cliente: ClienteDTO }) {
  const { cuentaCorriente } = cliente;
  if (!cuentaCorriente) return null;
  const { texto } = textoDeSaldo(cuentaCorriente);

  if (cuentaCorriente.saldo > 0) {
    return (
      <Notice
        tone="warning"
        title={`Tiene deuda en su cuenta corriente: ${texto.replace("Debe ", "")}`}
      >
        <span className="text-ink-soft">
          La cuenta corriente se conserva con su deuda y todos sus movimientos.
        </span>
      </Notice>
    );
  }
  return (
    <Notice tone="info">
      <span>
        <strong className="font-semibold">Cuenta corriente: {texto}.</strong> Se conserva con todos
        sus movimientos.
      </span>
    </Notice>
  );
}

export function DarDeBajaClienteDialog({
  cliente,
  onClose,
  onDadoDeBaja,
}: DarDeBajaClienteDialogProps) {
  const [motivo, setMotivo] = useState("");
  const { estado, guardando, enviar } = useAccionCliente(
    (prev, formData) => darDeBajaAction(cliente.id, prev, formData),
    onDadoDeBaja,
  );
  const { fieldErrors: errores, message, markEdited } = useActionErrors(estado);

  return (
    <Dialog
      danger
      title={`Dar de baja a «${cliente.nombreRazonSocial}»`}
      description="Queda deshabilitado, pero no se borra: conserva sus datos y su historial. Para venderle va a hacer falta el código de un supervisor, y lo podés reactivar cuando quieras."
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
      <AvisoDeCuenta cliente={cliente} />
      <TextAreaField
        label="Motivo de la baja"
        name="motivo"
        data-autofocus
        rows={3}
        maxLength={LARGO_MAXIMO_MOTIVO}
        aria-required="true"
        placeholder="Ej.: cerró su comercio y pidió la baja."
        value={motivo}
        onValueChange={(valor) => {
          markEdited("motivo");
          setMotivo(valor);
        }}
        error={errores.motivo !== undefined}
        message={errores.motivo ?? "Se muestra cuando alguien intenta venderle."}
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
