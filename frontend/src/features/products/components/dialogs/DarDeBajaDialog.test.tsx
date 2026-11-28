// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { ProductoDTO } from "../../models/ProductoDTO";
import { productosDeEjemplo } from "../../services/productos.mock-data";
import { DarDeBajaDialog } from "./DarDeBajaDialog";

const radeon = productosDeEjemplo[3];

const abrir = (producto: ProductoDTO = radeon) => {
  const onClose = vi.fn();
  const onConfirm = vi.fn();
  render(<DarDeBajaDialog producto={producto} onClose={onClose} onConfirm={onConfirm} />);
  return { onClose, onConfirm };
};

describe("DarDeBajaDialog", () => {
  afterEach(cleanup);

  it("se presenta como diálogo de alerta que nombra el producto y deja el foco en el motivo", () => {
    abrir();

    expect(
      screen.getByRole("alertdialog", { name: "Dar de baja «AMD Radeon RX 7600»" }),
    ).not.toBeNull();
    expect(document.activeElement).toBe(screen.getByLabelText("Motivo de la baja"));
  });

  it("avisa que la baja no cambia el stock cuando todavía hay unidades", () => {
    abrir();

    expect(screen.getByRole("note").textContent).toBe(
      "Todavía tiene 1 unidad en stock. La baja no cambia el stock.",
    );
  });

  it("no muestra el aviso de stock si no hay unidades", () => {
    abrir({ ...radeon, stockActual: 0 });

    expect(screen.queryByRole("note")).toBeNull();
  });

  it("pide el motivo antes de dar de baja", () => {
    const { onConfirm } = abrir();

    fireEvent.click(screen.getByRole("button", { name: "Dar de baja" }));

    expect(onConfirm).not.toHaveBeenCalled();
    expect(screen.getByText("Escribí el motivo de la baja.")).not.toBeNull();
  });

  it("confirma con el motivo y lo cuenta mientras se escribe", () => {
    const { onConfirm } = abrir();

    fireEvent.change(screen.getByLabelText("Motivo de la baja"), {
      target: { value: " Lo reemplazó el G305. " },
    });
    expect(screen.getByText("23/500")).not.toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Dar de baja" }));

    expect(onConfirm).toHaveBeenCalledWith("Lo reemplazó el G305.");
  });

  it("confirma con Ctrl+Enter desde el motivo", () => {
    const { onConfirm } = abrir();
    const motivo = screen.getByLabelText("Motivo de la baja");

    fireEvent.change(motivo, { target: { value: "Discontinuado" } });
    fireEvent.keyDown(motivo, { key: "Enter", ctrlKey: true });

    expect(onConfirm).toHaveBeenCalledWith("Discontinuado");
  });

  it("se cierra con Cancelar y con Escape sin confirmar", () => {
    const { onClose, onConfirm } = abrir();

    fireEvent.click(screen.getByRole("button", { name: "Cancelar" }));
    fireEvent.keyDown(screen.getByRole("alertdialog"), { key: "Escape" });

    expect(onClose).toHaveBeenCalledTimes(2);
    expect(onConfirm).not.toHaveBeenCalled();
  });
});
