import { useEffect, useId, useRef, type ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

interface DialogProps {
  title: string;
  description?: ReactNode;
  icon: LucideIcon;
  danger?: boolean;
  // Id de la pregunta que nombra la confirmación: con él, el pie pasa a ser un alertdialog.
  confirmationLabelId?: string;
  onClose: () => void;
  onSubmit: (formData: FormData) => void;
  footer: ReactNode;
  children: ReactNode;
}

// Se monta para abrirlo y se desmonta para cerrarlo. Esc llama a `onClose` (quien lo usa decide si
// pregunta antes); el fondo no lo cierra. El foco inicial va al elemento con `data-autofocus`.
export function Dialog({
  title,
  description,
  icon: Icon,
  danger = false,
  confirmationLabelId,
  onClose,
  onSubmit,
  footer,
  children,
}: DialogProps) {
  const id = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    const opener = document.activeElement;
    if (dialog && !dialog.open) dialog.showModal();
    dialog?.querySelector<HTMLElement>("[data-autofocus]")?.focus();
    return () => {
      if (opener instanceof HTMLElement) opener.focus();
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      role={danger ? "alertdialog" : undefined}
      aria-modal="true"
      aria-labelledby={`${id}-titulo`}
      aria-describedby={description ? `${id}-descripcion` : undefined}
      onCancel={(event) => event.preventDefault()}
      onKeyDown={(event) => {
        if (event.key !== "Escape") return;
        event.preventDefault();
        event.stopPropagation();
        onClose();
      }}
      className="scroll-thin m-auto max-h-[calc(100dvh-2rem)] w-140 max-w-[calc(100%-2rem)] overflow-y-auto rounded-2xl bg-surface p-0 text-ink shadow-[0_12px_32px_rgb(23_59_50/0.16)] backdrop:bg-brand/32 motion-safe:animate-enter motion-safe:backdrop:animate-fade"
    >
      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          onSubmit(new FormData(event.currentTarget));
        }}
      >
        <div className="flex flex-col gap-5 p-6 max-[639px]:p-5">
          <header className={`flex gap-4 ${danger ? "items-start" : "items-center"}`}>
            <span
              aria-hidden="true"
              className={`inline-flex size-11 flex-none items-center justify-center ${
                danger
                  ? "rounded-full bg-danger-surface text-danger-ink"
                  : "rounded-xl bg-brand text-accent"
              }`}
            >
              <Icon size={22} strokeWidth={danger ? 2.2 : 2} />
            </span>
            <hgroup className="flex min-w-0 flex-col gap-1">
              <h2
                id={`${id}-titulo`}
                className="font-display text-[22px] leading-[1.2] font-semibold tracking-[-0.015em] text-balance"
              >
                {title}
              </h2>
              {description && (
                <p id={`${id}-descripcion`} className="text-ink-soft">
                  {description}
                </p>
              )}
            </hgroup>
          </header>
          {children}
        </div>
        <footer
          role={confirmationLabelId ? "alertdialog" : undefined}
          aria-labelledby={confirmationLabelId}
          className={`sticky bottom-0 flex flex-wrap gap-2 px-6 py-3.5 max-[639px]:px-5 max-[639px]:*:flex-1 ${
            confirmationLabelId
              ? "items-center gap-y-2.5 bg-warning-surface"
              : "justify-end bg-canvas"
          }`}
        >
          {footer}
        </footer>
      </form>
    </dialog>
  );
}
