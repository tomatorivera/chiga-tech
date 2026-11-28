import { beforeEach, describe, expect, it, vi } from "vitest";
import { errorDeApi } from "../../../shared/lib/http";
import { productosDeEjemplo } from "../services/productos.mock-data";
import { productosService } from "../services/productos.service";
import { ajustarStockAction } from "./ajustar-stock.action";

const radeon = productosDeEjemplo[3];

function formulario(campos: Record<string, string>) {
  const formData = new FormData();
  const base = { tipo: "Ingreso", sentido: "Restar", cantidad: "5", motivo: "Remito 12" };
  for (const [campo, valor] of Object.entries({ ...base, ...campos })) formData.set(campo, valor);
  return formData;
}

const ajustar = (campos: Record<string, string> = {}) =>
  ajustarStockAction(radeon.id, { status: "idle" }, formulario(campos));

describe("ajustarStockAction", () => {
  const registrar = vi.spyOn(productosService, "registrarMovimiento");

  beforeEach(() => {
    registrar.mockReset();
    registrar.mockResolvedValue(radeon);
  });

  it("registra un ingreso con su proveedor y devuelve el producto actualizado", async () => {
    const resultado = await ajustar({ proveedor: "1" });

    expect(registrar).toHaveBeenCalledWith(radeon.id, {
      tipo: "Ingreso",
      cantidad: 5,
      proveedorId: 1,
      motivo: "Remito 12",
    });
    expect(resultado).toEqual({ status: "ok", producto: radeon });
  });

  it.each([
    ["Restar", -3],
    ["Sumar", 3],
  ])("en un ajuste, %s define el signo de la cantidad", async (sentido, cantidad) => {
    await ajustar({ tipo: "Ajuste", sentido, cantidad: "3" });

    expect(registrar).toHaveBeenCalledWith(radeon.id, {
      tipo: "Ajuste",
      cantidad,
      proveedorId: null,
      motivo: "Remito 12",
    });
  });

  it.each(["", "0", "1,5", "-2"])(
    "rechaza sin llamar al servicio la cantidad «%s»",
    async (cantidad) => {
      expect(await ajustar({ cantidad })).toEqual({
        status: "error",
        fieldErrors: { cantidad: "Escribí un número entero mayor que cero." },
      });
      expect(registrar).not.toHaveBeenCalled();
    },
  );

  it.each([
    ["vacío", " "],
    ["de más de 500 caracteres", "a".repeat(501)],
  ])("rechaza sin llamar al servicio un motivo %s", async (_caso, motivo) => {
    expect(await ajustar({ motivo })).toEqual({
      status: "error",
      fieldErrors: { motivo: "Escribí el motivo del movimiento." },
    });
    expect(registrar).not.toHaveBeenCalled();
  });

  it("lleva cada error del servidor a su campo", async () => {
    registrar.mockRejectedValue(
      errorDeApi(400, {
        errors: { proveedorId: ["El proveedor no existe."], motivo: ["Motivo inválido."] },
      }),
    );

    expect(await ajustar({ proveedor: "9" })).toEqual({
      status: "error",
      fieldErrors: { proveedor: "El proveedor no existe.", motivo: "Motivo inválido." },
    });
  });

  it("devuelve el detail de un producto que ya no existe", async () => {
    registrar.mockRejectedValue(errorDeApi(404, { detail: "No existe el producto." }));

    expect(await ajustar()).toEqual({ status: "error", message: "No existe el producto." });
  });
});
