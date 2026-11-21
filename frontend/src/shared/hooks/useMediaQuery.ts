import { useCallback, useSyncExternalStore } from "react";

const hasMatchMedia = (): boolean => typeof window.matchMedia === "function";

export const useMediaQuery = (query: string): boolean => {
  const subscribe = useCallback(
    (onChange: () => void) => {
      if (!hasMatchMedia()) return () => undefined;
      const mediaQuery = window.matchMedia(query);
      mediaQuery.addEventListener("change", onChange);
      return () => mediaQuery.removeEventListener("change", onChange);
    },
    [query],
  );

  return useSyncExternalStore(subscribe, () => hasMatchMedia() && window.matchMedia(query).matches);
};
