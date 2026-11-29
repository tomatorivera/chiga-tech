// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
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

const editar = async (nombre = "María Gómez") => {
  fireEvent.click(await screen.findByRole("button", { name: `Ver detalles de ${nombre}` }));
  const panel = screen.getByRole("complementary", { name: nombre });
  fireEvent.click(within(panel).getByRole("button", { name: "Editar cliente" }));
  return panel;
};

const escribir = (panel: HTMLElement, etiqueta: string, valor: string) =>
  fireEvent.change(within(panel).getByLabelText(etiqueta), { target: { value: valor } });

const preguntaDescartar = () =>
  screen.queryByRole("alertdialog", { name: "¿Descartar los cambios?" });

describe("edición de un cliente en el panel", () => {
  it("pasa el panel a formulario con el límite y sin campo de saldo", async () => {
    const panel = await editar();

    expect(within(panel).getByRole("form", { name: "Editar cliente" })).not.toBeNull();
    expect(within(panel).getByLabelText<HTMLInputElement>("Nombre y apellido").value).toBe(
      "María Gómez",
    );
    expect(within(panel).getByLabelText<HTMLInputElement>("Límite de crédito").value).toBe(
      "500.000",
    );
    expect(within(panel).queryByLabelText(/saldo/i)).toBeNull();
  });

  it("no pide límite a quien no tiene cuenta corriente", async () => {
    const panel = await editar("Juan Pérez");

    expect(within(panel).queryByLabelText("Límite de crédito")).toBeNull();
  });

  it("guarda los cambios, actualiza la lista y avisa con el nombre del cliente", async () => {
    const panel = await editar();

    escribir(panel, "Nombre y apellido", "María G. Gómez");
    escribir(panel, "Límite de crédito", "900.000");
    fireEvent.click(within(panel).getByRole("button", { name: "Guardar cambios" }));

    expect(await screen.findByText("Se guardaron los cambios de «María G. Gómez»")).not.toBeNull();
    expect(within(panel).queryByRole("form")).toBeNull();
    expect(sinEspacios(panel.textContent)).toContain("Límite de crédito: $ 900.000");
    expect(screen.getByRole("button", { name: "Ver detalles de María G. Gómez" })).not.toBeNull();
  });

  it("marca los campos inválidos y no guarda", async () => {
    const panel = await editar();

    escribir(panel, "Nombre y apellido", " ");
    escribir(panel, "Límite de crédito", "abc");
    fireEvent.click(within(panel).getByRole("button", { name: "Guardar cambios" }));

    expect(await within(panel).findByText("Escribí el nombre y el apellido.")).not.toBeNull();
    expect(
      within(panel).getByText("Escribí el límite en números, por ejemplo 500.000."),
    ).not.toBeNull();
    expect(screen.queryByText(/Se guardaron los cambios/)).toBeNull();
  });

  it("muestra el documento repetido que informa el servicio", async () => {
    const panel = await editar();

    escribir(panel, "Tipo de documento", "DNI");
    escribir(panel, "Número de documento", "30.111.222");
    fireEvent.click(within(panel).getByRole("button", { name: "Guardar cambios" }));

    expect(await within(panel).findByText("Ese documento ya es de «Juan Pérez».")).not.toBeNull();
  });

  it("Consumidor Final no muestra Editar ni Dar de baja", async () => {
    fireEvent.click(
      await screen.findByRole("button", { name: "Ver detalles de Consumidor Final" }),
    );

    const panel = screen.getByRole("complementary", { name: "Consumidor Final" });
    expect(within(panel).queryByRole("button", { name: "Editar cliente" })).toBeNull();
    expect(within(panel).queryByRole("button", { name: "Dar de baja" })).toBeNull();
  });
});

