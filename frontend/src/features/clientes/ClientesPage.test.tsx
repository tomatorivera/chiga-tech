// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { crearClientesMockService } from "./services/clientes.mock";
import { clientesDeEjemplo } from "./services/clientes.mock-data";
import { clientesService } from "./services/clientes.service";
import { ClientesPage } from "./ClientesPage";

// Cada test usa el mock sin demora y con su propia copia de los clientes.
beforeEach(() => {
  Object.assign(
    clientesService,
    crearClientesMockService(structuredClone(clientesDeEjemplo), () => Promise.resolve()),
  );
});

const verMaria = "Ver detalles de María Gómez";

const filaDe = (boton: HTMLElement): HTMLElement => {
  const fila = boton.closest("tr");
  if (!fila) throw new Error("El botón no está en una fila.");
  return fila;
};

const sinEspacios = (texto: string | null) => (texto ?? "").replace(/\s/g, " ");

describe("ClientesPage", () => {
  beforeEach(() => {
    render(<ClientesPage />);
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it("lista los clientes con documento, condición frente al IVA y cuenta corriente", async () => {
    const fila = filaDe(await screen.findByRole("button", { name: verMaria }));
    const celdas = within(fila);
    expect(celdas.getByText("CUIL")).not.toBeNull();
    expect(celdas.getByText("Responsable Monotributo")).not.toBeNull();
    expect(sinEspacios(fila.textContent)).toContain("Debe $ 470.000");
    expect(sinEspacios(fila.textContent)).toContain("límite: $ 500.000");
  });

  it("muestra a Consumidor Final sin documento y sin cuenta corriente", async () => {
    const fila = filaDe(
      await screen.findByRole("button", { name: "Ver detalles de Consumidor Final" }),
    );

    expect(within(fila).getByText("Sin documento")).not.toBeNull();
    expect(within(fila).getByText("No tiene")).not.toBeNull();
  });

  it("muestra los indicadores de clientes y de deuda", async () => {
    await screen.findByRole("button", { name: verMaria });

    expect(screen.getByText("Clientes registrados").nextElementSibling?.textContent).toBe("9");
    expect(screen.getByText("7 habilitados")).not.toBeNull();
    expect(
      sinEspacios(screen.getByText("Total adeudado").nextElementSibling?.textContent ?? ""),
    ).toBe("$ 1.117.000");
  });

  it("busca por documento con puntos y filtra por estado", async () => {
    await screen.findByRole("button", { name: verMaria });

    fireEvent.change(screen.getByRole("searchbox", { name: "Buscar cliente" }), {
      target: { value: "30.111.222" },
    });

    await waitFor(() => expect(screen.queryByRole("button", { name: verMaria })).toBeNull());
    expect(screen.getByRole("button", { name: "Ver detalles de Juan Pérez" })).not.toBeNull();

    fireEvent.click(screen.getByRole("button", { name: /^Deshabilitados/ }));
    expect(await screen.findByText("No hay clientes con «30.111.222».")).not.toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Mostrar todos los clientes" }));
    expect(await screen.findByRole("button", { name: verMaria })).not.toBeNull();
  });

  it("el filtro Deshabilitados deja solo a los deshabilitados", async () => {
    await screen.findByRole("button", { name: verMaria });

    fireEvent.click(screen.getByRole("button", { name: /^Deshabilitados/ }));
    expect(screen.getByRole("button", { name: "Ver detalles de Carlos Ruiz" })).not.toBeNull();
    expect(screen.queryByRole("button", { name: verMaria })).toBeNull();
  });

  it("muestra el error del servidor", async () => {
    cleanup();
    vi.spyOn(clientesService, "buscar").mockRejectedValue(new Error("falló"));
    render(<ClientesPage />);

    expect(await screen.findByRole("alert")).not.toBeNull();
  });

  it("abre el panel con una fila y lo cierra con la X, con Esc o con la misma fila", async () => {
    const fila = await screen.findByRole("button", { name: verMaria });

    fireEvent.click(fila);
    const panel = screen.getByRole("complementary", { name: "María Gómez" });
    expect(sinEspacios(panel.textContent)).toContain("Debe $ 470.000");
    expect(sinEspacios(panel.textContent)).toContain("Límite de crédito: $ 500.000");

    fireEvent.click(within(panel).getByRole("button", { name: "Cerrar el panel" }));
    expect(screen.queryByRole("complementary", { name: "María Gómez" })).toBeNull();

    fireEvent.click(fila);
    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByRole("complementary", { name: "María Gómez" })).toBeNull();

    fireEvent.click(fila);
    fireEvent.click(fila);
    expect(screen.queryByRole("complementary", { name: "María Gómez" })).toBeNull();
  });

  it("avisa cuando la deuda está cerca del límite", async () => {
    fireEvent.click(await screen.findByRole("button", { name: verMaria }));

    const aviso = within(screen.getByRole("complementary")).getByText(
      "Cerca del límite de crédito",
    );
    expect(aviso).not.toBeNull();
  });

  it("explica que Consumidor Final no tiene cuenta corriente", async () => {
    fireEvent.click(
      await screen.findByRole("button", { name: "Ver detalles de Consumidor Final" }),
    );

    const panel = screen.getByRole("complementary", { name: "Consumidor Final" });
    expect(within(panel).getByText(/no tiene cuenta corriente/)).not.toBeNull();
  });

  it("muestra el motivo de baja de un cliente deshabilitado", async () => {
    fireEvent.click(await screen.findByRole("button", { name: "Ver detalles de Carlos Ruiz" }));

    const panel = screen.getByRole("complementary", { name: "Carlos Ruiz" });
    expect(within(panel).getByText("Cliente deshabilitado")).not.toBeNull();
    expect(within(panel).getByText(/Cerró su comercio/)).not.toBeNull();
  });
});
