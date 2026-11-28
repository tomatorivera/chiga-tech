// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { Ban } from "lucide-react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Dialog } from "./Dialog";

const abrir = (danger = false) =>
  render(
    <Dialog
      danger={danger}
      title="Dar de baja"
      description="Queda inactivo."
      icon={Ban}
      onClose={vi.fn()}
      onSubmit={vi.fn()}
      footer={<button type="submit">Confirmar</button>}
    >
      <input aria-label="Motivo" data-autofocus />
    </Dialog>,
  );

describe("Dialog", () => {
  afterEach(cleanup);

  it("es un diálogo modal con nombre y descripción, y enfoca el elemento marcado", () => {
    abrir();

    const dialogo = screen.getByRole("dialog", { name: "Dar de baja" });
    expect(dialogo.getAttribute("aria-modal")).toBe("true");
    expect(dialogo.getAttribute("aria-describedby")).toBe(screen.getByText("Queda inactivo.").id);
    expect(document.activeElement).toBe(screen.getByLabelText("Motivo"));
  });

  it("si es de peligro es un alertdialog", () => {
    abrir(true);

    expect(screen.getByRole("alertdialog", { name: "Dar de baja" })).not.toBeNull();
  });

  it("con una confirmación en el pie, el pie es un alertdialog nombrado por su pregunta", () => {
    render(
      <Dialog
        title="Agregar producto"
        icon={Ban}
        confirmationLabelId="pregunta"
        onClose={vi.fn()}
        onSubmit={vi.fn()}
        footer={<p id="pregunta">¿Descartar los datos cargados?</p>}
      >
        <input aria-label="Nombre" />
      </Dialog>,
    );

    expect(
      screen.getByRole("alertdialog", { name: "¿Descartar los datos cargados?" }),
    ).not.toBeNull();
  });
});
