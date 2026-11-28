import { beforeEach, describe, expect, it, vi } from "vitest";
import { errorDeApi } from "../../../shared/lib/http";
import { productosDeEjemplo } from "../services/productos.mock-data";
import { productosService } from "../services/productos.service";
import { darDeBajaAction } from "./dar-de-baja.action";

const [ryzen] = productosDeEjemplo;

function darDeBaja(motivo: string) {
  const formData = new FormData();
  formData.set("motivo", motivo);
  return darDeBajaAction(ryzen.id, { status: "idle" }, formData);
}

describe("darDeBajaAction", () => {
  const baja = vi.spyOn(productosService, "darDeBaja");

  beforeEach(() => {
    baja.mockReset();
    baja.mockResolvedValue({ ...ryzen, estado: "Inactivo", motivoBaja: "Discontinuado" });
  });

  it("da de baja con el motivo recortado y devuelve el producto inactivo", async () => {
    const resultado = await darDeBaja("  Discontinuado  ");

    expect(baja).toHaveBeenCalledWith(ryzen.id, "Discontinuado");
    expect(resultado).toMatchObject({ status: "ok", producto: { estado: "Inactivo" } });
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

    expect(await darDeBaja("Discontinuado")).toEqual({
      status: "error",
      fieldErrors: { motivo: "El motivo es obligatorio." },
    });
  });

  it("devuelve el detail de un producto que ya no existe", async () => {
    baja.mockRejectedValue(errorDeApi(404, { detail: "No existe el producto." }));

    expect(await darDeBaja("Discontinuado")).toEqual({
      status: "error",
      message: "No existe el producto.",
    });
  });
});
