// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { flushSync } from "react-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { crearProductosMockService } from "./services/productos.mock";
import { productosDeEjemplo } from "./services/productos.mock-data";
import { productosService } from "./services/productos.service";
import { ProductsPage } from "./ProductsPage";

// Cada test usa el mock sin demora y con su propia copia de los productos.
beforeEach(() => {
  Object.assign(
    productosService,
    crearProductosMockService(structuredClone(productosDeEjemplo), () => Promise.resolve()),
  );
});

const nombreProducto = "Ver detalles de AMD Ryzen 5 7600";
const panelProducto = { name: "AMD Ryzen 5 7600" };

const leerCodigo = async (codigo: string, producto: string, enter: boolean) => {
  const busqueda = screen.getByRole<HTMLInputElement>("searchbox", { name: "Buscar producto" });
  busqueda.focus();
  fireEvent.change(busqueda, { target: { value: codigo } });
  await waitFor(() => expect(screen.getByRole("complementary", { name: producto })).not.toBeNull());
  if (enter) expect(fireEvent.keyDown(busqueda, { key: "Enter" })).toBe(false);
  return busqueda;
};

const velo = () => document.querySelector("div[aria-hidden='true'].fixed.inset-0");

const simularAncho = (esHoja: boolean) => {
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: esHoja,
    media: query,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
  }));
};

