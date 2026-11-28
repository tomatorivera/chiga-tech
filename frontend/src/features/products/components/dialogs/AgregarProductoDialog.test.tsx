// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { errorDeApi } from "../../../../shared/lib/http";
import type { ProductoDTO } from "../../models/ProductoDTO";
import { categoriasDeEjemplo, productosDeEjemplo } from "../../services/productos.mock-data";
import { productosService } from "../../services/productos.service";
import { AgregarProductoDialog } from "./AgregarProductoDialog";

const [ryzen] = productosDeEjemplo;

const abrir = () => {
  const onClose = vi.fn();
  const onAgregado = vi.fn<(producto: ProductoDTO) => Promise<void>>().mockResolvedValue();
  const crear = vi.spyOn(productosService, "crear").mockResolvedValue(ryzen);
  render(
    <AgregarProductoDialog
      categorias={categoriasDeEjemplo}
      onClose={onClose}
      onAgregado={onAgregado}
    />,
  );
  return { onClose, onAgregado, crear };
};

const agregar = () => fireEvent.click(screen.getByRole("button", { name: "Agregar producto" }));

const escribir = (campo: string, valor: string) =>
  fireEvent.change(screen.getByLabelText(campo), { target: { value: valor } });

const sumarCodigo = (codigo: string) => {
  escribir("Códigos de barras", codigo);
  fireEvent.keyDown(screen.getByLabelText("Códigos de barras"), { key: "Enter" });
};

const completar = () => {
  sumarCodigo("7791234500134");
  escribir("Nombre", "Mouse Logitech G305");
  escribir("Categoría", "Mouses");
  escribir("Costo unitario", "38.000");
  escribir("Precio sin IVA", "54.000");
  escribir("Stock mínimo", "3");
};

