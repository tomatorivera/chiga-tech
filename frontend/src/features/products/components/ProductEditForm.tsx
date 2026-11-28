import { useEffect, useRef } from "react";
import type { EdicionProducto } from "../hooks/useEdicionProducto";
import { ProductFormFields } from "./formfields/ProductFormFields";

export const EDITAR_PRODUCTO_FORM_ID = "editar-producto";

interface ProductEditFormProps {
  edicion: EdicionProducto;
  onSubmit: () => void;
}

export function ProductEditForm({ edicion, onSubmit }: ProductEditFormProps) {
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    formRef.current?.querySelector<HTMLElement>("[data-autofocus]")?.focus();
  }, []);

  return (
    <form
      ref={formRef}
      id={EDITAR_PRODUCTO_FORM_ID}
      aria-label="Editar producto"
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
      className="flex flex-col gap-5"
    >
      <ProductFormFields
        form={edicion.form}
        codigos={edicion.codigos}
        familias={edicion.familias}
        codigosExistentes={edicion.codigosExistentes}
        onChange={edicion.cambiar}
        onCodigosChange={edicion.cambiarCodigos}
        error={edicion.error}
      />
    </form>
  );
}
