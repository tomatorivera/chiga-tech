import { useEffect, useRef, type ReactNode } from "react";
import { X } from "lucide-react";
import { useCloseOnEscape } from "../hooks/useCloseOnEscape";
import type { DetailPanelState } from "../hooks/useDetailPanel";
import { useFocusTrap } from "../hooks/useFocusTrap";
import { useIsolateBackground } from "../hooks/useIsolateBackground";
import { useMediaQuery } from "../hooks/useMediaQuery";
import { Button } from "./Button";

interface DetailPanelProps {
  id: string;
  panel: Pick<DetailPanelState<{ id: number }>, "shown" | "open" | "focusOnOpen" | "close">;
  title: ReactNode;
  context?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
}

// Uso en una página:
//
//     las filas llaman a panel.toggle(item, boton)
// 1.  const panel = useDetailPanel(itemsVisibles);
//
// 2.  <DetailPanel
//        id="detalle-x"
//        panel={panel}
//        title={panel.shown?.nombre}
//        actions={<Botones />}
//      >
//       {panel.shown && <Contenido item={panel.shown} />}
//     </DetailPanel>
//
// El `id` va también en el `controls` de cada RowTrigger.
export function DetailPanel({ id, panel, title, context, actions, children }: DetailPanelProps) {
  const { shown, open, focusOnOpen, close } = panel;
  const titleId = `${id}-titulo`;
  const panelRef = useRef<HTMLElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const isSheet = useMediaQuery("(max-width: 1099px)");
  const isModal = isSheet && focusOnOpen;

  useIsolateBackground(open && isModal, [panelRef, backdropRef]);
  useFocusTrap(panelRef, isModal);
  useCloseOnEscape(open, close);

  useEffect(() => {
    if (open && focusOnOpen) document.getElementById(titleId)?.focus();
  }, [open, focusOnOpen, titleId]);

  // En pantallas angostas, si el panel se abre sin robar el foco (p. ej. al escanear un código), la hoja tapa
  // la parte de abajo: se sube el campo que tiene el foco para que siga visible y se pueda seguir escribiendo.
  useEffect(() => {
    const active = document.activeElement;
    if (open && isSheet && !focusOnOpen && active instanceof HTMLInputElement) {
      active.scrollIntoView?.({ block: "start" });
    }
  }, [open, isSheet, focusOnOpen]);

  return (
    <>
      <div
        ref={backdropRef}
        aria-hidden="true"
        onClick={close}
        className={`fixed inset-0 z-14 hidden bg-brand/32 transition-opacity duration-240 ease-out motion-reduce:transition-none max-[1099px]:block ${
          open && isModal ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />
      <div
        className={`flex flex-none items-start justify-end self-stretch overflow-clip motion-reduce:[transition:none] max-[1099px]:w-0 max-[1099px]:overflow-visible ${
          open
            ? "visible w-106 [transition:width_560ms_var(--ease-settle),visibility_0s]"
            : "invisible w-0 [transition:width_420ms_var(--ease-settle),visibility_0s_linear_420ms]"
        }`}
      >
        <div
          aria-hidden="true"
          className={open && isSheet && !isModal ? "h-[88dvh] w-0" : "h-0 w-0"}
        />
        <section
          ref={panelRef}
          id={id}
          role={isModal ? "dialog" : "complementary"}
          aria-modal={isModal ? true : undefined}
          aria-labelledby={titleId}
          aria-hidden={!open}
          inert={!open}
          className={`scroll-thin relative flex w-100 min-w-0 flex-none flex-col overflow-y-auto rounded-2xl bg-surface motion-reduce:[transition:none] min-[1100px]:sticky min-[1100px]:top-4 min-[1100px]:max-h-[calc(100dvh-2rem)] max-[1099px]:fixed max-[1099px]:inset-x-0 max-[1099px]:bottom-0 max-[1099px]:z-15 max-[1099px]:max-h-[88dvh] max-[1099px]:w-auto min-[640px]:max-[1099px]:mx-auto min-[640px]:max-[1099px]:max-w-xl max-[1099px]:translate-x-0 max-[1099px]:rounded-b-none max-[1099px]:opacity-100 max-[1099px]:shadow-[0_56px_0_var(--color-surface),0_-8px_32px_rgb(23_59_50/0.18)] ${
            open
              ? "translate-x-0 opacity-100 [transition:opacity_260ms_ease-out_80ms,translate_620ms_var(--ease-spring)] max-[1099px]:translate-y-0 max-[1099px]:[transition:translate_600ms_var(--ease-spring)]"
              : "translate-x-8 opacity-0 [transition:opacity_160ms_ease-out,translate_420ms_var(--ease-settle)] max-[1099px]:translate-y-full max-[1099px]:[transition:translate_380ms_var(--ease-settle)]"
          }`}
        >
          {shown && (
            <div key={shown.id} className="flex min-h-full flex-col motion-safe:animate-swap">
              <div className="flex flex-col gap-5 p-6">
                {/* El botón de cerrar va junto al título, así es lo siguiente al tabular. */}
                <header className="flex items-start gap-3">
                  <hgroup className="flex min-w-0 flex-col gap-2">
                    {context && <p className="text-sm text-muted">{context}</p>}
                    <h2
                      id={titleId}
                      tabIndex={-1}
                      className="rounded-md font-display text-2xl leading-[1.2] font-semibold tracking-[-0.015em] text-balance focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
                    >
                      {title}
                    </h2>
                  </hgroup>
                  <Button
                    variant="ghost"
                    icon={X}
                    aria-label="Cerrar el panel"
                    title="Cerrar (Esc)"
                    onClick={close}
                    className="ml-auto flex-none"
                  />
                </header>
                {children}
              </div>
              {actions && (
                <footer className="sticky bottom-0 mt-auto flex items-center gap-2 border-t border-line bg-surface px-6 py-4 *:flex-1">
                  {actions}
                </footer>
              )}
            </div>
          )}
        </section>
      </div>
    </>
  );
}
