// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { errorDeApi } from "../../../../shared/lib/http";
import type { ProductoDTO } from "../../models/ProductoDTO";
import { productosDeEjemplo } from "../../services/productos.mock-data";
import { productosService } from "../../services/productos.service";
import { DarDeBajaDialog } from "./DarDeBajaDialog";

const radeon = productosDeEjemplo[3];

const abrir = (producto: ProductoDTO = radeon) => {
  const onClose = vi.fn();
  const onDadoDeBaja = vi.fn<() => Promise<void>>().mockResolvedValue();
  const baja = vi.spyOn(productosService, "darDeBaja").mockResolvedValue(producto);
  render(<DarDeBajaDialog producto={producto} onClose={onClose} onDadoDeBaja={onDadoDeBaja} />);
  return { onClose, onDadoDeBaja, baja };
};

describe("DarDeBajaDialog", () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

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

  it("pide el motivo antes de dar de baja", async () => {
    const { baja } = abrir();

    fireEvent.click(screen.getByRole("button", { name: "Dar de baja" }));

    expect(await screen.findByText("Escribí el motivo de la baja.")).not.toBeNull();
    expect(baja).not.toHaveBeenCalled();
  });

  it("confirma con el motivo y lo cuenta mientras se escribe", async () => {
    const { baja, onDadoDeBaja } = abrir();

    fireEvent.change(screen.getByLabelText("Motivo de la baja"), {
      target: { value: " Lo reemplazó el G305. " },
    });
    expect(screen.getByText("23/500")).not.toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Dar de baja" }));

    await waitFor(() => expect(onDadoDeBaja).toHaveBeenCalled());
    expect(baja).toHaveBeenCalledWith(radeon.id, "Lo reemplazó el G305.");
  });

  it("confirma con Ctrl+Enter desde el motivo", async () => {
    const { baja } = abrir();
    const motivo = screen.getByLabelText("Motivo de la baja");

    fireEvent.change(motivo, { target: { value: "Discontinuado" } });
    fireEvent.keyDown(motivo, { key: "Enter", ctrlKey: true });

    await waitFor(() => expect(baja).toHaveBeenCalledWith(radeon.id, "Discontinuado"));
  });

  it("muestra en el motivo el error del servicio y no se cierra", async () => {
    const { baja, onDadoDeBaja } = abrir();
    baja.mockRejectedValue(errorDeApi(400, { errors: { motivo: ["El motivo es obligatorio."] } }));

    fireEvent.change(screen.getByLabelText("Motivo de la baja"), {
      target: { value: "Discontinuado" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Dar de baja" }));

    expect(await screen.findByText("El motivo es obligatorio.")).not.toBeNull();
    expect(onDadoDeBaja).not.toHaveBeenCalled();
  });

  it("se cierra con Cancelar y con Escape sin confirmar", () => {
    const { onClose, baja } = abrir();

    fireEvent.click(screen.getByRole("button", { name: "Cancelar" }));
    fireEvent.keyDown(screen.getByRole("alertdialog"), { key: "Escape" });

    expect(onClose).toHaveBeenCalledTimes(2);
    expect(baja).not.toHaveBeenCalled();
  });
});
