import { useCallback, useSyncExternalStore } from "react";

const hasMatchMedia = (): boolean => typeof window.matchMedia === "function";

// Dice si se cumple una media query y se actualiza al cambiar el tamaño de la ventana.
// Usalo solo cuando el ancho cambia el comportamiento (roles ARIA, foco, efectos); para estilos alcanza con Tailwind.
export const useMediaQuery = (query: string): boolean => {
  const subscribe = useCallback(
    (onChange: () => void) => {
      if (!hasMatchMedia()) {
        return () => undefined;
      }

      const mediaQuery = window.matchMedia(query);
      mediaQuery.addEventListener("change", onChange);

      return () => mediaQuery.removeEventListener("change", onChange);
    },
    [query],
  );

  return useSyncExternalStore(subscribe, () => hasMatchMedia() && window.matchMedia(query).matches);
};
