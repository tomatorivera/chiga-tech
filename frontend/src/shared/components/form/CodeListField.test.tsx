// @vitest-environment jsdom
import { useState } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { CodeListField } from "./CodeListField";

function Campo({ inicial = [] }: { inicial?: string[] }) {
  const [valor, setValor] = useState("");
  const [codigos, setCodigos] = useState<string[]>(inicial);
  return (
    <form>
      <CodeListField
        label="Códigos de barras"
        value={valor}
        onValueChange={setValor}
        codigos={codigos}
        onCodigosChange={setCodigos}
        codigosExistentes={{ "7791234500011": "AMD Ryzen 5 7600" }}
      />
    </form>
  );
}

const escribirYEnter = (valor: string) => {
  const campo = screen.getByLabelText<HTMLInputElement>("Códigos de barras");
  fireEvent.change(campo, { target: { value: valor } });
  fireEvent.keyDown(campo, { key: "Enter" });
  return campo;
};

describe("CodeListField", () => {
  afterEach(cleanup);

  it("Enter suma el código a la lista, vacía el campo y no envía el formulario", () => {
    render(<Campo />);

    const campo = screen.getByLabelText<HTMLInputElement>("Códigos de barras");
    fireEvent.change(campo, { target: { value: " 7791234500134 " } });
    const noCancelado = fireEvent.keyDown(campo, { key: "Enter" });

    expect(noCancelado).toBe(false);
    expect(campo.value).toBe("");
    expect(screen.getByText("7791234500134")).not.toBeNull();
  });

  it("Enter con el campo vacío no suma nada", () => {
    render(<Campo />);

    escribirYEnter("  ");

    expect(screen.queryByRole("list")).toBeNull();
  });

  it("quita un código con su botón", () => {
    render(<Campo inicial={["7791234500134", "7791234500135"]} />);

    fireEvent.click(screen.getByRole("button", { name: "Quitar código 7791234500134" }));

    expect(screen.queryByText("7791234500134")).toBeNull();
    expect(screen.getByText("7791234500135")).not.toBeNull();
  });

  it("no suma un código repetido y lo avisa en el campo", () => {
    render(<Campo inicial={["7791234500134"]} />);

    const campo = escribirYEnter("7791234500134");

    expect(screen.getByText("Ese código ya está en la lista.")).not.toBeNull();
    expect(campo.getAttribute("aria-invalid")).toBe("true");
    expect(screen.getAllByRole("listitem")).toHaveLength(1);
    expect(campo.value).toBe("7791234500134");
  });

  it("no suma un código que ya es de otro producto", () => {
    render(<Campo />);

    escribirYEnter("7791234500011");

    expect(
      screen.getByText(
        "Ese código ya es de «AMD Ryzen 5 7600». Escaneá otro o buscá ese producto en la lista.",
      ),
    ).not.toBeNull();
    expect(screen.queryByRole("list")).toBeNull();
  });
});
