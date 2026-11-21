import { useEffect, useEffectEvent } from "react";

// Llama a `onClose` al apretar Escape mientras `active` es true. Para paneles, diálogos o menús abiertos.
export function useCloseOnEscape(active: boolean, onClose: () => void): void {
  const close = useEffectEvent(onClose);

  useEffect(() => {
    if (!active) return undefined;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        close();
      }
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [active]);
}
