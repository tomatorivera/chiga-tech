import { beforeEach, describe, expect, it, vi } from "vitest";
import { errorDeApi } from "../../../shared/lib/http";
import { clientesDeEjemplo } from "../services/clientes.mock-data";
import { clientesService } from "../services/clientes.service";
import { darDeBajaAction } from "./dar-de-baja.action";

const [, , , juan] = clientesDeEjemplo;

function darDeBaja(motivo: string) {
  const formData = new FormData();
  formData.set("motivo", motivo);
  return darDeBajaAction(juan.id, { status: "idle" }, formData);
}

describe("darDeBajaAction", () => {
  const baja = vi.spyOn(clientesService, "darDeBaja");

  beforeEach(() => {
    baja.mockReset();
    baja.mockResolvedValue({ ...juan, estado: "Inactivo", motivoBaja: "Se mudó" });
  });

  it("da de baja con el motivo recortado y devuelve el cliente deshabilitado", async () => {
    const resultado = await darDeBaja("  Se mudó  ");

    expect(baja).toHaveBeenCalledWith(juan.id, "Se mudó");
    expect(resultado).toMatchObject({ status: "ok", cliente: { estado: "Inactivo" } });
  });

  it.each([
    ["vacío", "   "],
    ["de más de 500 caracteres", "a".repeat(501)],
  ])("rechaza sin llamar al servicio un motivo %s", async (_caso, motivo) => {
    expect(await darDeBaja(motivo)).toEqual({
      status: "error",
      fieldErrors: { motivo: "Escribí el motivo de la baja." },
    });
    expect(baja).not.toHaveBeenCalled();
  });

  it("lleva al motivo el error del servidor", async () => {
    baja.mockRejectedValue(errorDeApi(400, { errors: { motivo: ["El motivo es obligatorio."] } }));

    expect(await darDeBaja("Se mudó")).toEqual({
      status: "error",
      fieldErrors: { motivo: "El motivo es obligatorio." },
    });
  });

  it("devuelve el detail de un cliente que no se puede dar de baja", async () => {
    baja.mockRejectedValue(
      errorDeApi(400, { detail: "Consumidor Final no se puede dar de baja." }),
    );

    expect(await darDeBaja("Se mudó")).toEqual({
      status: "error",
      message: "Consumidor Final no se puede dar de baja.",
    });
  });
});
