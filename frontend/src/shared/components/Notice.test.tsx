// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Notice } from "./Notice";

describe("Notice", () => {
  afterEach(cleanup);

  it("anuncia los avisos que llegan después de una acción", () => {
    render(
      <Notice tone="danger" live>
        No se pudo cargar el catálogo.
      </Notice>,
    );
    expect(screen.getByRole("alert").textContent).toBe("No se pudo cargar el catálogo.");
  });

  it("deja como nota los avisos que son parte del contenido", () => {
    render(
      <Notice tone="warning" title="Stock bajo">
        Quedan 2 unidades y el mínimo es 4 unidades.
      </Notice>,
    );
    expect(screen.getByRole("note").textContent).toContain("Stock bajo");
    expect(screen.queryByRole("alert")).toBeNull();
  });
});
