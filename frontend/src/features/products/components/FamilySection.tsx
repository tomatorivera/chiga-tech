import type { ReactNode } from "react";
import { Layers } from "lucide-react";
import { plural } from "../../../shared/utils/format";
import type { GrupoFamiliaProductos } from "../types/productos.types";

interface FamilySectionProps {
  tituloId: string;
  familia: GrupoFamiliaProductos;
  completa: GrupoFamiliaProductos;
  filtrando: boolean;
  children: ReactNode;
}

export function FamilySection({
  tituloId,
  familia,
  completa,
  filtrando,
  children,
}: FamilySectionProps) {
  return (
    <section
      aria-labelledby={tituloId}
      className="grid grid-cols-[56px_minmax(0,1fr)] gap-x-6 gap-y-6 max-[639px]:grid-cols-[40px_minmax(0,1fr)] max-[639px]:gap-x-3 max-[639px]:gap-y-3"
    >
      <span
        aria-hidden="true"
        className="inline-flex size-14 items-center justify-center rounded-2xl bg-accent text-brand max-[639px]:size-10 max-[639px]:rounded-xl"
      >
        <Layers size={26} strokeWidth={1.8} className="max-[639px]:size-5" />
      </span>
      <hgroup className="flex flex-col gap-1 self-center">
        <h2
          id={tituloId}
          className="font-display text-[30px] leading-[1.1] font-bold tracking-tight max-[639px]:text-2xl"
        >
          {familia.nombre}
        </h2>
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-base text-muted tabular-nums">
          <span>
            {plural(completa.cantidadProductos, "producto", "productos")} en{" "}
            {plural(completa.categorias.length, "categoría", "categorías")}
          </span>
          {filtrando && (
            <span className="rounded-full bg-accent-soft px-3 py-0.75 text-sm font-semibold text-brand motion-safe:animate-enter">
              Mostrando{" "}
              {plural(familia.cantidadProductos, "producto filtrado", "productos filtrados")}
            </span>
          )}
        </p>
      </hgroup>

      <ul className="col-span-full flex flex-col gap-3">{children}</ul>
    </section>
  );
}
