import { Notice } from "../../../../shared/components/Notice";
import { CodeListField } from "../../../../shared/components/form/CodeListField";
import { FormSelect } from "../../../../shared/components/form/FormSelect";
import { TextField } from "../../../../shared/components/form/TextField";
import { useActionErrors } from "../../../../shared/hooks/useActionErrors";
import type { EstadoGuardarProducto } from "../../actions/guardar-producto.action";
import type { CategoriaDTO } from "../../models/CategoriaDTO";
import type { FormularioProducto } from "../../types/productos.types";
import { agruparCategorias } from "../../utils/productos.utils";
import { ProductLocationFields } from "./ProductLocationFields";
import { ProductPriceFields } from "./ProductPriceFields";

interface ProductFormFieldsProps {
  form: FormularioProducto;
  codigos: string[];
  categorias: CategoriaDTO[];
  estado: EstadoGuardarProducto;
  onChange: (campo: keyof FormularioProducto) => (valor: string) => void;
  onCodigosChange: (codigos: string[]) => void;
}

export function ProductFormFields({
  form,
  codigos,
  categorias,
  estado,
  onChange,
  onCodigosChange,
}: ProductFormFieldsProps) {
  const { fieldErrors: errores, message, markEdited } = useActionErrors(estado);

  const cambiar = (campo: keyof FormularioProducto) => (valor: string) => {
    markEdited(campo === "codigo" ? "codigos" : campo);
    onChange(campo)(valor);
  };
  const cambiarCodigos = (siguientes: string[]) => {
    markEdited("codigos");
    onCodigosChange(siguientes);
  };

  return (
    <>
      {message && (
        <Notice tone="danger" live>
          {message}
        </Notice>
      )}
      <CodeListField
        label="Códigos de barras"
        name="codigo"
        data-autofocus
        inputMode="numeric"
        aria-required="true"
        placeholder="Escaneá el código o escribilo"
        value={form.codigo}
        onValueChange={cambiar("codigo")}
        codigos={codigos}
        onCodigosChange={cambiarCodigos}
        error={errores.codigos !== undefined}
        message={errores.codigos ?? "Con el lector, escaneá cada código. Enter lo suma a la lista."}
      />
      {codigos.map((codigo) => (
        <input key={codigo} type="hidden" name="codigosBarras" value={codigo} />
      ))}
      <TextField
        label="Nombre"
        name="nombre"
        maxLength={150}
        aria-required="true"
        value={form.nombre}
        onValueChange={cambiar("nombre")}
        error={errores.nombre !== undefined}
        message={errores.nombre}
      />
      <FormSelect
        label="Categoría"
        name="categoria"
        aria-required="true"
        placeholder={form.categoria === ""}
        value={form.categoria}
        onValueChange={cambiar("categoria")}
        error={errores.categoria !== undefined}
        message={errores.categoria}
      >
        <option value="">Elegí una categoría</option>
        {agruparCategorias(categorias).map(([familia, delaFamilia]) => (
          <optgroup key={familia} label={familia}>
            {delaFamilia.map((categoria) => (
              <option key={categoria.id}>{categoria.nombre}</option>
            ))}
          </optgroup>
        ))}
      </FormSelect>

      <ProductPriceFields form={form} onChange={cambiar} errores={errores} />
      <ProductLocationFields
        sector={form.sector}
        estante={form.estante}
        onSectorChange={cambiar("sector")}
        onEstanteChange={cambiar("estante")}
      />
    </>
  );
}
