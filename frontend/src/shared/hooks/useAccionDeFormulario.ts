import { startTransition, useActionState } from "react";

type Accion<TEstado> = (prev: TEstado, formData: FormData) => Promise<TEstado>;

// useActionState con lo que hace la pantalla tras guardar, para que el envío siga ocupado hasta que
// termine. `enviar` ignora los envíos mientras hay uno en curso.
export function useAccionDeFormulario<TEstado extends { status: string }>(
  accion: Accion<TEstado>,
  inicial: TEstado,
  onExito: (ok: Extract<TEstado, { status: "ok" }>) => Promise<void>,
) {
  // El estado va dentro de un objeto porque TypeScript no resuelve Awaited<TEstado> con un genérico.
  const [{ estado }, despachar, guardando] = useActionState(
    async (prev: { estado: TEstado }, formData: FormData) => {
      const resultado = await accion(prev.estado, formData);
      if (resultado.status === "ok") await onExito(resultado as Extract<TEstado, { status: "ok" }>);
      return { estado: resultado };
    },
    { estado: inicial },
  );

  return {
    estado,
    guardando,
    enviar: (formData: FormData) => {
      if (!guardando) startTransition(() => despachar(formData));
    },
  };
}
