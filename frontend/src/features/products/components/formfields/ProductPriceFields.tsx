import { TextField } from "../../../../shared/components/form/TextField";
import { Notice } from "../../../../shared/components/Notice";
import type { FormularioProducto } from "../../types/productos.types";
import { precioBajoCosto } from "../../utils/productos.utils";

type CampoPrecio = "costo" | "precio" | "minimo";

interface ProductPriceFieldsProps {
  form: Pick<FormularioProducto, CampoPrecio>;
  onChange: (campo: CampoPrecio) => (valor: string) => void;
  error: (campo: CampoPrecio) => boolean;
}

export function ProductPriceFields({ form, onChange, error }: ProductPriceFieldsProps) {
  return (
    <div className="@container flex flex-col gap-3">
      <div className="grid grid-cols-1 gap-3 @md:grid-cols-2">
        <TextField
          label="Costo unitario"
          inputMode="decimal"
          aria-required="true"
          align="right"
          leading="$"
          value={form.costo}
          onValueChange={onChange("costo")}
          error={error("costo")}
          message={
            error("costo")
              ? "Escribí el costo en números, por ejemplo 21.000."
              : "Lo que costó el producto del proveedor en su última compra."
          }
        />
        <TextField
          label="Precio sin IVA"
          inputMode="decimal"
          aria-required="true"
          align="right"
          leading="$"
          value={form.precio}
          onValueChange={onChange("precio")}
          error={error("precio")}
          message={
            error("precio")
              ? "Escribí el precio en números, por ejemplo 30.000."
              : "Al vender se le suma el 21% de IVA al precio."
          }
        />
        <TextField
          label="Stock mínimo"
          inputMode="numeric"
          aria-required="true"
          align="right"
          trailing="u."
          value={form.minimo}
          onValueChange={onChange("minimo")}
          error={error("minimo")}
          message={
            error("minimo")
              ? "Escribí un número entero, 0 o más."
              : "Con esto o menos, avisa stock bajo."
          }
        />
      </div>
      {precioBajoCosto(form) && (
        <Notice tone="warning">
          El precio queda por debajo del costo: vas a vender con pérdida.
        </Notice>
      )}
    </div>
  );
}
