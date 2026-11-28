import { useEffect, useRef, useState } from "react";
import { PackagePlus, Plus, TriangleAlert } from "lucide-react";
import { Button } from "../../../../shared/components/Button";
import { Dialog } from "../../../../shared/components/Dialog";
import { CodeListField } from "../../../../shared/components/form/CodeListField";
import { FormSelect } from "../../../../shared/components/form/FormSelect";
import { TextField } from "../../../../shared/components/form/TextField";
import { Notice } from "../../../../shared/components/Notice";
import type {
  CampoObligatorioProducto,
  DatosNuevoProducto,
  FormularioProducto,
  GrupoFamiliaProductos,
} from "../../types/productos.types";
import { validarFormularioProducto } from "../../utils/productos.utils";
import { ProductLocationFields } from "../formfields/ProductLocationFields";
import { ProductPriceFields } from "../formfields/ProductPriceFields";

const vacio: FormularioProducto = {
  codigo: "",
  nombre: "",
  categoria: "",
  costo: "",
  precio: "",
  minimo: "",
  sector: "",
  estante: "1",
};

const camposObligatorios = ["codigo", "nombre", "categoria", "costo", "precio", "minimo"] as const;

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
  const [form, setForm] = useState<FormularioProducto>(vacio);
  const [codigos, setCodigos] = useState<string[]>([]);
  const [intentado, setIntentado] = useState(false);
  const [descartando, setDescartando] = useState(false);
  const seguirRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (descartando) seguirRef.current?.focus();
  }, [descartando]);

  const cambiar = (campo: keyof FormularioProducto) => (valor: string) =>
    setForm((actual) => ({ ...actual, [campo]: valor }));

  const { valido, datos } = validarFormularioProducto(form, codigos, codigosExistentes, familias);
  const error = (campo: CampoObligatorioProducto) => intentado && !valido[campo];
  const conDatos =
    form.sector !== "" ||
    codigos.length > 0 ||
    camposObligatorios.some((campo) => form[campo] !== "");

  const agregar = () => {
    if (descartando) return;
    if (datos) onConfirm(datos);
    else setIntentado(true);
  };

  const pedirCierre = () => {
    if (conDatos) setDescartando((actual) => !actual);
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
      <CodeListField
        label="Códigos de barras"
        data-autofocus
        inputMode="numeric"
        aria-required="true"
        placeholder="Escaneá el código o escribilo"
        value={form.codigo}
        onValueChange={cambiar("codigo")}
        codigos={codigos}
        onCodigosChange={setCodigos}
        codigosExistentes={codigosExistentes}
        error={error("codigos")}
        message={
          error("codigos")
            ? "Escaneá o escribí al menos un código de barras."
            : "Con el lector, escaneá cada código. Enter lo suma a la lista."
        }
      />
      <TextField
        label="Nombre"
        maxLength={150}
        aria-required="true"
        value={form.nombre}
        onValueChange={cambiar("nombre")}
        error={error("nombre")}
        message={error("nombre") ? "Escribí el nombre del producto." : undefined}
      />
      <FormSelect
        label="Categoría"
        aria-required="true"
        placeholder={form.categoria === ""}
        value={form.categoria}
        onValueChange={cambiar("categoria")}
        error={error("categoria")}
        message={error("categoria") ? "Elegí la categoría." : undefined}
      >
        <option value="">Elegí una categoría</option>
        {familias.map(({ nombre, categorias }) => (
          <optgroup key={nombre} label={nombre}>
            {categorias.map((categoria) => (
              <option key={categoria.nombre}>{categoria.nombre}</option>
            ))}
          </optgroup>
        ))}
      </FormSelect>

      <ProductPriceFields form={form} onChange={cambiar} error={error} />
      <ProductLocationFields
        sector={form.sector}
        estante={form.estante}
        onSectorChange={cambiar("sector")}
        onEstanteChange={cambiar("estante")}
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
