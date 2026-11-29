// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { errorDeApi } from "../../shared/lib/http";
import { crearClientesMockService } from "./services/clientes.mock";
import { clientesDeEjemplo } from "./services/clientes.mock-data";
import { clientesService } from "./services/clientes.service";
import { ClientesPage } from "./ClientesPage";

beforeEach(() => {
  Object.assign(
    clientesService,
    crearClientesMockService(structuredClone(clientesDeEjemplo), () => Promise.resolve()),
  );
  render(<ClientesPage />);
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

const sinEspacios = (texto: string | null) => (texto ?? "").replace(/\s/g, " ");

const abrirPanel = async (nombre: string) => {
  fireEvent.click(await screen.findByRole("button", { name: `Ver detalles de ${nombre}` }));
  return screen.getByRole("complementary", { name: nombre });
};

const abrirBaja = async (nombre: string) => {
  const panel = await abrirPanel(nombre);
  fireEvent.click(within(panel).getByRole("button", { name: "Dar de baja" }));
  return { panel, dialogo: screen.getByRole("alertdialog", { name: `Dar de baja a «${nombre}»` }) };
};

describe("baja y reactivación de un cliente", () => {
  it("avisa que la deuda sigue en su cuenta corriente", async () => {
    const { dialogo } = await abrirBaja("María Gómez");

    expect(dialogo.getAttribute("aria-modal")).toBe("true");
    expect(
      sinEspacios(within(dialogo).getByText(/Tiene deuda en su cuenta corriente/).textContent),
    ).toBe("Tiene deuda en su cuenta corriente: $ 470.000");
  });

  it("no habla de deuda si el cliente no tiene cuenta corriente", async () => {
    const { dialogo } = await abrirBaja("Juan Pérez");

    expect(within(dialogo).queryByText(/cuenta corriente/)).toBeNull();
  });

  it("exige el motivo y no cierra el diálogo sin él", async () => {
    const { dialogo } = await abrirBaja("Juan Pérez");

    fireEvent.click(within(dialogo).getByRole("button", { name: "Dar de baja" }));

    expect(await within(dialogo).findByText("Escribí el motivo de la baja.")).not.toBeNull();
    expect(screen.queryByText(/quedó deshabilitado/)).toBeNull();
  });

  it("da de baja con el motivo, actualiza el panel y avisa", async () => {
    const { panel, dialogo } = await abrirBaja("Juan Pérez");

    fireEvent.change(within(dialogo).getByLabelText("Motivo de la baja"), {
      target: { value: "Se mudó de ciudad." },
    });
    fireEvent.click(within(dialogo).getByRole("button", { name: "Dar de baja" }));

    expect(await screen.findByText("«Juan Pérez» quedó deshabilitado")).not.toBeNull();
    expect(screen.queryByRole("alertdialog")).toBeNull();
    expect(within(panel).getByText("Cliente deshabilitado")).not.toBeNull();
    expect(within(panel).getByText(/Se mudó de ciudad/)).not.toBeNull();
    expect(within(panel).getByRole("button", { name: "Reactivar" })).not.toBeNull();
    expect(within(panel).queryByRole("button", { name: "Dar de baja" })).toBeNull();
  });

  it("Cancelar y Escape cierran el diálogo sin dar de baja", async () => {
    const { panel, dialogo } = await abrirBaja("Juan Pérez");
    fireEvent.click(within(dialogo).getByRole("button", { name: "Cancelar" }));
    expect(screen.queryByRole("alertdialog")).toBeNull();

    fireEvent.click(within(panel).getByRole("button", { name: "Dar de baja" }));
    fireEvent.keyDown(screen.getByRole("alertdialog"), { key: "Escape" });

    expect(screen.queryByRole("alertdialog")).toBeNull();
    expect(screen.getByRole("complementary", { name: "Juan Pérez" })).not.toBeNull();
    expect(within(panel).queryByText("Cliente deshabilitado")).toBeNull();
  });

  it("reactiva a un cliente deshabilitado, avisa y devuelve el foco a Dar de baja", async () => {
    const panel = await abrirPanel("Carlos Ruiz");

    fireEvent.click(within(panel).getByRole("button", { name: "Reactivar" }));

    expect(await screen.findByText("Se reactivó «Carlos Ruiz»")).not.toBeNull();
    expect(within(panel).queryByText("Cliente deshabilitado")).toBeNull();
    await waitFor(() =>
      expect(document.activeElement).toBe(
        within(panel).getByRole("button", { name: "Dar de baja" }),
      ),
    );
  });

  it("muestra el error del servicio si no se puede reactivar", async () => {
    vi.spyOn(clientesService, "reactivar").mockRejectedValue(
      errorDeApi(404, { detail: "No existe el cliente." }),
    );
    const panel = await abrirPanel("Carlos Ruiz");

    fireEvent.click(within(panel).getByRole("button", { name: "Reactivar" }));

    expect(await screen.findByText("No existe el cliente.")).not.toBeNull();
    expect(within(panel).getByText("Cliente deshabilitado")).not.toBeNull();
  });
});