describe("AgregarProductoDialog", () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it("abre con el foco en los códigos de barras", () => {
    abrir();

    expect(screen.getByRole("dialog", { name: "Agregar producto" })).not.toBeNull();
    expect(document.activeElement).toBe(screen.getByLabelText("Códigos de barras"));
  });

  it("agrupa las categorías por familia", () => {
    abrir();

    const grupos = [...document.querySelectorAll("optgroup")].map((grupo) =>
      grupo.getAttribute("label"),
    );
    expect(grupos).toEqual(["Hardware", "Periféricos"]);
  });

  it("no agrega con campos vacíos y marca cada obligatorio", async () => {
    const { crear } = abrir();

    agregar();

    expect(await screen.findByText("Escribí el nombre del producto.")).not.toBeNull();
    expect(crear).not.toHaveBeenCalled();
    for (const mensaje of [
      "Escaneá o escribí al menos un código de barras.",
      "Escribí el nombre del producto.",
      "Elegí la categoría.",
      "Escribí el costo en números, por ejemplo 21.000.",
      "Escribí el precio en números, por ejemplo 30.000.",
      "Escribí un número entero, 0 o más.",
    ]) {
      expect(screen.getByText(mensaje)).not.toBeNull();
    }
  });

  it("muestra en cada campo el error del servicio y sigue abierto", async () => {
    const { crear, onAgregado } = abrir();
    crear.mockRejectedValue(
      errorDeApi(400, {
        errors: {
          codigosBarras: ["El código ya es de «AMD Ryzen 5 7600»."],
          categoriaId: ["La categoría no existe."],
        },
      }),
    );

    completar();
    agregar();

    expect(await screen.findByText("El código ya es de «AMD Ryzen 5 7600».")).not.toBeNull();
    expect(screen.getByLabelText("Códigos de barras").getAttribute("aria-invalid")).toBe("true");
    expect(screen.getByText("La categoría no existe.")).not.toBeNull();
    expect(screen.getByLabelText("Categoría").getAttribute("aria-invalid")).toBe("true");
    expect(onAgregado).not.toHaveBeenCalled();
  });

  it("deja de marcar un campo con error en cuanto se lo corrige", async () => {
    abrir();
    agregar();
    await screen.findByText("Escribí el nombre del producto.");

    escribir("Nombre", "Mouse");

    expect(screen.queryByText("Escribí el nombre del producto.")).toBeNull();
    expect(screen.getByText("Elegí la categoría.")).not.toBeNull();
  });

  it("muestra el error general del servicio", async () => {
    const { crear } = abrir();
    crear.mockRejectedValue(errorDeApi(500, { detail: "No se pudo guardar el producto." }));

    completar();
    agregar();

    expect((await screen.findByRole("alert")).textContent).toBe("No se pudo guardar el producto.");
  });

  it("deshabilita «Agregar producto» mientras guarda", async () => {
    const { crear, onAgregado } = abrir();
    let terminar: (producto: ProductoDTO) => void = () => undefined;
    crear.mockReturnValue(new Promise((resolve) => (terminar = resolve)));

    completar();
    agregar();

    const boton = screen.getByRole<HTMLButtonElement>("button", { name: "Agregar producto" });
    await waitFor(() => expect(boton.disabled).toBe(true));
    fireEvent.click(boton);
    expect(crear).toHaveBeenCalledTimes(1);

    terminar(ryzen);
    await waitFor(() => expect(onAgregado).toHaveBeenCalledWith(ryzen));
  });

  it("avisa un código repetido en la lista y no lo suma", () => {
    abrir();

    sumarCodigo("7791234500134");
    sumarCodigo("7791234500134");

    expect(screen.getByText("Ese código ya está en la lista.")).not.toBeNull();
    expect(screen.getAllByRole("listitem")).toHaveLength(1);
  });

  it("Enter en el campo de códigos no envía el formulario", async () => {
    const { crear } = abrir();

    completar();
    sumarCodigo("7791234500135");

    await Promise.resolve();
    expect(crear).not.toHaveBeenCalled();
  });

  it("el estante se habilita al elegir un sector", () => {
    abrir();
    const estante = screen.getByLabelText<HTMLSelectElement>("Estante");

    expect(estante.disabled).toBe(true);
    expect(screen.getByText("Elegí un sector para elegir el estante.")).not.toBeNull();

    escribir("Sector", "B");
    expect(estante.disabled).toBe(false);
  });

  it("agrega el producto con el id de su categoría y su ubicación", async () => {
    const { crear, onAgregado } = abrir();

    completar();
    escribir("Sector", "B");
    escribir("Estante", "2");
    agregar();

    await waitFor(() => expect(onAgregado).toHaveBeenCalledWith(ryzen));
    expect(crear).toHaveBeenCalledWith({
      nombre: "Mouse Logitech G305",
      categoriaId: 7,
      codigosBarras: ["7791234500134"],
      costoUnitario: 38000,
      precioUnitario: 54000,
      stockMinimo: 3,
      ubicacion: { sector: "Sector B", estante: "Estante 2" },
    });
  });

  it("agrega con varios códigos, sumando también el que quedó escrito sin Enter", async () => {
    const { crear } = abrir();

    completar();
    sumarCodigo("7791234500135");
    escribir("Códigos de barras", "7791234500136");
    agregar();

    await waitFor(() => expect(crear).toHaveBeenCalled());
    expect(crear).toHaveBeenCalledWith(
      expect.objectContaining({
        codigosBarras: ["7791234500134", "7791234500135", "7791234500136"],
      }),
    );
  });

  it("alcanza con escanear un solo código sin Enter", async () => {
    const { crear } = abrir();

    completar();
    fireEvent.click(screen.getByRole("button", { name: "Quitar código 7791234500134" }));
    escribir("Códigos de barras", "7791234500140");
    agregar();

    await waitFor(() => expect(crear).toHaveBeenCalled());
    expect(crear).toHaveBeenCalledWith(
      expect.objectContaining({ codigosBarras: ["7791234500140"] }),
    );
  });

  it("sin datos cargados se cierra directo con Cancelar y con Escape", () => {
    const { onClose } = abrir();

    fireEvent.click(screen.getByRole("button", { name: "Cancelar" }));
    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });

    expect(onClose).toHaveBeenCalledTimes(2);
  });

  it("la lista de códigos cuenta como datos cargados al cancelar", () => {
    const { onClose } = abrir();
    sumarCodigo("7791234500134");

    fireEvent.click(screen.getByRole("button", { name: "Cancelar" }));

    expect(onClose).not.toHaveBeenCalled();
    expect(
      screen.getByRole("alertdialog", { name: "¿Descartar los datos cargados?" }),
    ).not.toBeNull();
  });

  it("con datos cargados pregunta en el pie antes de descartar", () => {
    const { onClose } = abrir();
    escribir("Nombre", "Mouse");

    fireEvent.click(screen.getByRole("button", { name: "Cancelar" }));
    expect(onClose).not.toHaveBeenCalled();
    expect(
      screen.getByRole("alertdialog", { name: "¿Descartar los datos cargados?" }),
    ).not.toBeNull();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Seguir cargando" }));

    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });
    expect(screen.queryByRole("alertdialog")).toBeNull();

    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });
    fireEvent.click(screen.getByRole("button", { name: "Descartar" }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("avisa sin bloquear cuando el precio queda por debajo del costo", async () => {
    const { crear } = abrir();
    completar();
    expect(screen.queryByText(/por debajo del costo/)).toBeNull();

    escribir("Precio sin IVA", "30.000");

    expect(screen.getByText(/por debajo del costo/)).not.toBeNull();
    agregar();
    await waitFor(() =>
      expect(crear).toHaveBeenCalledWith(expect.objectContaining({ precioUnitario: 30000 })),
    );
  });
});
