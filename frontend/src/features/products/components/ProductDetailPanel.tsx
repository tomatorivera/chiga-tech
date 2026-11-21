import { useEffect, useRef, type ReactNode, type RefObject } from "react";
import {
  ArrowUpDown,
  Ban,
  Barcode,
  MapPin,
  Pencil,
  RotateCcw,
  TriangleAlert,
  X,
} from "lucide-react";
import { useIsolateBackground } from "../../../shared/hooks/useIsolateBackground";
import { useMediaQuery } from "../../../shared/hooks/useMediaQuery";
import type { ProductoDTO } from "../models/ProductoDTO";
import { formatoPrecio, obtenerEstadoStock } from "../utils/productos.utils";
import { presentarStock } from "./stockPresentation";

interface ProductDetailPanelProps {
  producto: ProductoDTO | null;
  abierto: boolean;
  enfocarAlAbrir: boolean;
  onClose: () => void;
}

const ENFOCABLES = "button:not([disabled]), a[href], input, select, textarea";

const botonBaseClassName =
  "inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-lg px-3.5 font-semibold whitespace-nowrap transition-[background-color,border-color,box-shadow] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:cursor-not-allowed disabled:opacity-55";
const botonSecundarioClassName = `${botonBaseClassName} border border-line bg-surface text-ink-soft enabled:hover:border-line-strong enabled:hover:bg-canvas`;

function unidades(cantidad: number): string {
  return cantidad === 1 ? "1 unidad" : `${cantidad} unidades`;
}

function describirStock(stock: number): string {
  if (stock === -1) return "Falta 1 unidad";
  if (stock < 0) return `Faltan ${unidades(-stock)}`;
  if (stock === 0) return "Sin stock";
  return unidades(stock);
}

function describirAlerta(producto: ProductoDTO): { titulo: string; texto: string } {
  const { stockActual, stockMinimo } = producto;
  const minimo = `el mínimo es ${unidades(stockMinimo)}.`;
  const estado = obtenerEstadoStock(stockActual, stockMinimo);

  if (estado === "negativo") {
    return {
      titulo: "Stock negativo",
      texto:
        stockActual === -1
          ? "Se vendió 1 unidad más de las que había."
          : `Se vendieron ${unidades(-stockActual)} más de las que había.`,
    };
  }
  if (estado === "sinStock")
    return { titulo: "Sin stock", texto: `No quedan unidades y ${minimo}` };

  return {
    titulo: "Stock bajo",
    texto: `${stockActual === 1 ? "Queda 1 unidad" : `Quedan ${unidades(stockActual)}`} y ${minimo}`,
  };
}

function Aviso({
  tono,
  icono,
  titulo,
  children,
}: {
  tono: "danger" | "warning";
  icono: "ban" | "alert";
  titulo: string;
  children: ReactNode;
}) {
  const Icono = icono === "ban" ? Ban : TriangleAlert;
  const colores =
    tono === "danger" ? "bg-danger-surface text-danger-ink" : "bg-warning-surface text-warning-ink";
  const circulo = tono === "danger" ? "bg-danger-ink" : "bg-warning-ink";

  return (
    <div role="note" className={`flex gap-3.5 rounded-xl p-4 ${colores}`}>
      <span
        aria-hidden="true"
        className={`inline-flex size-10 flex-none items-center justify-center rounded-full text-white ${circulo}`}
      >
        <Icono size={20} strokeWidth={2.2} />
      </span>
      <span className="flex flex-col gap-0.5">
        <strong className="font-bold">{titulo}</strong>
        {children}
      </span>
    </div>
  );
}

