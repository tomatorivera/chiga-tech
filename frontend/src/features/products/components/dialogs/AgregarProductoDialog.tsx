import { useEffect, useRef, useState } from "react";
import { PackagePlus, Plus, TriangleAlert } from "lucide-react";
import { Button } from "../../../../shared/components/Button";
import { Dialog } from "../../../../shared/components/Dialog";
import { Notice } from "../../../../shared/components/Notice";
import { useFormularioProducto } from "../../hooks/useFormularioProducto";
import type { DatosNuevoProducto, GrupoFamiliaProductos } from "../../types/productos.types";
import { formularioVacio } from "../../utils/productos.utils";
import { ProductFormFields } from "../formfields/ProductFormFields";

const inicial = { form: formularioVacio, codigos: [] };

interface AgregarProductoDialogProps {
  familias: GrupoFamiliaProductos[];
  codigosExistentes: Record<string, string>;
  onClose: () => void;
  onConfirm: (datos: DatosNuevoProducto) => void;
}

export function AgregarProductoDialog({
  familias,
  codigosExistentes,
  onClose,
  onConfirm,
}: AgregarProductoDialogProps) {
  const formulario = useFormularioProducto(inicial, codigosExistentes, familias);
  const [descartando, setDescartando] = useState(false);
  const seguirRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (descartando) seguirRef.current?.focus();
  }, [descartando]);

  const agregar = () => {
    if (descartando) return;
    const datos = formulario.intentar();
    if (datos) onConfirm(datos);
  };

  const pedirCierre = () => {
    if (formulario.hayCambios) setDescartando((actual) => !actual);
    else onClose();
  };

  const footerDescartar = (
    <>
      <p className="flex flex-[1_1_220px] items-center gap-2 font-semibold text-warning-ink">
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
      title="Agregar producto"
      description="Empezá por los códigos de barras. Todo es obligatorio salvo la ubicación."
      icon={PackagePlus}
      onClose={pedirCierre}
      onSubmit={agregar}
      warningFooter={descartando}
      footer={
        descartando ? (
          footerDescartar
        ) : (
          <>
            <Button onClick={pedirCierre}>Cancelar</Button>
            <Button type="submit" variant="primary" icon={Plus}>
              Agregar producto
            </Button>
          </>
        )
      }
    >
      <ProductFormFields
        form={formulario.form}
        codigos={formulario.codigos}
        familias={familias}
        codigosExistentes={codigosExistentes}
        onChange={formulario.cambiar}
        onCodigosChange={formulario.cambiarCodigos}
        error={formulario.error}
      />

      <Notice tone="info">
        <span>
          <strong className="font-semibold">Empieza sin stock.</strong> Al agregarlo queda elegido
          en el panel para cargar el ingreso con «Ajustar stock».
        </span>
      </Notice>
    </Dialog>
  );
}
