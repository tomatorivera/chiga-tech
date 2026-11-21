// @vitest-environment jsdom
import { useState } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { SearchField } from "./SearchField";

function BusquedaControlada() {
  const [valor, setValor] = useState("");
  return (
    <>
      <input aria-label="Otro campo" />
      <SearchField
        label="Buscar cliente"
        value={valor}
        onValueChange={setValor}
        placeholder="Buscá nombre o documento"
      />
    </>
  );
}

describe("SearchField", () => {
  afterEach(cleanup);

  it("enfoca la búsqueda con F2 o con / fuera de otro campo", () => {
    render(<BusquedaControlada />);
    const busqueda = screen.getByRole("searchbox", { name: "Buscar cliente" });

    fireEvent.keyDown(document.body, { key: "/" });
    expect(document.activeElement).toBe(busqueda);

    const otroCampo = screen.getByRole("textbox", { name: "Otro campo" });
    otroCampo.focus();
    fireEvent.keyDown(otroCampo, { key: "/" });
    expect(document.activeElement).toBe(otroCampo);

    fireEvent.keyDown(otroCampo, { key: "F2" });
    expect(document.activeElement).toBe(busqueda);
  });

  it("no envía nada con Enter, para que el lector de códigos no dispare acciones", () => {
    render(<BusquedaControlada />);
    const busqueda = screen.getByRole("searchbox", { name: "Buscar cliente" });

    expect(fireEvent.keyDown(busqueda, { key: "Enter" })).toBe(false);
  });
});
