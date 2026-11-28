import { useEffect, useRef } from "react";
import type { EstadoGuardarProducto } from "../actions/guardar-producto.action";
import type { EdicionProducto } from "../hooks/useEdicionProducto";
import { ProductFormFields } from "./formfields/ProductFormFields";

export const EDITAR_PRODUCTO_FORM_ID = "editar-producto";

interface ProductEditFormProps {
  edicion: EdicionProducto;
  estado: EstadoGuardarProducto;
  onSubmit: (formData: FormData) => void;
}

export function ProductEditForm({ edicion, estado, onSubmit }: ProductEditFormProps) {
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
        onSubmit(new FormData(event.currentTarget));
      }}
      className="flex flex-col gap-5"
    >
      <ProductFormFields
        form={edicion.form}
        codigos={edicion.codigos}
        categorias={edicion.categorias}
        estado={estado}
        onChange={edicion.cambiar}
        onCodigosChange={edicion.cambiarCodigos}
      />
    </form>
  );
}
