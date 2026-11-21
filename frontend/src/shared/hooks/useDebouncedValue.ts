import { useEffect, useState } from "react";

// Devuelve el valor recién cuando deja de cambiar durante delayMs; con 0 lo devuelve al instante.
export function useDebouncedValue<T>(value: T, delayMs: number): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => setDebounced(value), delayMs);
    return () => window.clearTimeout(timeoutId);
  }, [value, delayMs]);

  return delayMs <= 0 ? value : debounced;
}