function DetalleProducto({
  producto,
  tituloRef,
  onClose,
}: {
  producto: ProductoDTO;
  tituloRef: RefObject<HTMLHeadingElement | null>;
  onClose: () => void;
}) {
  const inactivo = producto.estado === "Inactivo";
  const { alerta, agotado, colorClassName } = presentarStock(producto);
  const textoAlerta = alerta ? describirAlerta(producto) : null;

  return (
    <>
      <div className="flex flex-col gap-5 p-6">
        <div className="flex items-start gap-3">
          <div className="flex min-w-0 flex-col gap-2">
            <p className="text-sm text-muted">
              {producto.familia} / {producto.categoria}
            </p>
            <h2
              ref={tituloRef}
              id="detalle-producto-titulo"
              tabIndex={-1}
              className="rounded-md font-display text-2xl leading-[1.2] font-semibold tracking-[-0.015em] text-balance focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
            >
              {producto.nombre}
            </h2>
          </div>
          <button
            type="button"
            aria-label="Cerrar el panel"
            title="Cerrar (Esc)"
            onClick={onClose}
            className="ml-auto inline-flex size-11 flex-none cursor-pointer items-center justify-center rounded-lg text-ink-soft transition-colors hover:bg-surface-sunken focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>

        {inactivo && (
          <Aviso tono="danger" icono="ban" titulo="Producto inactivo">
            {producto.motivoBaja && <span>Motivo de baja: {producto.motivoBaja}</span>}
            <span className="text-sm text-ink-soft">
              Para venderlo hace falta el código de un supervisor.
            </span>
          </Aviso>
        )}
        {textoAlerta && (
          <Aviso tono={agotado ? "danger" : "warning"} icono="alert" titulo={textoAlerta.titulo}>
            <span className="text-ink-soft">{textoAlerta.texto}</span>
          </Aviso>
        )}

        <div className="flex flex-col gap-3">
          <div className="flex flex-col gap-1 rounded-xl bg-canvas p-4">
            <span className="text-sm font-semibold text-ink-soft">Precio unitario sin IVA</span>
            <span className="font-display text-[28px] leading-[1.2] font-semibold tracking-[-0.01em]">
              {formatoPrecio(producto.precioUnitario)}
            </span>
          </div>
          <div className="flex flex-col gap-3 rounded-xl bg-canvas p-4">
            <div className="flex flex-col gap-1">
              <span className="text-sm font-semibold text-ink-soft">Stock actual</span>
              <span
                className={`inline-flex items-center gap-2 font-display text-[28px] leading-[1.2] font-semibold tracking-[-0.01em] ${colorClassName}`}
              >
                {alerta && <TriangleAlert size={22} strokeWidth={2.2} aria-hidden="true" />}
                {describirStock(producto.stockActual)}
              </span>
              <span className="text-sm text-ink-soft">
                Stock mínimo: {unidades(producto.stockMinimo)}
              </span>
            </div>
            <button
              type="button"
              disabled
              className={`${botonSecundarioClassName} self-start px-3.5`}
            >
              <ArrowUpDown size={16} aria-hidden="true" />
              Ajustar stock
            </button>
          </div>
        </div>

        <dl className="flex flex-col gap-4">
          <div className="flex items-start gap-3">
            <span
              aria-hidden="true"
              className="inline-flex size-9 flex-none items-center justify-center rounded-lg bg-canvas text-ink-soft"
            >
              <MapPin size={18} />
            </span>
            <div className="flex flex-col gap-0.5">
              <dt className="text-sm font-semibold text-ink-soft">Ubicación en el depósito</dt>
              <dd className={producto.ubicacion && !inactivo ? "text-ink" : "text-muted"}>
                {producto.ubicacion
                  ? `${producto.ubicacion.sector} · ${producto.ubicacion.estante}`
                  : "Sin ubicación cargada"}
              </dd>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <span
              aria-hidden="true"
              className="inline-flex size-9 flex-none items-center justify-center rounded-lg bg-canvas text-ink-soft"
            >
              <Barcode size={18} />
            </span>
            <div className="flex min-w-0 flex-col gap-1.5">
              <dt className="text-sm font-semibold text-ink-soft">
                Tiene{" "}
                {producto.codigosBarras.length === 1
                  ? "1 código de barras"
                  : `${producto.codigosBarras.length} códigos de barras`}
              </dt>
              <dd>
                <ul className="flex flex-wrap gap-2">
                  {producto.codigosBarras.map((codigo) => (
                    <li
                      key={codigo}
                      className="rounded-lg bg-canvas px-2.5 py-1 font-mono text-[15px]"
                    >
                      {codigo}
                    </li>
                  ))}
                </ul>
              </dd>
            </div>
          </div>
        </dl>
      </div>

      <div className="sticky bottom-0 mt-auto flex items-center gap-2 border-t border-line bg-surface px-6 py-4">
        {inactivo ? (
          <button type="button" disabled className={`${botonSecundarioClassName} flex-1`}>
            <RotateCcw size={18} aria-hidden="true" />
            Reactivar
          </button>
        ) : (
          <button
            type="button"
            disabled
            className={`${botonBaseClassName} flex-1 border border-line bg-surface text-danger-ink enabled:hover:border-danger-line enabled:hover:bg-danger-surface`}
          >
            <Ban size={18} aria-hidden="true" />
            Dar de baja
          </button>
        )}
        <button
          type="button"
          disabled
          className={`${botonBaseClassName} flex-1 bg-primary px-4.5 text-white shadow-action enabled:hover:bg-primary-hover enabled:hover:shadow-action-hover`}
        >
          <Pencil size={18} aria-hidden="true" />
          Editar producto
        </button>
      </div>
    </>
  );
}