describe("ProductsPage", () => {
  beforeEach(() => {
    vi.spyOn(productosService, "buscar").mockResolvedValue(productosDeEjemplo);
    render(<ProductsPage />);
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it("muestra productos agrupados por familia y categoría", async () => {
    expect(await screen.findByRole("heading", { name: "Hardware" })).not.toBeNull();
    expect(screen.getByText("11 productos en 6 categorías")).not.toBeNull();
    expect(screen.getByRole("button", { name: /^CPUs/ })).not.toBeNull();
    expect(screen.getByRole("button", { name: nombreProducto })).not.toBeNull();
  });

  it("muestra los indicadores de total y de stock bajo", async () => {
    await screen.findByRole("heading", { name: "Hardware" });

    expect(screen.getByText("Total de productos").nextElementSibling?.textContent).toBe("15");
    expect(screen.getByText("13 activos")).not.toBeNull();
    expect(screen.getByText("Alertas de stock bajo").nextElementSibling?.textContent).toBe("6");
    expect(screen.getByText("46%")).not.toBeNull();
  });

  it("mantiene los indicadores fijos al buscar por nombre", async () => {
    await screen.findByRole("heading", { name: "Hardware" });
    vi.mocked(productosService.buscar).mockResolvedValue(productosDeEjemplo.slice(0, 2));

    fireEvent.change(screen.getByRole("searchbox", { name: "Buscar producto" }), {
      target: { value: "ryzen" },
    });

    await waitFor(() => expect(screen.getByText("Mostrando 2 productos filtrados")).not.toBeNull());
    expect(screen.getByText("Total de productos").nextElementSibling?.textContent).toBe("15");
    expect(screen.getByText("Alertas de stock bajo").nextElementSibling?.textContent).toBe("6");
  });

  it("ofrece todas las familias al buscar, con la cantidad de resultados de cada una", async () => {
    await screen.findByRole("heading", { name: "Hardware" });
    vi.mocked(productosService.buscar).mockResolvedValue(productosDeEjemplo.slice(0, 2));

    fireEvent.change(screen.getByRole("searchbox", { name: "Buscar producto" }), {
      target: { value: "ryzen" },
    });

    await waitFor(() => expect(screen.getByText("Mostrando 2 productos filtrados")).not.toBeNull());
    const opciones = within(screen.getByRole("combobox", { name: "Familia" }))
      .getAllByRole("option")
      .map((opcion) => opcion.textContent);
    expect(opciones).toEqual(["Todas las familias (2)", "Hardware (2)", "Periféricos (0)"]);
  });

  it("abre solo la primera categoría de cada familia y deja plegar o desplegar las demás", async () => {
    await screen.findByRole("heading", { name: "Hardware" });
    const almacenamiento = screen.getByRole("button", { name: /^Almacenamiento/ });
    const cpus = screen.getByRole("button", { name: /^CPUs/ });

    expect(almacenamiento.getAttribute("aria-expanded")).toBe("true");
    expect(cpus.getAttribute("aria-expanded")).toBe("false");

    fireEvent.click(cpus);
    expect(cpus.getAttribute("aria-expanded")).toBe("true");

    fireEvent.click(almacenamiento);
    expect(almacenamiento.getAttribute("aria-expanded")).toBe("false");
  });

  it("al filtrar abre todas las categorías con resultados y lo avisa en cada familia", async () => {
    await screen.findByRole("heading", { name: "Hardware" });

    fireEvent.click(screen.getByRole("button", { name: /^Stock bajo/ }));

    expect(screen.getByRole("button", { name: /^Stock bajo/ }).getAttribute("aria-pressed")).toBe(
      "true",
    );
    expect(screen.getByText("Mostrando 4 productos filtrados")).not.toBeNull();
    expect(screen.getByText("Mostrando 2 productos filtrados")).not.toBeNull();
    for (const categoria of screen.getAllByRole("button", { name: /con stock bajo$/ })) {
      expect(categoria.getAttribute("aria-expanded")).toBe("true");
    }
    expect(screen.queryByRole("button", { name: nombreProducto })).toBeNull();
  });

  it("muestra el estado y la cantidad de cada opción del filtro", async () => {
    await screen.findByRole("heading", { name: "Hardware" });
    const grupo = screen.getByRole("group", { name: "Estado" });

    expect(within(grupo).getByRole("button", { name: "Todos (15)" })).not.toBeNull();
    expect(within(grupo).getByRole("button", { name: "Stock bajo (6)" })).not.toBeNull();
    expect(within(grupo).getByRole("button", { name: "Inactivos (2)" })).not.toBeNull();
  });

  it("abre el detalle con una fila y lo cierra con la X o Escape", async () => {
    const filaProducto = await screen.findByRole("button", { name: nombreProducto });
    fireEvent.click(filaProducto);
    expect(screen.getByRole("complementary", panelProducto)).not.toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Cerrar el panel" }));
    await waitFor(() => {
      expect(screen.queryByRole("complementary", panelProducto)).toBeNull();
      expect(document.activeElement).toBe(filaProducto);
    });

    fireEvent.click(filaProducto);
    fireEvent.keyDown(window, { key: "Escape" });
    await waitFor(() => expect(screen.queryByRole("complementary", panelProducto)).toBeNull());

    fireEvent.click(screen.getByRole("button", { name: nombreProducto }));
    fireEvent.click(screen.getByRole("button", { name: nombreProducto }));
    await waitFor(() => expect(screen.queryByRole("complementary", panelProducto)).toBeNull());
  });

  it("abre el detalle al hacer clic en cualquier parte de la fila", async () => {
    await screen.findByRole("button", { name: nombreProducto });

    fireEvent.click(screen.getByText("$ 320.000"));

    expect(screen.getByRole("complementary", panelProducto)).not.toBeNull();
  });

  it("lleva el foco al título del panel al abrirlo desde una fila y marca la fila elegida", async () => {
    const filaProducto = await screen.findByRole("button", { name: nombreProducto });
    fireEvent.click(filaProducto);

    await waitFor(() =>
      expect(document.activeElement).toBe(screen.getByRole("heading", panelProducto)),
    );
    expect(filaProducto.getAttribute("aria-expanded")).toBe("true");
  });

  it("cierra el panel al tocar el fondo oscuro de la hoja", async () => {
    fireEvent.click(await screen.findByRole("button", { name: nombreProducto }));

    const fondo = document.querySelector("div[aria-hidden='true'].fixed.inset-0");
    if (!fondo) throw new Error("No se encontró el fondo de la hoja");
    fireEvent.click(fondo);

    await waitFor(() => expect(screen.queryByRole("complementary", panelProducto)).toBeNull());
  });

  it("muestra el aviso de stock bajo del producto", async () => {
    fireEvent.click(
      await screen.findByRole("button", { name: "Ver detalles de AMD Radeon RX 7600" }),
    );
    const panel = screen.getByRole("complementary", { name: "AMD Radeon RX 7600" });

    expect(within(panel).getByRole("note").textContent).toContain(
      "Queda 1 unidad y el mínimo es 2 unidades.",
    );
  });

  it("usa el singular cuando falta una sola unidad", async () => {
    await screen.findByRole("button", { name: nombreProducto });
    fireEvent.click(screen.getByRole("button", { name: "Ver detalles de Kingston NV3 2TB" }));
    const panel = screen.getByRole("complementary", { name: "Kingston NV3 2TB" });

    expect(within(panel).getByText("Falta 1 unidad")).not.toBeNull();
    expect(within(panel).getByRole("note").textContent).toContain(
      "Se vendió 1 unidad más de las que había.",
    );
  });

  it("muestra el motivo de baja de un producto inactivo", async () => {
    fireEvent.click(
      await screen.findByRole("button", { name: "Ver detalles de Intel Core i3-12100F" }),
    );
    const panel = screen.getByRole("complementary", { name: "Intel Core i3-12100F" });

    expect(within(panel).getByText("Motivo de baja: Producto discontinuado.")).not.toBeNull();
    expect(within(panel).getByRole("button", { name: "Reactivar" })).not.toBeNull();
  });

  it("abre el detalle automáticamente al buscar un código de barras exacto", async () => {
    await screen.findByRole("button", { name: nombreProducto });
    fireEvent.change(screen.getByRole("searchbox", { name: "Buscar producto" }), {
      target: { value: "7791234500011" },
    });

    await waitFor(() => expect(screen.getByRole("complementary", panelProducto)).not.toBeNull());
  });

  it("no muestra los códigos de barras en la tabla y los deja en el detalle", async () => {
    await screen.findByRole("button", { name: nombreProducto });

    expect(screen.queryByRole("columnheader", { name: /Códigos/ })).toBeNull();
    expect(screen.queryByText("7791234500011")).toBeNull();

    fireEvent.click(
      screen.getByRole("button", { name: "Ver detalles de NVIDIA GeForce RTX 5060" }),
    );
    const panel = screen.getByRole("complementary", { name: "NVIDIA GeForce RTX 5060" });

    expect(within(panel).getByText("Tiene 2 códigos de barras")).not.toBeNull();
    expect(within(panel).getByText("0097855141122")).not.toBeNull();
  });

  it("alinea a la derecha el stock, como el precio, y nombra cada tabla con su familia y categoría", async () => {
    await screen.findByRole("button", { name: nombreProducto });

    for (const encabezado of screen.getAllByRole("columnheader", { name: "Stock restante" })) {
      expect(encabezado.className).toContain("text-right");
    }
    expect(screen.getByRole("table", { name: "Hardware Almacenamiento" })).not.toBeNull();
    expect(screen.getAllByRole("columnheader", { name: "Nombre del producto" })).not.toHaveLength(
      0,
    );
  });
});

describe("ProductsPage teclado y búsqueda", () => {
  beforeEach(() => {
    vi.spyOn(productosService, "buscar").mockResolvedValue(productosDeEjemplo);
    render(<ProductsPage />);
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it("deja el botón de cerrar justo después del título en el orden de tabulación", async () => {
    fireEvent.click(await screen.findByRole("button", { name: nombreProducto }));
    const titulo = screen.getByRole("heading", panelProducto);
    const panel = screen.getByRole("complementary", panelProducto);
    const [primerEnfocable] = panel.querySelectorAll("button:not([disabled])");

    expect(primerEnfocable).toBe(screen.getByRole("button", { name: "Cerrar el panel" }));
    expect(titulo.compareDocumentPosition(primerEnfocable) & Node.DOCUMENT_POSITION_FOLLOWING).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    );
  });

  it("ofrece borrar la búsqueda solo si hay texto y devuelve el foco al campo", async () => {
    await screen.findByRole("button", { name: nombreProducto });
    const busqueda = screen.getByRole<HTMLInputElement>("searchbox", { name: "Buscar producto" });
    expect(screen.queryByRole("button", { name: "Borrar búsqueda" })).toBeNull();

    fireEvent.change(busqueda, { target: { value: "ryzen" } });
    fireEvent.click(screen.getByRole("button", { name: "Borrar búsqueda" }));

    expect(busqueda.value).toBe("");
    expect(document.activeElement).toBe(busqueda);
    expect(screen.queryByRole("button", { name: "Borrar búsqueda" })).toBeNull();
  });
});

describe("ProductsPage con el lector de códigos de barras", () => {
  const codigoRyzen = "7791234500011";
  const codigoI5 = "7791234500013";

  beforeEach(() => {
    vi.spyOn(productosService, "buscar").mockResolvedValue(productosDeEjemplo);
    render(<ProductsPage />);
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it.each([true, false])(
    "encuentra el producto de la segunda lectura seguida (Enter al final: %s)",
    async (enter) => {
      await screen.findByRole("button", { name: nombreProducto });

      const busqueda = await leerCodigo(codigoRyzen, "AMD Ryzen 5 7600", enter);
      expect(document.activeElement).toBe(busqueda);

      await leerCodigo(codigoI5, "Intel Core i5-14400F", enter);
      expect(document.activeElement).toBe(busqueda);
    },
  );

  it("deja el foco en la búsqueda con el texto seleccionado para reemplazarlo en la próxima lectura", async () => {
    await screen.findByRole("button", { name: nombreProducto });

    const busqueda = await leerCodigo(codigoRyzen, "AMD Ryzen 5 7600", false);

    expect(document.activeElement).toBe(busqueda);
    await waitFor(() => {
      expect(busqueda.selectionStart).toBe(0);
      expect(busqueda.selectionEnd).toBe(codigoRyzen.length);
    });
  });
});

describe("ProductsPage con búsquedas en curso", () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it("mantiene los resultados anteriores, marcados como ocupados, mientras busca de nuevo", async () => {
    const buscar = vi.spyOn(productosService, "buscar").mockResolvedValue(productosDeEjemplo);
    render(<ProductsPage />);

    expect(screen.getByRole("status", { name: "Cargando productos" })).not.toBeNull();
    await screen.findByRole("button", { name: nombreProducto });

    buscar.mockReturnValueOnce(new Promise(() => undefined));
    fireEvent.change(screen.getByRole("searchbox", { name: "Buscar producto" }), {
      target: { value: "ryzen" },
    });

    const lista = screen.getByRole("region", { name: "Lista de productos" });
    await waitFor(() => expect(lista.getAttribute("aria-busy")).toBe("true"));
    expect(screen.getByRole("button", { name: nombreProducto })).not.toBeNull();
    expect(screen.queryByRole("status", { name: "Cargando productos" })).toBeNull();
  });
});

describe("ProductsPage tras una búsqueda sin resultados", () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it("no vuelve a mostrar el esqueleto de carga al buscar de nuevo", async () => {
    const buscar = vi.spyOn(productosService, "buscar").mockResolvedValue([]);
    render(<ProductsPage />);
    await screen.findByText("No hay productos con estos filtros.");

    buscar.mockReturnValueOnce(new Promise(() => undefined));
    fireEvent.change(screen.getByRole("searchbox", { name: "Buscar producto" }), {
      target: { value: "ryzen" },
    });

    await waitFor(() =>
      expect(
        screen.getByRole("region", { name: "Lista de productos" }).getAttribute("aria-busy"),
      ).toBe("true"),
    );
    expect(screen.queryByRole("status", { name: "Cargando productos" })).toBeNull();
  });
});

describe("ProductsPage con la hoja desde abajo (menos de 1100px)", () => {
  beforeEach(() => {
    vi.spyOn(productosService, "buscar").mockResolvedValue(productosDeEjemplo);
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("abre un diálogo modal que deja inerte el fondo, bloquea el scroll y lleva el foco al título", async () => {
    simularAncho(true);
    render(<ProductsPage />);
    const fila = await screen.findByRole("button", { name: nombreProducto });
    fireEvent.click(fila);

    const dialogo = screen.getByRole("dialog", panelProducto);
    expect(dialogo.getAttribute("aria-modal")).toBe("true");
    expect(screen.getByLabelText("Buscar producto").closest("[inert]")).not.toBeNull();
    expect(fila.closest("[inert]")).not.toBeNull();
    expect(dialogo.closest("[inert]")).toBeNull();
    expect(document.body.style.overflow).toBe("hidden");
    expect(velo()?.className).toContain("opacity-100");
    await waitFor(() =>
      expect(document.activeElement).toBe(screen.getByRole("heading", panelProducto)),
    );
  });

  it("al cerrarse con Escape devuelve el foco a la fila y libera el fondo", async () => {
    simularAncho(true);
    render(<ProductsPage />);
    const fila = await screen.findByRole("button", { name: nombreProducto });
    fireEvent.click(fila);

    fireEvent.keyDown(window, { key: "Escape" });

    await waitFor(() => expect(document.activeElement).toBe(fila));
    expect(screen.getByLabelText("Buscar producto").closest("[inert]")).toBeNull();
    expect(document.body.style.overflow).toBe("");
  });

  it.each([true, false])(
    "si se abre con un código de barras no bloquea el fondo y la búsqueda sigue leyendo (Enter al final: %s)",
    async (enter) => {
      simularAncho(true);
      render(<ProductsPage />);
      await screen.findByRole("button", { name: nombreProducto });

      const busqueda = await leerCodigo("7791234500011", "AMD Ryzen 5 7600", enter);

      expect(document.activeElement).toBe(busqueda);
      expect(screen.queryByRole("dialog")).toBeNull();
      expect(busqueda.closest("[inert]")).toBeNull();
      expect(document.body.style.overflow).toBe("");
      expect(velo()?.className).not.toContain("opacity-100");
      await waitFor(() => {
        expect(busqueda.selectionStart).toBe(0);
        expect(busqueda.selectionEnd).toBe(13);
      });

      await leerCodigo("7791234500013", "Intel Core i5-14400F", enter);
      expect(document.activeElement).toBe(busqueda);

      fireEvent.keyDown(window, { key: "Escape" });
      await waitFor(() => expect(screen.queryByRole("complementary", panelProducto)).toBeNull());
    },
  );

  it("mantiene el foco dentro de la hoja al tabular", async () => {
    simularAncho(true);
    render(<ProductsPage />);
    fireEvent.click(await screen.findByRole("button", { name: nombreProducto }));
    const titulo = await screen.findByRole("heading", panelProducto);
    const cerrar = screen.getByRole("button", { name: "Cerrar el panel" });
    const ultimo = screen.getByRole("button", { name: "Editar producto" });

    await waitFor(() => expect(document.activeElement).toBe(titulo));
    expect(fireEvent.keyDown(titulo, { key: "Tab", shiftKey: true })).toBe(false);
    expect(document.activeElement).toBe(ultimo);
    expect(fireEvent.keyDown(ultimo, { key: "Tab" })).toBe(false);
    expect(document.activeElement).toBe(cerrar);
  });

  it("con el panel en línea no bloquea nada", async () => {
    simularAncho(false);
    render(<ProductsPage />);
    fireEvent.click(await screen.findByRole("button", { name: nombreProducto }));

    expect(screen.getByRole("complementary", panelProducto)).not.toBeNull();
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(screen.getByLabelText("Buscar producto").closest("[inert]")).toBeNull();
    expect(document.body.style.overflow).toBe("");
  });
});

describe("ProductsPage sin resultados", () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it("dice por qué no hay productos y ofrece volver a ver todos", async () => {
    vi.spyOn(productosService, "buscar").mockResolvedValue([]);
    render(<ProductsPage />);

    expect(await screen.findByText("No hay productos con estos filtros.")).not.toBeNull();
    expect(screen.getByRole("button", { name: "Mostrar todos los productos" })).not.toBeNull();
  });
});

describe("ProductsPage con diálogos", () => {
  beforeEach(() => {
    render(<ProductsPage />);
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  const abrirPanel = async (nombre: string) => {
    fireEvent.click(await screen.findByRole("button", { name: `Ver detalles de ${nombre}` }));
    return screen.getByRole("complementary", { name: nombre });
  };

  it("agrega un producto, lo deja elegido en el panel y lo avisa", async () => {
    await screen.findByRole("heading", { name: "Hardware" });
    fireEvent.click(screen.getByRole("button", { name: "Agregar producto" }));
    const dialogo = screen.getByRole("dialog", { name: "Agregar producto" });

    const escribir = (campo: string, valor: string) =>
      fireEvent.change(within(dialogo).getByLabelText(campo), { target: { value: valor } });
    escribir("Códigos de barras", "7791234500134");
    fireEvent.keyDown(within(dialogo).getByLabelText("Códigos de barras"), { key: "Enter" });
    escribir("Códigos de barras", "7791234500135");
    escribir("Nombre", "Mouse Logitech G305");
    escribir("Categoría", "Mouses");
    escribir("Costo unitario", "38.000");
    escribir("Precio sin IVA", "54.000");
    escribir("Stock mínimo", "3");
    fireEvent.click(within(dialogo).getByRole("button", { name: "Agregar producto" }));

    expect(
      await screen.findByText(
        "Se agregó «Mouse Logitech G305». Cargá su stock con «Ajustar stock».",
      ),
    ).not.toBeNull();
    expect(screen.queryByRole("dialog")).toBeNull();
    const panel = screen.getByRole("complementary", { name: "Mouse Logitech G305" });
    expect(within(panel).getByText("Stock mínimo: 3 unidades")).not.toBeNull();
    expect(within(panel).getByText("Tiene 2 códigos de barras")).not.toBeNull();
    expect(within(panel).getByText("7791234500134")).not.toBeNull();
    expect(within(panel).getByText("7791234500135")).not.toBeNull();
    expect(screen.getByText("Total de productos").nextElementSibling?.textContent).toBe("16");
  });

  it("no agrega un código que ya es de otro producto y lo marca en el campo", async () => {
    await screen.findByRole("heading", { name: "Hardware" });
    fireEvent.click(screen.getByRole("button", { name: "Agregar producto" }));
    const dialogo = screen.getByRole("dialog", { name: "Agregar producto" });

    const escribir = (campo: string, valor: string) =>
      fireEvent.change(within(dialogo).getByLabelText(campo), { target: { value: valor } });
    escribir("Códigos de barras", "7791234500011");
    escribir("Nombre", "Otro Ryzen");
    escribir("Categoría", "CPUs");
    escribir("Costo unitario", "1");
    escribir("Precio sin IVA", "2");
    escribir("Stock mínimo", "0");
    fireEvent.click(within(dialogo).getByRole("button", { name: "Agregar producto" }));

    expect(
      await within(dialogo).findByText("El código 7791234500011 ya es de «AMD Ryzen 5 7600»."),
    ).not.toBeNull();
    expect(screen.getByRole("dialog", { name: "Agregar producto" })).toBe(dialogo);
    expect(screen.queryByText(/Se agregó/)).toBeNull();
  });

  it("registra un ingreso y actualiza el stock del panel", async () => {
    const panel = await abrirPanel("AMD Radeon RX 7600");
    fireEvent.click(within(panel).getByRole("button", { name: "Ajustar stock" }));
    const dialogo = screen.getByRole("dialog", { name: "Ajustar stock" });

    fireEvent.change(within(dialogo).getByLabelText("Cantidad"), { target: { value: "5" } });
    fireEvent.change(within(dialogo).getByLabelText("Motivo"), { target: { value: "Remito 12" } });
    fireEvent.click(within(dialogo).getByRole("button", { name: "Registrar ingreso" }));

    expect(await screen.findByText("Ingreso registrado en «AMD Radeon RX 7600»")).not.toBeNull();
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(within(panel).getByText("6 unidades")).not.toBeNull();
    expect(within(panel).queryByRole("note")).toBeNull();
  });

  it("mantiene plegada una categoría tras registrar un ajuste de stock", async () => {
    const panel = await abrirPanel("AMD Ryzen 5 7600");
    const almacenamiento = screen.getByRole("button", { name: /^Almacenamiento/ });
    fireEvent.click(almacenamiento);
    expect(almacenamiento.getAttribute("aria-expanded")).toBe("false");

    fireEvent.click(within(panel).getByRole("button", { name: "Ajustar stock" }));
    const dialogo = screen.getByRole("dialog", { name: "Ajustar stock" });
    fireEvent.change(within(dialogo).getByLabelText("Cantidad"), { target: { value: "5" } });
    fireEvent.change(within(dialogo).getByLabelText("Motivo"), { target: { value: "Remito 12" } });
    fireEvent.click(within(dialogo).getByRole("button", { name: "Registrar ingreso" }));

    await screen.findByText("Ingreso registrado en «AMD Ryzen 5 7600»");
    expect(almacenamiento.getAttribute("aria-expanded")).toBe("false");
  });

  it("da de baja un producto con su motivo y lo marca inactivo", async () => {
    const panel = await abrirPanel("AMD Ryzen 5 7600");
    fireEvent.click(within(panel).getByRole("button", { name: "Dar de baja" }));
    const dialogo = screen.getByRole("alertdialog");

    fireEvent.change(within(dialogo).getByLabelText("Motivo de la baja"), {
      target: { value: "Lo reemplazó el 7700." },
    });
    fireEvent.click(within(dialogo).getByRole("button", { name: "Dar de baja" }));

    expect(await screen.findByText("«AMD Ryzen 5 7600» quedó inactivo")).not.toBeNull();
    expect(screen.queryByRole("alertdialog")).toBeNull();
    expect(within(panel).getByText("Motivo de baja: Lo reemplazó el 7700.")).not.toBeNull();
    expect(within(panel).getByRole("button", { name: "Reactivar" })).not.toBeNull();
  });

  it("reactiva un producto inactivo sin confirmar, actualiza panel y lista, y avisa con el nombre", async () => {
    const panel = await abrirPanel("Intel Core i3-12100F");
    fireEvent.click(within(panel).getByRole("button", { name: "Reactivar" }));

    expect(await screen.findByText("Se reactivó «Intel Core i3-12100F»")).not.toBeNull();
    expect(screen.queryByRole("alertdialog")).toBeNull();
    expect(within(panel).queryByText(/Motivo de baja/)).toBeNull();
    expect(within(panel).queryByRole("button", { name: "Reactivar" })).toBeNull();
    await waitFor(() =>
      expect(document.activeElement).toBe(
        within(panel).getByRole("button", { name: "Dar de baja" }),
      ),
    );
    expect(screen.getByText("14 activos")).not.toBeNull();
  });

  it("Escape cierra el diálogo y deja abierto el panel", async () => {
    const panel = await abrirPanel("AMD Ryzen 5 7600");
    fireEvent.click(within(panel).getByRole("button", { name: "Ajustar stock" }));

    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });

    expect(screen.queryByRole("dialog")).toBeNull();
    expect(screen.getByRole("complementary", panelProducto)).not.toBeNull();
  });
});

describe("ProductsPage con la edición de un producto", () => {
  beforeEach(() => {
    render(<ProductsPage />);
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  const editar = async (nombre = "AMD Ryzen 5 7600") => {
    fireEvent.click(await screen.findByRole("button", { name: `Ver detalles de ${nombre}` }));
    const panel = screen.getByRole("complementary", { name: nombre });
    fireEvent.click(within(panel).getByRole("button", { name: "Editar producto" }));
    return panel;
  };

  const escribir = (panel: HTMLElement, campo: string, valor: string) =>
    fireEvent.change(within(panel).getByLabelText(campo), { target: { value: valor } });

  const preguntaDescartar = () => screen.queryByText("¿Descartar los cambios?");

  it.each(["AMD Ryzen 5 7600", "Intel Core i3-12100F"])(
    "abre el formulario de %s con un click nativo, sin guardar ni avisar",
    async (nombre) => {
      fireEvent.click(await screen.findByRole("button", { name: `Ver detalles de ${nombre}` }));
      const panel = screen.getByRole("complementary", { name: nombre });

      // En el navegador React se actualiza antes de la acción por defecto del click; jsdom no, así que se fuerza.
      const flushAlSubir = () => flushSync(() => undefined);
      document.addEventListener("click", flushAlSubir);
      within(panel).getByRole("button", { name: "Editar producto" }).click();
      document.removeEventListener("click", flushAlSubir);

      await waitFor(() =>
        expect(within(panel).getByRole("form", { name: "Editar producto" })).not.toBeNull(),
      );
      expect(screen.queryByText(/Se guardaron los cambios/)).toBeNull();
    },
  );

  it("pasa el panel a formulario con los datos actuales y sin el stock", async () => {
    const panel = await editar();

    expect(within(panel).getByRole("form", { name: "Editar producto" })).not.toBeNull();
    expect(within(panel).getByLabelText<HTMLInputElement>("Nombre").value).toBe("AMD Ryzen 5 7600");
    expect(within(panel).getByLabelText<HTMLSelectElement>("Categoría").value).toBe("CPUs");
    expect(within(panel).getByLabelText<HTMLInputElement>("Costo unitario").value).toBe("250.000");
    expect(within(panel).getByLabelText<HTMLInputElement>("Precio sin IVA").value).toBe("320.000");
    expect(within(panel).getByLabelText<HTMLInputElement>("Stock mínimo").value).toBe("2");
    expect(within(panel).getByLabelText<HTMLSelectElement>("Sector").value).toBe("A");
    expect(within(panel).getByText("7791234500011")).not.toBeNull();
    expect(within(panel).queryByRole("button", { name: "Ajustar stock" })).toBeNull();
    expect(document.activeElement).toBe(within(panel).getByLabelText("Códigos de barras"));
  });

  it("guarda, actualiza la tabla y el panel, vuelve al detalle y avisa con el nombre", async () => {
    const panel = await editar();

    escribir(panel, "Nombre", "AMD Ryzen 5 7600X");
    escribir(panel, "Precio sin IVA", "335.000");
    fireEvent.click(within(panel).getByRole("button", { name: "Guardar cambios" }));

    expect(
      await screen.findByText("Se guardaron los cambios de «AMD Ryzen 5 7600X»"),
    ).not.toBeNull();
    expect(within(panel).queryByRole("form")).toBeNull();
    expect(within(panel).getByRole("heading", { name: "AMD Ryzen 5 7600X" })).not.toBeNull();
    expect(within(panel).getByText("$ 335.000")).not.toBeNull();
    expect(
      screen.getByRole("button", { name: "Ver detalles de AMD Ryzen 5 7600X" }),
    ).not.toBeNull();
    await waitFor(() =>
      expect(document.activeElement).toBe(
        within(panel).getByRole("button", { name: "Editar producto" }),
      ),
    );
  });

  it("guarda un cambio de categoría mudando el producto de grupo", async () => {
    const panel = await editar();

    escribir(panel, "Categoría", "GPUs");
    fireEvent.click(within(panel).getByRole("button", { name: "Guardar cambios" }));

    expect(await within(panel).findByText("Hardware / GPUs")).not.toBeNull();
  });

  it("marca los campos inválidos y no guarda", async () => {
    const panel = await editar();

    escribir(panel, "Nombre", "  ");
    escribir(panel, "Costo unitario", "abc");
    fireEvent.click(within(panel).getByRole("button", { name: "Guardar cambios" }));

    expect(await within(panel).findByText("Escribí el nombre del producto.")).not.toBeNull();
    expect(
      within(panel).getByText("Escribí el costo en números, por ejemplo 21.000."),
    ).not.toBeNull();
    expect(within(panel).getByRole("form")).not.toBeNull();
    expect(screen.queryByText(/Se guardaron los cambios/)).toBeNull();
  });

  it("deshabilita «Guardar cambios» mientras guarda y no envía dos veces", async () => {
    const actualizar = vi.spyOn(productosService, "actualizar");
    let terminar: () => void = () => undefined;
    actualizar.mockImplementation(
      (id, dto) =>
        new Promise((resolve) => {
          terminar = () => resolve({ ...productosDeEjemplo[0], id, nombre: dto.nombre });
        }),
    );
    const panel = await editar();

    escribir(panel, "Nombre", "AMD Ryzen 5 7600X");
    const guardar = within(panel).getByRole<HTMLButtonElement>("button", {
      name: "Guardar cambios",
    });
    fireEvent.click(guardar);
    await waitFor(() => expect(guardar.disabled).toBe(true));
    fireEvent.submit(within(panel).getByRole("form"));
    expect(actualizar).toHaveBeenCalledTimes(1);

    terminar();
    expect(
      await screen.findByText("Se guardaron los cambios de «AMD Ryzen 5 7600X»"),
    ).not.toBeNull();
  });

  it("rechaza un código de otro producto y acepta volver a cargar uno propio", async () => {
    const panel = await editar();
    const codigos = within(panel).getByLabelText("Códigos de barras");

    fireEvent.change(codigos, { target: { value: "7791234500013" } });
    fireEvent.keyDown(codigos, { key: "Enter" });
    fireEvent.click(within(panel).getByRole("button", { name: "Guardar cambios" }));
    expect(
      await within(panel).findByText("El código 7791234500013 ya es de «Intel Core i5-14400F»."),
    ).not.toBeNull();
    expect(within(panel).getByRole("form")).not.toBeNull();
    expect(screen.queryByText(/Se guardaron los cambios/)).toBeNull();

    fireEvent.click(within(panel).getByRole("button", { name: "Quitar código 7791234500013" }));
    fireEvent.click(within(panel).getByRole("button", { name: "Quitar código 7791234500011" }));
    fireEvent.change(codigos, { target: { value: "7791234500011" } });
    fireEvent.keyDown(codigos, { key: "Enter" });

    expect(within(panel).queryByText(/ya es de/)).toBeNull();
    expect(within(panel).getByRole("list", { name: "Códigos cargados" })).not.toBeNull();
  });

  it("avisa sin bloquear cuando el precio queda por debajo del costo", async () => {
    const panel = await editar();
    expect(within(panel).queryByText(/por debajo del costo/)).toBeNull();

    escribir(panel, "Precio sin IVA", "200.000");
    expect(within(panel).getByText(/por debajo del costo/)).not.toBeNull();

    fireEvent.click(within(panel).getByRole("button", { name: "Guardar cambios" }));
    expect(await within(panel).findByText("$ 200.000")).not.toBeNull();
    expect(within(panel).queryByRole("form")).toBeNull();
  });

  it("sin cambios, Cancelar, otra fila, Escape y la X salen sin preguntar", async () => {
    const panel = await editar();
    fireEvent.click(within(panel).getByRole("button", { name: "Cancelar" }));
    expect(within(panel).queryByRole("form")).toBeNull();
    expect(preguntaDescartar()).toBeNull();

    fireEvent.click(within(panel).getByRole("button", { name: "Editar producto" }));
    fireEvent.click(screen.getByRole("button", { name: "Ver detalles de Intel Core i5-14400F" }));
    expect(preguntaDescartar()).toBeNull();
    expect(screen.getByRole("complementary", { name: "Intel Core i5-14400F" })).not.toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Editar producto" }));
    fireEvent.keyDown(window, { key: "Escape" });
    await waitFor(() =>
      expect(screen.queryByRole("complementary", { name: "Intel Core i5-14400F" })).toBeNull(),
    );

    const otro = await editar("Intel Core i5-14400F");
    fireEvent.click(within(otro).getByRole("button", { name: "Cerrar el panel" }));
    await waitFor(() =>
      expect(screen.queryByRole("complementary", { name: "Intel Core i5-14400F" })).toBeNull(),
    );
    expect(preguntaDescartar()).toBeNull();
  });

  it("con cambios, la X pregunta y seguir editando conserva lo escrito", async () => {
    const panel = await editar();
    escribir(panel, "Nombre", "Ryzen nuevo");

    fireEvent.click(within(panel).getByRole("button", { name: "Cerrar el panel" }));

    expect(preguntaDescartar()).not.toBeNull();
    expect(screen.getByRole("complementary", { name: "AMD Ryzen 5 7600" })).not.toBeNull();
    await waitFor(() =>
      expect(document.activeElement).toBe(
        within(panel).getByRole("button", { name: "Seguir editando" }),
      ),
    );

    fireEvent.click(within(panel).getByRole("button", { name: "Seguir editando" }));
    expect(preguntaDescartar()).toBeNull();
    expect(within(panel).getByLabelText<HTMLInputElement>("Nombre").value).toBe("Ryzen nuevo");
  });

  it("con cambios, descartar desde la X cierra el panel", async () => {
    const panel = await editar();
    escribir(panel, "Nombre", "Ryzen nuevo");

    fireEvent.click(within(panel).getByRole("button", { name: "Cerrar el panel" }));
    fireEvent.click(within(panel).getByRole("button", { name: "Descartar" }));

    await waitFor(() =>
      expect(screen.queryByRole("complementary", { name: "AMD Ryzen 5 7600" })).toBeNull(),
    );
    expect(screen.queryByText(/Se guardaron los cambios/)).toBeNull();
  });

  it("con cambios, Escape pregunta y un segundo Escape vuelve a la edición", async () => {
    const panel = await editar();
    escribir(panel, "Nombre", "Ryzen nuevo");

    fireEvent.keyDown(window, { key: "Escape" });
    expect(preguntaDescartar()).not.toBeNull();

    fireEvent.keyDown(window, { key: "Escape" });
    expect(preguntaDescartar()).toBeNull();
    expect(within(panel).getByLabelText<HTMLInputElement>("Nombre").value).toBe("Ryzen nuevo");
  });

  it("con cambios, elegir otra fila pregunta y al descartar abre el otro producto", async () => {
    const panel = await editar();
    escribir(panel, "Nombre", "Ryzen nuevo");

    fireEvent.click(screen.getByRole("button", { name: "Ver detalles de Intel Core i5-14400F" }));
    expect(preguntaDescartar()).not.toBeNull();
    expect(screen.queryByRole("complementary", { name: "Intel Core i5-14400F" })).toBeNull();

    fireEvent.click(within(panel).getByRole("button", { name: "Descartar" }));

    const otro = screen.getByRole("complementary", { name: "Intel Core i5-14400F" });
    expect(within(otro).getByRole("button", { name: "Editar producto" })).not.toBeNull();
    expect(screen.getByRole("button", { name: "Ver detalles de AMD Ryzen 5 7600" })).not.toBeNull();
  });

  it("con cambios, Cancelar pregunta y al descartar vuelve al detalle original", async () => {
    const panel = await editar();
    escribir(panel, "Nombre", "Ryzen nuevo");

    fireEvent.click(within(panel).getByRole("button", { name: "Cancelar" }));
    expect(preguntaDescartar()).not.toBeNull();
    fireEvent.click(within(panel).getByRole("button", { name: "Descartar" }));

    expect(within(panel).queryByRole("form")).toBeNull();
    expect(within(panel).getByRole("heading", { name: "AMD Ryzen 5 7600" })).not.toBeNull();
    await waitFor(() =>
      expect(document.activeElement).toBe(
        within(panel).getByRole("button", { name: "Editar producto" }),
      ),
    );
  });

  it("cambiar la búsqueda con cambios sin guardar pregunta y deja ver lo tipeado", async () => {
    const panel = await editar();
    escribir(panel, "Nombre", "Ryzen nuevo");
    const busqueda = screen.getByRole<HTMLInputElement>("searchbox", { name: "Buscar producto" });

    fireEvent.change(busqueda, { target: { value: "r" } });
    fireEvent.change(busqueda, { target: { value: "ry" } });

    expect(preguntaDescartar()).not.toBeNull();
    expect(busqueda.value).toBe("ry");

    fireEvent.click(within(panel).getByRole("button", { name: "Seguir editando" }));
    expect(busqueda.value).toBe("");
    expect(within(panel).getByLabelText<HTMLInputElement>("Nombre").value).toBe("Ryzen nuevo");
  });

  it("con cambios, descartar desde la búsqueda aplica lo tipeado y cierra el panel", async () => {
    const panel = await editar();
    escribir(panel, "Nombre", "Ryzen nuevo");
    const busqueda = screen.getByRole<HTMLInputElement>("searchbox", { name: "Buscar producto" });

    fireEvent.change(busqueda, { target: { value: "ry" } });
    fireEvent.click(within(panel).getByRole("button", { name: "Descartar" }));

    expect(busqueda.value).toBe("ry");
    await waitFor(() =>
      expect(screen.queryByRole("complementary", { name: "AMD Ryzen 5 7600" })).toBeNull(),
    );
  });

  it("la búsqueda tipeada no queda a la vista si la pregunta la dispara otra salida", async () => {
    const panel = await editar();
    escribir(panel, "Nombre", "Ryzen nuevo");
    const busqueda = screen.getByRole<HTMLInputElement>("searchbox", { name: "Buscar producto" });
    fireEvent.change(busqueda, { target: { value: "ry" } });
    fireEvent.click(within(panel).getByRole("button", { name: "Seguir editando" }));

    fireEvent.click(within(panel).getByRole("button", { name: "Cancelar" }));

    expect(preguntaDescartar()).not.toBeNull();
    expect(busqueda.value).toBe("");
  });

  it("con cambios, un filtro que saca al producto de la lista pregunta antes de cerrar el panel", async () => {
    const panel = await editar();
    escribir(panel, "Nombre", "Ryzen nuevo");
    const stockBajo = screen.getByRole("button", { name: /^Stock bajo/ });

    fireEvent.click(stockBajo);

    expect(preguntaDescartar()).not.toBeNull();
    expect(screen.getByRole("complementary", { name: "AMD Ryzen 5 7600" })).not.toBeNull();

    fireEvent.click(within(panel).getByRole("button", { name: "Seguir editando" }));
    expect(stockBajo.getAttribute("aria-pressed")).toBe("false");
    expect(within(panel).getByLabelText<HTMLInputElement>("Nombre").value).toBe("Ryzen nuevo");

    fireEvent.click(stockBajo);
    fireEvent.click(within(panel).getByRole("button", { name: "Descartar" }));

    expect(stockBajo.getAttribute("aria-pressed")).toBe("true");
    await waitFor(() =>
      expect(screen.queryByRole("complementary", { name: "AMD Ryzen 5 7600" })).toBeNull(),
    );
  });

  it("con cambios, «Agregar producto» pregunta y al cerrar el alta el foco vuelve al botón", async () => {
    const panel = await editar();
    escribir(panel, "Nombre", "Ryzen nuevo");
    const agregar = screen.getByRole("button", { name: "Agregar producto" });

    fireEvent.click(agregar);
    expect(preguntaDescartar()).not.toBeNull();
    expect(screen.queryByRole("dialog", { name: "Agregar producto" })).toBeNull();

    fireEvent.click(within(panel).getByRole("button", { name: "Descartar" }));
    const dialogo = screen.getByRole("dialog", { name: "Agregar producto" });
    fireEvent.click(within(dialogo).getByRole("button", { name: "Cancelar" }));

    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.activeElement).toBe(agregar);
  });

  it("con cambios, un filtro que deja al producto en la lista no pregunta", async () => {
    const panel = await editar();
    escribir(panel, "Nombre", "Ryzen nuevo");

    fireEvent.change(screen.getByRole("combobox", { name: "Familia" }), {
      target: { value: "Hardware" },
    });

    expect(preguntaDescartar()).toBeNull();
    expect(within(panel).getByLabelText<HTMLInputElement>("Nombre").value).toBe("Ryzen nuevo");
  });
});
