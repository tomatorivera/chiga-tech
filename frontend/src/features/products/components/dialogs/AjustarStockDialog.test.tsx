// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { productosDeEjemplo } from "../../services/productos.mock-data";
import { AjustarStockDialog } from "./AjustarStockDialog";

const radeon = productosDeEjemplo[3];

const abrir = () => {
  const onClose = vi.fn();
  const onConfirm = vi.fn();
  render(<AjustarStockDialog producto={radeon} onClose={onClose} onConfirm={onConfirm} />);
  return { onClose, onConfirm };
};

const escribir = (campo: string | RegExp, valor: string) =>
  fireEvent.change(screen.getByLabelText(campo), { target: { value: valor } });

describe("AjustarStockDialog", () => {
  afterEach(cleanup);

  it("abre con el nombre del producto y el foco en la cantidad", () => {
    abrir();

    expect(screen.getByRole("dialog", { name: "Ajustar stock" })).not.toBeNull();
    expect(screen.getByText("AMD Radeon RX 7600")).not.toBeNull();
    expect(document.activeElement).toBe(screen.getByLabelText("Cantidad"));
  });

  it("no registra sin cantidad ni motivo y avisa qué falta", () => {
    const { onConfirm } = abrir();

    fireEvent.click(screen.getByRole("button", { name: "Registrar ingreso" }));

    expect(onConfirm).not.toHaveBeenCalled();
    expect(screen.getByText("Escribí un número entero mayor que cero.")).not.toBeNull();
    expect(screen.getByText("Escribí el motivo del movimiento.")).not.toBeNull();
  });

  it("muestra cómo queda el stock y registra un ingreso con su proveedor", () => {
    const { onConfirm } = abrir();

    expect(screen.getByRole("radio", { name: /Ingreso/ })).toHaveProperty("checked", true);
    escribir("Cantidad", "10");
    escribir(/Proveedor/, "Mayorista Centro");
    escribir("Motivo", "Remito 0001-00012345");

    expect(screen.getByText("11 unidades")).not.toBeNull();
    expect(screen.getByText("Queda por encima del mínimo de 2 unidades.")).not.toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Registrar ingreso" }));
    expect(onConfirm).toHaveBeenCalledWith({
      tipo: "Ingreso",
      delta: 10,
      motivo: "Remito 0001-00012345",
      proveedor: "Mayorista Centro",
    });
  });

  it("en un ajuste resta, permite quedar en negativo y no pide proveedor", () => {
    const { onConfirm } = abrir();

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
    expect(onConfirm).toHaveBeenCalledWith({
      tipo: "Ajuste",
      delta: -3,
      motivo: "Conteo del depósito",
      proveedor: null,
    });
  });

  it("suma en un ajuste cuando se elige Sumar", () => {
    const { onConfirm } = abrir();

    fireEvent.click(screen.getByRole("radio", { name: /Ajuste/ }));
    fireEvent.click(screen.getByRole("button", { name: "Sumar" }));
    escribir("Cantidad", "4");
    escribir("Motivo", "Apareció una caja");
    fireEvent.click(screen.getByRole("button", { name: "Registrar ajuste" }));

    expect(onConfirm).toHaveBeenCalledWith(expect.objectContaining({ delta: 4 }));
  });

  it("se cierra con Cancelar y con Escape", () => {
    const { onClose } = abrir();

    fireEvent.click(screen.getByRole("button", { name: "Cancelar" }));
    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });

    expect(onClose).toHaveBeenCalledTimes(2);
  });
});
