import { useState } from "react";
import type { ProductoDTO } from "../models/ProductoDTO";
import { agruparPorFamilia } from "../utils/productos.utils";
import { CategoryGroup } from "./CategoryGroup";
import { FamilySection } from "./FamilySection";

interface ProductsTableProps {
  respuesta: ProductoDTO[];
  productos: ProductoDTO[];
  visibles: ProductoDTO[];
  filtrando: boolean;
  seleccionadoId: number | null;
  onSelect: (producto: ProductoDTO, activador: HTMLButtonElement) => void;
}

export function ProductsTable({
  respuesta,
  productos,
  visibles,
  filtrando,
  seleccionadoId,
  onSelect,
}: ProductsTableProps) {
  // Lo que el usuario plegó o desplegó a mano vale hasta que el servidor devuelve otros resultados.
  const [manuales, setManuales] = useState<{
    respuesta: ProductoDTO[];
    abiertas: Record<string, boolean>;
  }>({ respuesta, abiertas: {} });

  const abiertas = manuales.respuesta === respuesta ? manuales.abiertas : {};
  const completas = new Map(agruparPorFamilia(productos).map((grupo) => [grupo.nombre, grupo]));

  const alternar = (clave: string, abierta: boolean) =>
    setManuales({ respuesta, abiertas: { ...abiertas, [clave]: abierta } });

  return agruparPorFamilia(visibles).map((familia, indiceFamilia) => {
    const tituloId = `familia-${indiceFamilia}`;

    return (
      <FamilySection
        key={familia.nombre}
        tituloId={tituloId}
        familia={familia}
        completa={completas.get(familia.nombre) ?? familia}
        filtrando={filtrando}
      >
        {familia.categorias.map((categoria, indice) => {
          const clave = `${familia.nombre}/${categoria.nombre}`;
          const abierta =
            abiertas[clave] ??
            (filtrando ||
              indice === 0 ||
              categoria.productos.some((producto) => producto.id === seleccionadoId));

          return (
            <CategoryGroup
              key={clave}
              id={`categoria-${indiceFamilia}-${indice}`}
              familiaTituloId={tituloId}
              categoria={categoria}
              abierta={abierta}
              onToggle={() => alternar(clave, !abierta)}
              seleccionadoId={seleccionadoId}
              onSelect={onSelect}
            />
          );
        })}
      </FamilySection>
    );
  });
}
