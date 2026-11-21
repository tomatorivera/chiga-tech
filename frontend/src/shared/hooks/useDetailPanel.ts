import { useEffect, useRef, useState, type RefObject } from "react";

interface DetailPanelOptions<T> {
  autoSelected?: T;
  onClose?: () => void;
  fallbackFocus?: RefObject<HTMLElement | null>;
}

export interface DetailPanelState<T> {
  selectedId: number | null;
  shown: T | null;
  open: boolean;
  focusOnOpen: boolean;
  toggle: (item: T, trigger: HTMLElement) => void;
  close: () => void;
  clear: () => void;
}

// Selección y foco de un DetailPanel: qué elemento está abierto y a quién volver el foco al cerrarlo.
// Va en la página que lista los elementos; se le pasa el resultado a DetailPanel y a las filas.
export function useDetailPanel<T extends { id: number }>(
  items: T[],
  { autoSelected, onClose, fallbackFocus }: DetailPanelOptions<T> = {},
): DetailPanelState<T> {
  const [chosenId, setChosenId] = useState<number | null>(null);
  const [shown, setShown] = useState<T | null>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  const wasOpenRef = useRef(false);

  const chosen = chosenId === null ? undefined : items.find((item) => item.id === chosenId);
  if (chosenId !== null && !chosen) setChosenId(null);
  const selected = chosen ?? autoSelected;
  const open = selected !== undefined;
  if (selected !== undefined && selected !== shown) setShown(selected);

  useEffect(() => {
    if (open) {
      wasOpenRef.current = true;
    } else if (wasOpenRef.current) {
      wasOpenRef.current = false;
      const trigger = triggerRef.current?.isConnected ? triggerRef.current : fallbackFocus?.current;
      trigger?.focus();
    }
  }, [open, fallbackFocus]);

  const close = () => {
    if (autoSelected && selected?.id === autoSelected.id) onClose?.();
    setChosenId(null);
  };

  const clear = () => {
    triggerRef.current = null;
    setChosenId(null);
  };

  const toggle = (item: T, trigger: HTMLElement) => {
    if (selected?.id === item.id) {
      close();
    } else {
      triggerRef.current = trigger;
      setChosenId(item.id);
    }
  };

  return {
    selectedId: selected?.id ?? null,
    shown,
    open,
    focusOnOpen: chosen !== undefined,
    toggle,
    close,
    clear,
  };
}
