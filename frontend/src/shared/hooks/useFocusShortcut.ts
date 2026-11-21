import { useEffect, type RefObject } from "react";

const isTyping = (target: EventTarget | null): boolean =>
  target instanceof HTMLElement &&
  (target.isContentEditable || ["INPUT", "SELECT", "TEXTAREA"].includes(target.tagName));

// F2 enfoca el campo desde cualquier lado; "/" solo si no se está escribiendo en otro campo.
export const useFocusShortcut = (ref: RefObject<HTMLElement | null>, enabled = true): void => {
  useEffect(() => {
    if (!enabled) return undefined;

    const focusOnShortcut = (event: KeyboardEvent) => {
      if (event.key === "F2" || (event.key === "/" && !isTyping(event.target))) {
        event.preventDefault();
        ref.current?.focus();
      }
    };

    window.addEventListener("keydown", focusOnShortcut);
    return () => window.removeEventListener("keydown", focusOnShortcut);
  }, [ref, enabled]);
};
