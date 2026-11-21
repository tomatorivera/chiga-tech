import { useEffect, type RefObject } from "react";

const FOCUSABLE = "button:not([disabled]), a[href], input, select, textarea";

// Mientras `active` es true, Tab y Shift+Tab ciclan dentro de `ref` sin salir. Para diálogos modales.
export const useFocusTrap = (ref: RefObject<HTMLElement | null>, active: boolean): void => {
  useEffect(() => {
    const container = ref.current;
    if (!container || !active) return undefined;

    const keepFocusInside = (event: KeyboardEvent) => {
      if (event.key !== "Tab") return;
      const focusables = [...container.querySelectorAll<HTMLElement>(FOCUSABLE)];
      const index = focusables.findIndex((element) => element === document.activeElement);
      if (event.shiftKey && index <= 0) {
        event.preventDefault();
        focusables.at(-1)?.focus();
      } else if (!event.shiftKey && index === focusables.length - 1) {
        event.preventDefault();
        focusables.at(0)?.focus();
      }
    };

    container.addEventListener("keydown", keepFocusInside);
    return () => container.removeEventListener("keydown", keepFocusInside);
  }, [ref, active]);
};
