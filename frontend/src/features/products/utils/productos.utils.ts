import { validarCodigo } from "../../../shared/utils/codigos";
import type { CategoriaDTO } from "../models/CategoriaDTO";
import type { ProductoDTO, UbicacionDTO } from "../models/ProductoDTO";
import type { ProductoGuardarDTO } from "../models/ProductoGuardarDTO";
import type {
  CampoObligatorioProducto,
  FiltroProductos,
  FiltrosProductos,
  FormularioProducto,
  GrupoFamiliaProductos,
} from "../types/productos.types";
import { tieneStockBajo } from "./stock.utils";

const formatoMonto = new Intl.NumberFormat("es-AR", { maximumFractionDigits: 2 });

const compararNombres = ([a]: [string, unknown], [b]: [string, unknown]) =>
  a.localeCompare(b, "es", { sensitivity: "base" });

export function formatearUbicacion(ubicacion: UbicacionDTO | null): string | null {
  return ubicacion && `${ubicacion.sector} · ${ubicacion.estante}`;
}

function coincideEstado(producto: ProductoDTO, estado: FiltroProductos): boolean {
  if (estado === "Stock bajo") return tieneStockBajo(producto);
  if (estado === "Inactivos") return producto.estado === "Inactivo";
  return true;
}

export function filtrarProductos(
  productos: readonly ProductoDTO[],
  { familia, estado }: FiltrosProductos,
): ProductoDTO[] {
  return productos.filter(
    (producto) => (!familia || producto.familia === familia) && coincideEstado(producto, estado),
  );
}

export function agruparPorFamilia(productos: readonly ProductoDTO[]): GrupoFamiliaProductos[] {
  const familias = new Map<string, Map<string, ProductoDTO[]>>();

  for (const producto of productos) {
    const categorias = familias.get(producto.familia) ?? new Map<string, ProductoDTO[]>();
    const lista = categorias.get(producto.categoria);
    if (lista) lista.push(producto);
    else categorias.set(producto.categoria, [producto]);
    familias.set(producto.familia, categorias);
  }

  return [...familias.entries()].sort(compararNombres).map(([nombre, categorias]) => ({
    nombre,
    cantidadProductos: [...categorias.values()].reduce((total, lista) => total + lista.length, 0),
    categorias: [...categorias.entries()].sort(compararNombres).map(([nombreCategoria, lista]) => ({
      nombre: nombreCategoria,
      productos: lista,
      cantidadStockBajo: lista.filter(tieneStockBajo).length,
    })),
  }));
}

export function agruparCategorias(categorias: readonly CategoriaDTO[]): [string, CategoriaDTO[]][] {
  const familias = new Map<string, CategoriaDTO[]>();
  const ordenadas = [...categorias].sort((a, b) =>
    a.nombre.localeCompare(b.nombre, "es", { sensitivity: "base" }),
  );
  for (const categoria of ordenadas) {
    familias.set(categoria.familia, [...(familias.get(categoria.familia) ?? []), categoria]);
  }
  return [...familias.entries()].sort(compararNombres);
}

export function coincideBusqueda(producto: ProductoDTO, busqueda: string): boolean {
  const texto = busqueda.trim().toLocaleLowerCase("es-AR");
  return (
    !texto ||
    producto.nombre.toLocaleLowerCase("es-AR").includes(texto) ||
    producto.codigosBarras.some((codigo) => codigo.toLocaleLowerCase("es-AR") === texto)
  );
}

export function parsearMonto(texto: string): number | null {
  // Acepta el formato local: "21.000" son veintiún mil y "21,5" veintiuno con cincuenta.
  const normalizado = texto.trim().replaceAll(".", "").replace(",", ".");
  const [entero, decimales = "0", ...resto] = normalizado.split(".");
  const esNumero = resto.length === 0 && /^\d+$/.test(entero) && /^\d+$/.test(decimales);

  return esNumero ? Number(normalizado) : null;
}

export function precioBajoCosto({ costo, precio }: Pick<FormularioProducto, "costo" | "precio">) {
  const costoNumerico = parsearMonto(costo);
  const precioNumerico = parsearMonto(precio);
  return costoNumerico !== null && precioNumerico !== null && precioNumerico < costoNumerico;
}

export const formularioVacio: FormularioProducto = {
  codigo: "",
  nombre: "",
  categoria: "",
  costo: "",
  precio: "",
  minimo: "",
  sector: "",
  estante: "1",
};

export function formularioDe(producto: ProductoDTO): FormularioProducto {
  const { ubicacion } = producto;
  return {
    codigo: "",
    nombre: producto.nombre,
    categoria: producto.categoria,
    costo: formatoMonto.format(producto.costoUnitario),
    precio: formatoMonto.format(producto.precioUnitario),
    minimo: String(producto.stockMinimo),
    sector: ubicacion?.sector.replace("Sector ", "") ?? "",
    estante: ubicacion?.estante.replace("Estante ", "") ?? "1",
  };
}

export function validarFormularioProducto(
  form: FormularioProducto,
  codigos: string[],
  categorias: CategoriaDTO[],
): { valido: Record<CampoObligatorioProducto, boolean>; datos: ProductoGuardarDTO | null } {
  // El código que quedó escrito sin Enter también cuenta, si es válido.
  const pendiente = form.codigo.trim();
  const pendienteInvalido = pendiente ? validarCodigo(pendiente, codigos) : null;
  const codigosFinales = pendiente && !pendienteInvalido ? [...codigos, pendiente] : codigos;

  const costo = parsearMonto(form.costo);
  const precio = parsearMonto(form.precio);
  const nombre = form.nombre.trim();
  const minimo = form.minimo.trim();
  const categoria = categorias.find(({ nombre }) => nombre === form.categoria);

  const valido = {
    codigos: codigosFinales.length > 0 && !pendienteInvalido,
    nombre: nombre !== "" && nombre.length <= 150,
    categoria: categoria !== undefined,
    costo: costo !== null,
    precio: precio !== null,
    minimo: /^\d+$/.test(minimo),
  };

  if (!Object.values(valido).every(Boolean) || !categoria || costo === null || precio === null) {
    return { valido, datos: null };
  }
  return {
    valido,
    datos: {
      nombre,
      categoriaId: categoria.id,
      codigosBarras: codigosFinales,
      costoUnitario: costo,
      precioUnitario: precio,
      stockMinimo: Number(minimo),
      ubicacion: form.sector
        ? { sector: `Sector ${form.sector}`, estante: `Estante ${form.estante}` }
        : null,
    },
  };
}
