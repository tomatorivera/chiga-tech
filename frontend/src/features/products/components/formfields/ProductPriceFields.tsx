import { TextField } from "../../../../shared/components/form/TextField";
import { Notice } from "../../../../shared/components/Notice";
import type { FormularioProducto } from "../../types/productos.types";
import { precioBajoCosto } from "../../utils/productos.utils";

type CampoPrecio = "costo" | "precio" | "minimo";

interface ProductPriceFieldsProps {
  form: Pick<FormularioProducto, CampoPrecio>;
  onChange: (campo: CampoPrecio) => (valor: string) => void;
  errores: Partial<Record<CampoPrecio, string>>;
}

export function ProductPriceFields({ form, onChange, errores }: ProductPriceFieldsProps) {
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
          name="costo"
          onValueChange={onChange("costo")}
          error={errores.costo !== undefined}
          message={errores.costo ?? "Lo que costó el producto del proveedor en su última compra."}
        />
        <TextField
          label="Precio sin IVA"
          inputMode="decimal"
          aria-required="true"
          align="right"
          leading="$"
          value={form.precio}
          name="precio"
          onValueChange={onChange("precio")}
          error={errores.precio !== undefined}
          message={errores.precio ?? "Al vender se le suma el 21% de IVA al precio."}
        />
        <TextField
          label="Stock mínimo"
          inputMode="numeric"
          aria-required="true"
          align="right"
          trailing="u."
          value={form.minimo}
          name="minimo"
          onValueChange={onChange("minimo")}
          error={errores.minimo !== undefined}
          message={errores.minimo ?? "Con esto o menos, avisa stock bajo."}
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
