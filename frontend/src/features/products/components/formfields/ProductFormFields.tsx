import { Notice } from "../../../../shared/components/Notice";
import { CodeListField } from "../../../../shared/components/form/CodeListField";
import { FormSelect } from "../../../../shared/components/form/FormSelect";
import { TextField } from "../../../../shared/components/form/TextField";
import type { ErroresApiProducto } from "../../hooks/useFormularioProducto";
import type { CategoriaDTO } from "../../models/CategoriaDTO";
import type { CampoObligatorioProducto, FormularioProducto } from "../../types/productos.types";
import { agruparCategorias } from "../../utils/productos.utils";
import { ProductLocationFields } from "./ProductLocationFields";
import { ProductPriceFields } from "./ProductPriceFields";

interface ProductFormFieldsProps {
  form: FormularioProducto;
  codigos: string[];
  categorias: CategoriaDTO[];
  erroresApi: ErroresApiProducto;
  onChange: (campo: keyof FormularioProducto) => (valor: string) => void;
  onCodigosChange: (codigos: string[]) => void;
  error: (campo: CampoObligatorioProducto) => boolean;
}

export function ProductFormFields({
  form,
  codigos,
  categorias,
  erroresApi,
  onChange,
  onCodigosChange,
  error,
}: ProductFormFieldsProps) {
  const errorCodigos = error("codigos") || erroresApi.codigos !== null;

  return (
    <>
      {erroresApi.general && (
        <Notice tone="danger" live>
          {erroresApi.general}
        </Notice>
      )}
      <CodeListField
        label="Códigos de barras"
        data-autofocus
        inputMode="numeric"
        aria-required="true"
        placeholder="Escaneá el código o escribilo"
        value={form.codigo}
        onValueChange={onChange("codigo")}
        codigos={codigos}
        onCodigosChange={onCodigosChange}
        error={errorCodigos}
        message={
          erroresApi.codigos ??
          (error("codigos")
            ? "Escaneá o escribí al menos un código de barras."
            : "Con el lector, escaneá cada código. Enter lo suma a la lista.")
        }
      />
      <TextField
        label="Nombre"
        maxLength={150}
        aria-required="true"
        value={form.nombre}
        onValueChange={onChange("nombre")}
        error={error("nombre")}
        message={error("nombre") ? "Escribí el nombre del producto." : undefined}
      />
      <FormSelect
        label="Categoría"
        aria-required="true"
        placeholder={form.categoria === ""}
        value={form.categoria}
        onValueChange={onChange("categoria")}
        error={error("categoria")}
        message={error("categoria") ? "Elegí la categoría." : undefined}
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

      <ProductPriceFields form={form} onChange={onChange} error={error} />
      <ProductLocationFields
        sector={form.sector}
        estante={form.estante}
        onSectorChange={onChange("sector")}
        onEstanteChange={onChange("estante")}
      />
    </>
  );
}
