// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Button } from "./Button";

describe("Button", () => {
  afterEach(cleanup);

  it("no envía formularios por defecto", () => {
    render(<Button>Guardar cliente</Button>);
    expect(screen.getByRole("button", { name: "Guardar cliente" }).getAttribute("type")).toBe(
      "button",
    );
  });

  it("mientras procesa muestra el gerundio y no acepta clics", () => {
    const onClick = vi.fn();
    render(
      <Button variant="primary" loading loadingText="Guardando…" onClick={onClick}>
        Guardar cliente
      </Button>,
    );

    const boton = screen.getByRole<HTMLButtonElement>("button", { name: "Guardando…" });
    fireEvent.click(boton);

    expect(boton.disabled).toBe(true);
    expect(boton.getAttribute("aria-busy")).toBe("true");
    expect(onClick).not.toHaveBeenCalled();
  });
});
