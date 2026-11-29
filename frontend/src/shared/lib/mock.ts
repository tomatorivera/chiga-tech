import { errorDeApi } from "./http";

export const esperarRespuesta = () =>
  new Promise<void>((resolve) => setTimeout(resolve, 300 + Math.random() * 300));

export const noEncontrado = (detail: string) => errorDeApi(404, { title: "Not Found", detail });

export const errorDeValidacion = (campo: string, mensaje: string) =>
  errorDeApi(400, {
    title: "One or more validation errors occurred.",
    errors: { [campo]: [mensaje] },
  });