export function ProductDetailPanel({
  producto,
  abierto,
  enfocarAlAbrir,
  onClose,
}: ProductDetailPanelProps) {
  const tituloRef = useRef<HTMLHeadingElement>(null);
  const panelRef = useRef<HTMLElement>(null);
  const fondoRef = useRef<HTMLDivElement>(null);
  const esHoja = useMediaQuery("(max-width: 1099px)");
  // Abierto desde el escáner, ni se aísla el fondo ni se mueve el foco: la búsqueda lo conserva para la próxima lectura.
  const esModal = esHoja && enfocarAlAbrir;

  useIsolateBackground(abierto && esModal, [panelRef, fondoRef]);

  useEffect(() => {
    if (abierto && enfocarAlAbrir) tituloRef.current?.focus();
  }, [abierto, enfocarAlAbrir]);

  // La hoja sin modal reserva su alto al final de la página para poder subir la búsqueda por encima de ella.
  useEffect(() => {
    const activo = document.activeElement;
    if (abierto && esHoja && !enfocarAlAbrir && activo instanceof HTMLInputElement) {
      activo.scrollIntoView?.({ block: "start" });
    }
  }, [abierto, esHoja, enfocarAlAbrir]);

  useEffect(() => {
    const panel = panelRef.current;
    if (!panel || !esModal) return undefined;

    const mantenerFocoEnLaHoja = (event: globalThis.KeyboardEvent) => {
      if (event.key !== "Tab") return;
      const enfocables = [...panel.querySelectorAll<HTMLElement>(ENFOCABLES)];
      const indice = enfocables.findIndex((elemento) => elemento === document.activeElement);
      if (event.shiftKey && indice <= 0) {
        event.preventDefault();
        enfocables.at(-1)?.focus();
      } else if (!event.shiftKey && indice === enfocables.length - 1) {
        event.preventDefault();
        enfocables.at(0)?.focus();
      }
    };

    panel.addEventListener("keydown", mantenerFocoEnLaHoja);
    return () => panel.removeEventListener("keydown", mantenerFocoEnLaHoja);
  }, [esModal]);

  return (
    <>
      <div
        ref={fondoRef}
        aria-hidden="true"
        onClick={onClose}
        className={`fixed inset-0 z-14 hidden bg-brand/32 transition-opacity duration-240 ease-out motion-reduce:transition-none max-[1099px]:block ${
          abierto && esModal ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />
      <div
        className={`flex flex-none items-start justify-end self-stretch overflow-clip motion-reduce:[transition:none] max-[1099px]:w-0 max-[1099px]:overflow-visible ${
          abierto
            ? "visible w-106 [transition:width_560ms_var(--ease-settle),visibility_0s]"
            : "invisible w-0 [transition:width_420ms_var(--ease-settle),visibility_0s_linear_420ms]"
        }`}
      >
        <div
          aria-hidden="true"
          className={abierto && esHoja && !esModal ? "h-[88dvh] w-0" : "h-0 w-0"}
        />
        <section
          ref={panelRef}
          id="detalle-producto"
          role={esModal ? "dialog" : "complementary"}
          aria-modal={esModal ? true : undefined}
          aria-label={producto ? undefined : "Detalle del producto"}
          aria-labelledby={producto ? "detalle-producto-titulo" : undefined}
          aria-hidden={!abierto}
          inert={!abierto}
          className={`scroll-thin relative flex w-100 min-w-0 flex-none flex-col overflow-y-auto rounded-2xl bg-surface motion-reduce:[transition:none] min-[1100px]:sticky min-[1100px]:top-4 min-[1100px]:max-h-[calc(100dvh-2rem)] max-[1099px]:fixed max-[1099px]:inset-x-0 max-[1099px]:bottom-0 max-[1099px]:z-15 max-[1099px]:max-h-[88dvh] max-[1099px]:w-auto min-[640px]:max-[1099px]:mx-auto min-[640px]:max-[1099px]:max-w-xl max-[1099px]:translate-x-0 max-[1099px]:rounded-b-none max-[1099px]:opacity-100 max-[1099px]:shadow-[0_56px_0_var(--color-surface),0_-8px_32px_rgb(23_59_50/0.18)] ${
            abierto
              ? "translate-x-0 opacity-100 [transition:opacity_260ms_ease-out_80ms,translate_620ms_var(--ease-spring)] max-[1099px]:translate-y-0 max-[1099px]:[transition:translate_600ms_var(--ease-spring)]"
              : "translate-x-8 opacity-0 [transition:opacity_160ms_ease-out,translate_420ms_var(--ease-settle)] max-[1099px]:translate-y-full max-[1099px]:[transition:translate_380ms_var(--ease-settle)]"
          }`}
        >
          {producto && (
            <div key={producto.id} className="flex min-h-full flex-col motion-safe:animate-swap">
              <DetalleProducto producto={producto} tituloRef={tituloRef} onClose={onClose} />
            </div>
          )}
        </section>
      </div>
    </>
  );
}
