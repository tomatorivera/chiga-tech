import { useState } from "react";

interface Sesion {
  id: number;
  salidaPendiente: (() => void) | null;
}

// Sesión de edición del elemento abierto en un panel. Vale solo para ese elemento: si el panel
// pasa a otro, `editando` es false. `salir` pide confirmación únicamente si hay cambios sin guardar.
export function useSesionEdicion(item: { id: number } | null, hayCambios: boolean) {
  const [estado, setEstado] = useState<Sesion | null>(null);
  const sesion = item && estado?.id === item.id ? estado : null;
  const conCambios = sesion !== null && hayCambios;

  const cancelar = () => setEstado(null);

  return {
    editando: sesion !== null,
    hayCambios: conCambios,
    descartando: sesion?.salidaPendiente != null,
    empezar: () => {
      if (item) setEstado({ id: item.id, salidaPendiente: null });
    },
    cancelar,
    salir: (accion: () => void = () => undefined) => {
      if (sesion && conCambios) {
        setEstado({ ...sesion, salidaPendiente: accion });
      } else {
        cancelar();
        accion();
      }
    },
    descartar: () => {
      const accion = sesion?.salidaPendiente;
      cancelar();
      accion?.();
    },
    seguirEditando: () => {
      if (sesion) setEstado({ ...sesion, salidaPendiente: null });
    },
  };
}
