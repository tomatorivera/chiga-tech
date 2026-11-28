// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { errorDeApi } from "../../../../shared/lib/http";
import type { TipoMovimiento } from "../../models/MovimientoStockCrearDTO";
import { productosDeEjemplo } from "../../services/productos.mock-data";
import { productosService } from "../../services/productos.service";
import { AjustarStockDialog } from "./AjustarStockDialog";

const radeon = productosDeEjemplo[3];

const abrir = () => {
  const onClose = vi.fn();
  const onRegistrado = vi.fn<(tipo: TipoMovimiento) => Promise<void>>().mockResolvedValue();
  const registrar = vi.spyOn(productosService, "registrarMovimiento").mockResolvedValue(radeon);
  render(<AjustarStockDialog producto={radeon} onClose={onClose} onRegistrado={onRegistrado} />);
  return { onClose, onRegistrado, registrar };
};

const escribir = (campo: string | RegExp, valor: string) =>
  fireEvent.change(screen.getByLabelText(campo), { target: { value: valor } });

describe("AjustarStockDialog", () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it("abre con el nombre del producto y el foco en la cantidad", () => {
    abrir();

    expect(screen.getByRole("dialog", { name: "Ajustar stock" })).not.toBeNull();
    expect(screen.getByText("AMD Radeon RX 7600")).not.toBeNull();
    expect(document.activeElement).toBe(screen.getByLabelText("Cantidad"));
  });

  it("no registra sin cantidad ni motivo y avisa qué falta", async () => {
    const { registrar } = abrir();

    fireEvent.click(screen.getByRole("button", { name: "Registrar ingreso" }));

    expect(await screen.findByText("Escribí un número entero mayor que cero.")).not.toBeNull();
    expect(registrar).not.toHaveBeenCalled();
    expect(screen.getByText("Escribí el motivo del movimiento.")).not.toBeNull();
  });

  it("muestra cómo queda el stock y registra un ingreso con su proveedor", async () => {
    const { registrar, onRegistrado } = abrir();

    expect(screen.getByRole("radio", { name: /Ingreso/ })).toHaveProperty("checked", true);
    escribir("Cantidad", "10");
    escribir(/Proveedor/, "1");
    escribir("Motivo", "Remito 0001-00012345");

    expect(screen.getByText("11 unidades")).not.toBeNull();
    expect(screen.getByText("Queda por encima del mínimo de 2 unidades.")).not.toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Registrar ingreso" }));
    await waitFor(() => expect(onRegistrado).toHaveBeenCalledWith("Ingreso"));
    expect(registrar).toHaveBeenCalledWith(radeon.id, {
      tipo: "Ingreso",
      cantidad: 10,
      proveedorId: 1,
      motivo: "Remito 0001-00012345",
    });
  });

  it("en un ajuste resta, permite quedar en negativo y no pide proveedor", async () => {
    const { registrar, onRegistrado } = abrir();

    fireEvent.click(screen.getByRole("radio", { name: /Ajuste/ }));
    expect(screen.getByRole("radio", { name: /Ajuste/ })).toHaveProperty("checked", true);
    expect(screen.queryByLabelText(/Proveedor/)).toBeNull();
    escribir("Cantidad", "3");
    escribir("Motivo", "Conteo del depósito");

    expect(screen.getByText("Faltan 2 unidades")).not.toBeNull();
    expect(
      screen.getByText("Queda en negativo. Está permitido y se registra con el motivo."),
    ).not.toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Registrar ajuste" }));
    await waitFor(() => expect(onRegistrado).toHaveBeenCalledWith("Ajuste"));
    expect(registrar).toHaveBeenCalledWith(radeon.id, {
      tipo: "Ajuste",
      cantidad: -3,
      proveedorId: null,
      motivo: "Conteo del depósito",
    });
  });

  it("suma en un ajuste cuando se elige Sumar", async () => {
    const { registrar } = abrir();

    fireEvent.click(screen.getByRole("radio", { name: /Ajuste/ }));
    fireEvent.click(screen.getByRole("button", { name: "Sumar" }));
    escribir("Cantidad", "4");
    escribir("Motivo", "Apareció una caja");
    fireEvent.click(screen.getByRole("button", { name: "Registrar ajuste" }));

    await waitFor(() =>
      expect(registrar).toHaveBeenCalledWith(radeon.id, expect.objectContaining({ cantidad: 4 })),
    );
  });

  it("registra con Ctrl+Enter desde el motivo", async () => {
    const { registrar } = abrir();
    const motivo = screen.getByLabelText("Motivo");

    escribir("Cantidad", "2");
    fireEvent.change(motivo, { target: { value: "Remito 7" } });
    fireEvent.keyDown(motivo, { key: "Enter", ctrlKey: true });

    await waitFor(() => expect(registrar).toHaveBeenCalled());
  });

  it("muestra en cada campo el error del servicio y no se cierra", async () => {
    const { registrar, onRegistrado } = abrir();
    registrar.mockRejectedValue(
      errorDeApi(400, {
        errors: { proveedorId: ["El proveedor no existe."], cantidad: ["Cantidad inválida."] },
      }),
    );

    escribir("Cantidad", "2");
    escribir(/Proveedor/, "1");
    escribir("Motivo", "Remito 7");
    fireEvent.click(screen.getByRole("button", { name: "Registrar ingreso" }));

    expect(await screen.findByText("El proveedor no existe.")).not.toBeNull();
    expect(screen.getByText("Cantidad inválida.")).not.toBeNull();
    expect(screen.getByLabelText("Cantidad").getAttribute("aria-invalid")).toBe("true");
    expect(onRegistrado).not.toHaveBeenCalled();
  });

  it("se cierra con Cancelar y con Escape", () => {
    const { onClose } = abrir();

    fireEvent.click(screen.getByRole("button", { name: "Cancelar" }));
    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });

    expect(onClose).toHaveBeenCalledTimes(2);
  });
});
