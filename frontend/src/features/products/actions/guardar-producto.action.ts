import type { CategoriaDTO } from "../models/CategoriaDTO";
import type { ProductoDTO } from "../models/ProductoDTO";
import type { ProductoGuardarDTO } from "../models/ProductoGuardarDTO";
import { productosService } from "../services/productos.service";
import type {
  CampoObligatorioProducto,
  EstadoAccionProducto,
  FormularioProducto,
} from "../types/productos.types";
import { formularioVacio, validarFormularioProducto } from "../utils/productos.utils";
import { errorDelServidor } from "../../../shared/lib/error-del-servidor";

export type EstadoGuardarProducto = EstadoAccionProducto<CampoObligatorioProducto>;

const mensajes: Record<CampoObligatorioProducto, string> = {
  codigos: "Escaneá o escribí al menos un código de barras.",
  nombre: "Escribí el nombre del producto.",
  categoria: "Elegí la categoría.",
  costo: "Escribí el costo en números, por ejemplo 21.000.",
  precio: "Escribí el precio en números, por ejemplo 30.000.",
  minimo: "Escribí un número entero, 0 o más.",
};

const campoDe: Partial<Record<keyof ProductoGuardarDTO, CampoObligatorioProducto>> = {
  codigosBarras: "codigos",
  nombre: "nombre",
  categoriaId: "categoria",
  costoUnitario: "costo",
  precioUnitario: "precio",
  stockMinimo: "minimo",
};

async function guardar(
  formData: FormData,
  categorias: CategoriaDTO[],
  enviar: (dto: ProductoGuardarDTO) => Promise<ProductoDTO>,
): Promise<EstadoGuardarProducto> {
  const form: FormularioProducto = {
    ...formularioVacio,
    ...(Object.fromEntries(formData) as Partial<FormularioProducto>),
  };
  const codigos = formData.getAll("codigosBarras") as string[];
  const { valido, datos } = validarFormularioProducto(form, codigos, categorias);

  if (!datos) {
    const fieldErrors: Partial<Record<CampoObligatorioProducto, string>> = {};
    for (const campo of Object.keys(mensajes) as CampoObligatorioProducto[]) {
      if (!valido[campo]) fieldErrors[campo] = mensajes[campo];
    }
    return { status: "error", fieldErrors };
  }

  try {
    return { status: "ok", producto: await enviar(datos) };
  } catch (error) {
    return errorDelServidor(error, campoDe);
  }
}

export const agregarProductoAction = (
  categorias: CategoriaDTO[],
  _prev: EstadoGuardarProducto,
  formData: FormData,
): Promise<EstadoGuardarProducto> =>
  guardar(formData, categorias, (dto) => productosService.crear(dto));

export const editarProductoAction = (
  id: number,
  categorias: CategoriaDTO[],
  _prev: EstadoGuardarProducto,
  formData: FormData,
): Promise<EstadoGuardarProducto> =>
  guardar(formData, categorias, (dto) => productosService.actualizar(id, dto));
