import { useEffect, useId, useRef, useState } from "react";
import { PackagePlus, Plus, TriangleAlert } from "lucide-react";
import { Button } from "../../../../shared/components/Button";
import { Dialog } from "../../../../shared/components/Dialog";
import { Notice } from "../../../../shared/components/Notice";
import { agregarProductoAction } from "../../actions/guardar-producto.action";
import { useAccionProducto } from "../../hooks/useAccionProducto";
import { useFormularioProducto } from "../../hooks/useFormularioProducto";
import type { CategoriaDTO } from "../../models/CategoriaDTO";
import type { ProductoDTO } from "../../models/ProductoDTO";
import { formularioVacio } from "../../utils/productos.utils";
import { ProductFormFields } from "../formfields/ProductFormFields";

const inicial = { form: formularioVacio, codigos: [] };

interface AgregarProductoDialogProps {
  categorias: CategoriaDTO[];
  onClose: () => void;
  onAgregado: (producto: ProductoDTO) => Promise<void>;
}

export function AgregarProductoDialog({
  categorias,
  onClose,
  onAgregado,
}: AgregarProductoDialogProps) {
  const formulario = useFormularioProducto(inicial);
  const { estado, guardando, enviar } = useAccionProducto(
    (prev, formData) => agregarProductoAction(categorias, prev, formData),
    onAgregado,
  );
  const [descartando, setDescartando] = useState(false);
  const seguirRef = useRef<HTMLButtonElement>(null);
  const preguntaId = useId();

  useEffect(() => {
    if (descartando) seguirRef.current?.focus();
  }, [descartando]);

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
      title="Agregar producto"
      description="Empezá por los códigos de barras. Todo es obligatorio salvo la ubicación."
      icon={PackagePlus}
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
              Agregar producto
            </Button>
          </>
        )
      }
    >
      <ProductFormFields
        form={formulario.form}
        codigos={formulario.codigos}
        categorias={categorias}
        estado={estado}
        onChange={formulario.cambiar}
        onCodigosChange={formulario.cambiarCodigos}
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
