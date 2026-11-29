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

const abrirAlta = async () => {
  await screen.findByRole("button", { name: "Ver detalles de María Gómez" });
  fireEvent.click(screen.getByRole("button", { name: "Agregar cliente" }));
  return screen.getByRole("dialog", { name: "Agregar cliente" });
};

const escribir = (dialogo: HTMLElement, etiqueta: string, valor: string) =>
  fireEvent.change(within(dialogo).getByLabelText(etiqueta), { target: { value: valor } });

const agregar = (dialogo: HTMLElement) =>
  fireEvent.click(within(dialogo).getByRole("button", { name: "Agregar cliente" }));

describe("alta de un cliente", () => {
  it("abre un diálogo modal con la cuenta corriente cerrada", async () => {
    const dialogo = await abrirAlta();

    expect(dialogo.getAttribute("aria-modal")).toBe("true");
    const cuenta = within(dialogo).getByRole("switch", { name: "Abrir cuenta corriente" });
    expect(cuenta.getAttribute("aria-checked")).toBe("false");
    expect(within(dialogo).queryByLabelText("Límite de crédito")).toBeNull();
  });

  it("agrega un cliente, lo deja abierto en el panel y avisa", async () => {
    const dialogo = await abrirAlta();

    escribir(dialogo, "Nombre y apellido", "Sofía Molina");
    escribir(dialogo, "Número de documento", "31.555.666");
    agregar(dialogo);

    expect(await screen.findByText("Se agregó «Sofía Molina».")).not.toBeNull();
    expect(screen.queryByRole("dialog")).toBeNull();
    const panel = screen.getByRole("complementary", { name: "Sofía Molina" });
    expect(within(panel).getByText("DNI 31.555.666")).not.toBeNull();
    expect(within(panel).getByText(/Solo puede comprar al contado/)).not.toBeNull();
    expect(screen.getByRole("button", { name: "Ver detalles de Sofía Molina" })).not.toBeNull();
  });

  it("marca el nombre y el documento vacíos y no cierra el diálogo", async () => {
    const dialogo = await abrirAlta();

    agregar(dialogo);

    expect(await within(dialogo).findByText("Escribí el nombre y el apellido.")).not.toBeNull();
    expect(within(dialogo).getByText("Escribí el número de documento.")).not.toBeNull();
    expect(screen.queryByText(/Se agregó/)).toBeNull();
  });

  it("una persona jurídica fija el documento en CUIT y pide la razón social", async () => {
    const dialogo = await abrirAlta();

    fireEvent.click(within(dialogo).getByRole("radio", { name: /Persona jurídica/ }));

    const tipo = within(dialogo).getByLabelText<HTMLSelectElement>("Tipo de documento");
    expect(tipo.value).toBe("CUIT");
    expect(tipo.disabled).toBe(true);
    expect(within(dialogo).getByLabelText("Razón social")).not.toBeNull();

    escribir(dialogo, "Razón social", "Distribuidora Andina S.A.");
    escribir(dialogo, "Número de documento", "30-71999888-5");
    agregar(dialogo);

    expect(await screen.findByText("Se agregó «Distribuidora Andina S.A.».")).not.toBeNull();
  });

  it("abre la cuenta corriente, exige el límite y guarda el saldo inicial que debe", async () => {
    const dialogo = await abrirAlta();
    escribir(dialogo, "Nombre y apellido", "Sofía Molina");
    escribir(dialogo, "Número de documento", "31555666");

    fireEvent.click(within(dialogo).getByRole("switch", { name: "Abrir cuenta corriente" }));
    agregar(dialogo);
    expect(
      await within(dialogo).findByText("Escribí el límite en números, por ejemplo 500.000."),
    ).not.toBeNull();

    escribir(dialogo, "Límite de crédito", "1.500.000");
    fireEvent.click(within(dialogo).getByRole("button", { name: "Debe" }));
    escribir(dialogo, "Cuánto debe", "230.000");
    agregar(dialogo);

    const panel = await screen.findByRole("complementary", { name: "Sofía Molina" });
    expect(sinEspacios(panel.textContent)).toContain("Debe $ 230.000");
    expect(sinEspacios(panel.textContent)).toContain("Límite de crédito: $ 1.500.000");
  });

  it("guarda como saldo a favor el que se carga «A favor»", async () => {
    const dialogo = await abrirAlta();
    escribir(dialogo, "Nombre y apellido", "Sofía Molina");
    escribir(dialogo, "Número de documento", "31555666");
    fireEvent.click(within(dialogo).getByRole("switch", { name: "Abrir cuenta corriente" }));
    escribir(dialogo, "Límite de crédito", "100.000");
    fireEvent.click(within(dialogo).getByRole("button", { name: "A favor" }));
    escribir(dialogo, "Cuánto tiene a favor", "20.000");

    agregar(dialogo);

    const panel = await screen.findByRole("complementary", { name: "Sofía Molina" });
    expect(sinEspacios(panel.textContent)).toContain("A favor $ 20.000");
  });

  it("avisa del documento que ya tiene otro cliente", async () => {
    const dialogo = await abrirAlta();
    escribir(dialogo, "Nombre y apellido", "Juan Pablo Pérez");
    escribir(dialogo, "Número de documento", "30.111.222");

    agregar(dialogo);

    expect(await within(dialogo).findByText("Ese documento ya es de «Juan Pérez».")).not.toBeNull();
    expect(screen.queryByText(/Se agregó/)).toBeNull();
  });

  it("sin datos cargados, Escape y Cancelar cierran sin preguntar", async () => {
    const dialogo = await abrirAlta();
    fireEvent.keyDown(dialogo, { key: "Escape" });
    expect(screen.queryByRole("dialog")).toBeNull();

    const otro = await abrirAlta();
    fireEvent.click(within(otro).getByRole("button", { name: "Cancelar" }));
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("con datos cargados, Escape pregunta antes de descartar", async () => {
    const dialogo = await abrirAlta();
    escribir(dialogo, "Nombre y apellido", "Sofía");

    fireEvent.keyDown(dialogo, { key: "Escape" });

    const pregunta = screen.getByRole("alertdialog", { name: "¿Descartar los datos cargados?" });
    await waitFor(() =>
      expect(document.activeElement).toBe(
        within(pregunta).getByRole("button", { name: "Seguir cargando" }),
      ),
    );

    fireEvent.click(within(pregunta).getByRole("button", { name: "Seguir cargando" }));
    expect(screen.queryByRole("alertdialog")).toBeNull();
    expect(within(dialogo).getByLabelText<HTMLInputElement>("Nombre y apellido").value).toBe(
      "Sofía",
    );

    fireEvent.keyDown(dialogo, { key: "Escape" });
    fireEvent.click(screen.getByRole("button", { name: "Descartar" }));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(screen.queryByText(/Se agregó/)).toBeNull();
  });
});