describe("descartar los cambios sin guardar", () => {
  it("sin cambios, Cancelar, otra fila, Escape y la X salen sin preguntar", async () => {
    const panel = await editar();
    fireEvent.click(within(panel).getByRole("button", { name: "Cancelar" }));
    expect(within(panel).queryByRole("form")).toBeNull();
    expect(preguntaDescartar()).toBeNull();

    fireEvent.click(within(panel).getByRole("button", { name: "Editar cliente" }));
    fireEvent.click(screen.getByRole("button", { name: "Ver detalles de Juan Pérez" }));
    expect(preguntaDescartar()).toBeNull();
    expect(screen.getByRole("complementary", { name: "Juan Pérez" })).not.toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Editar cliente" }));
    fireEvent.keyDown(window, { key: "Escape" });
    await waitFor(() =>
      expect(screen.queryByRole("complementary", { name: "Juan Pérez" })).toBeNull(),
    );
    expect(preguntaDescartar()).toBeNull();
  });

  it("con cambios, la X pregunta y seguir editando conserva lo escrito", async () => {
    const panel = await editar();
    escribir(panel, "Nombre y apellido", "María nueva");

    fireEvent.click(within(panel).getByRole("button", { name: "Cerrar el panel" }));

    expect(preguntaDescartar()).not.toBeNull();
    await waitFor(() =>
      expect(document.activeElement).toBe(
        within(panel).getByRole("button", { name: "Seguir editando" }),
      ),
    );
    fireEvent.click(within(panel).getByRole("button", { name: "Seguir editando" }));
    expect(preguntaDescartar()).toBeNull();
    expect(within(panel).getByLabelText<HTMLInputElement>("Nombre y apellido").value).toBe(
      "María nueva",
    );
  });

  it("con cambios, descartar desde la X cierra el panel sin guardar", async () => {
    const panel = await editar();
    escribir(panel, "Nombre y apellido", "María nueva");

    fireEvent.click(within(panel).getByRole("button", { name: "Cerrar el panel" }));
    fireEvent.click(within(panel).getByRole("button", { name: "Descartar" }));

    await waitFor(() =>
      expect(screen.queryByRole("complementary", { name: "María Gómez" })).toBeNull(),
    );
    expect(screen.queryByText(/Se guardaron los cambios/)).toBeNull();
  });

  it("con cambios, Escape pregunta y un segundo Escape vuelve a la edición", async () => {
    const panel = await editar();
    escribir(panel, "Nombre y apellido", "María nueva");

    fireEvent.keyDown(window, { key: "Escape" });
    expect(preguntaDescartar()).not.toBeNull();

    fireEvent.keyDown(window, { key: "Escape" });
    expect(preguntaDescartar()).toBeNull();
    expect(within(panel).getByLabelText<HTMLInputElement>("Nombre y apellido").value).toBe(
      "María nueva",
    );
  });

  it("con cambios, elegir otra fila pregunta y al descartar abre el otro cliente", async () => {
    const panel = await editar();
    escribir(panel, "Nombre y apellido", "María nueva");

    fireEvent.click(screen.getByRole("button", { name: "Ver detalles de Juan Pérez" }));
    expect(preguntaDescartar()).not.toBeNull();
    expect(screen.queryByRole("complementary", { name: "Juan Pérez" })).toBeNull();

    fireEvent.click(within(panel).getByRole("button", { name: "Descartar" }));

    expect(screen.getByRole("complementary", { name: "Juan Pérez" })).not.toBeNull();
  });

  it("con cambios, cambiar la búsqueda pregunta y al descartar aplica lo tipeado", async () => {
    const panel = await editar();
    escribir(panel, "Nombre y apellido", "María nueva");
    const busqueda = screen.getByRole<HTMLInputElement>("searchbox", { name: "Buscar cliente" });

    fireEvent.change(busqueda, { target: { value: "jua" } });
    expect(preguntaDescartar()).not.toBeNull();
    expect(busqueda.value).toBe("jua");

    fireEvent.click(within(panel).getByRole("button", { name: "Descartar" }));

    await waitFor(() =>
      expect(screen.queryByRole("button", { name: "Ver detalles de María Gómez" })).toBeNull(),
    );
    expect(busqueda.value).toBe("jua");
  });

  it("con cambios, un filtro que saca al cliente pregunta antes de aplicarse", async () => {
    const panel = await editar("Juan Pérez");
    escribir(panel, "Nombre y apellido", "Juan nuevo");

    fireEvent.click(screen.getByRole("button", { name: /^Con cuenta corriente/ }));

    expect(preguntaDescartar()).not.toBeNull();
    expect(screen.getByRole("button", { name: "Ver detalles de Juan Pérez" })).not.toBeNull();
  });
});
